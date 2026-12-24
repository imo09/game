// Ci sta - motore di simulazione. Usato dalla scheda (browser) e dalle analisi (Node.js).
// REGOLE = prese dalla scheda. PROFILI e IPOTESI = come giocano le persone, da tarare con le partite vere.
(function (radice) {
  'use strict';
  var REGOLE = {
    giocatori: 6,        // in 2 squadre
    carte: 25,           // griglia 5x5
    riserva: 5,          // carte fuori dal tavolo, servono per i premi
    fine: 5,             // si finisce quando a terra ne restano cosi' poche
    minimo: 2, massimo: 5,
    premi: { 2: 2, 3: 4, 4: 7, 5: 11 },
    penalita: 1,         // punti agli avversari per ogni carta mancata
    girate: 2,           // girate di disturbo che si possono aggiungere a una puntata (0 = nessuna)
    tutti: true,         // all'asta partecipano tutti; false = un Capitano a turno
    riposo: true,        // chi e' stato Capitano salta l'asta successiva
    secondaParola: false,// proposta: il Capitano puo' dire una seconda parola, costa 1 punto
    furto: false,        // proposta: se si fallisce, gli avversari toccano una carta: se era legata vale 1 punto in piu'
    raddoppio: false     // proposta: prima dell'ultima carta il Capitano puo' raddoppiare premio e penalita'
  };
  // tocco: probabilita' di toccare la carta giusta con un legame normale da 2 carte
  // calo: quanto peggiora il legame per ogni carta in piu' (logit)
  // estro: quanto variano le idee da una persona e da un round all'altro
  // errore, fiducia: quanto ci si sbaglia e ci si sopravvaluta nel giudicare la propria idea
  // conta: true se nel rilanciare si tiene conto del punteggio e delle carte rimaste
  var PROFILI = {
    principiante: { tocco: 0.74, calo: 0.60, estro: 0.70, errore: 0.70, fiducia: 0.45, conta: false },
    medio:        { tocco: 0.82, calo: 0.55, estro: 0.75, errore: 0.45, fiducia: 0.20, conta: true },
    esperto:      { tocco: 0.89, calo: 0.50, estro: 0.80, errore: 0.25, fiducia: 0.05, conta: true }
  };
  var IPOTESI = {
    spazio: 0.35,        // meno carte a terra, meno legami possibili
    mira: 1.6,           // quanto gli avversari indovinano quale carta girare, rispetto al caso
    danno: 1.4,          // quanto e' piu' difficile far riconoscere una carta girata (logit)
    ascolto: 0.8,        // quante volte il Capitano capisce in tempo che i compagni sbagliano
    aiuto: 0.6,          // quanto aiuta la seconda parola (logit)
    furto: 0.55          // riuscita del furto rispetto alla chiarezza della parola
  };
  var TEMPO = { fisso: 1.7, perCarta: 0.4, girata: 0.2 }; // minuti per round

  function generatore(seme) {
    var a = (seme >>> 0) || 1;
    return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function normale(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307179586 * r()); }
  function logit(p) { return Math.log(p / (1 - p)); }
  function prob(l) { return 1 / (1 + Math.exp(-l)); }
  function completa(base, sopra) { var o = {}, k; for (k in base) o[k] = base[k]; for (k in sopra || {}) o[k] = sopra[k]; return o; }

  // Variazione del distacco quando si riconoscono h carte su n (positivo = a favore di chi gioca)
  function esito(R, n, h) { return h === n ? R.premi[n] : -R.penalita * (n - h); }

  // Utilita' di un distacco g con k carte rimaste: quanto e' probabile vincere da li'
  function utile(g, k, R, conta) {
    if (!conta) return g;
    if (k <= R.fine) return g > 0 ? 1 : g < 0 ? 0 : 0.5;
    return prob(g / (2.4 * Math.sqrt((k - R.fine) / 3)));
  }
  function colpo(n, k) { return Math.min(0.9, n / k * IPOTESI.mira); } // una girata colpisce una carta legata
  function valore(l, n, gi, g, k, R, conta) {
    var q = prob(l), v = 0, h, i, d, qi, p = [1, 0, 0, 0, 0, 0], ft = R.furto ? IPOTESI.furto * q : 0;
    // chiarezza media di ogni carta dopo le girate
    if (gi) { var c = 1 - Math.pow(1 - colpo(n, k) / n, gi); qi = (1 - c) * q + c * prob(l - IPOTESI.danno); } else qi = q;
    for (i = 0; i < n; i++) for (h = i + 1; h >= 0; h--) p[h] = p[h] * (1 - qi) + (h ? p[h - 1] * qi : 0);
    for (h = 0; h <= n; h++) { d = esito(R, n, h) - (h < n ? ft : 0); v += p[h] * utile(g + d, k - n, R, conta); }
    return v;
  }

  // Idee di una persona: chiarezza vera e stimata (logit) del suo legame migliore per ogni numero di carte
  function idee(P, k, R, r) {
    var z = normale(r), e = normale(r), vera = [], stima = [], n, l;
    for (n = R.minimo; n <= R.massimo; n++) {
      l = logit(P.tocco) - P.calo * (n - 2) + P.estro * (0.7 * z + 0.7 * normale(r)) + IPOTESI.spazio * Math.log(k / 20);
      vera[n] = l; stima[n] = l + P.fiducia + P.errore * e;
    }
    return { vera: vera, stima: stima };
  }

  // Miglior puntata di una squadra sopra quella corrente. Scala: 4, 4+1 girata, 4+2 girate, 5...
  function decidi(sq, gente, cor, g, k, R) {
    var P = sq.P, st = sq.stile, alto = Math.min(R.massimo, k), n, gi, i, v, m = null, vm = -1e9;
    if (cor && (st === 'prudente' || st === 'attesa')) return null;
    for (i = 0; i < gente.length; i++) for (n = R.minimo; n <= alto; n++) for (gi = 0; gi <= (cor ? R.girate : 0); gi++) {
      if (cor && (n < cor.n || (n === cor.n && gi <= cor.g))) continue;
      if (gi && n !== cor.n) continue;                      // le girate servono solo a superare lo stesso numero
      if (st === 'prudente' && n > R.minimo) continue;
      if (st === 'spaccone' && n < Math.min(4, alto)) continue;
      v = valore(gente[i].stima[n], n, gi, g, k, R, P.conta);
      if (v > vm) { vm = v; m = { n: n, g: gi, i: i }; }
    }
    if (!cor || !m || st === 'spaccone') return m;
    var lA = logit(P.tocco) - P.calo * (cor.n - 2) + IPOTESI.spazio * Math.log(k / 20) + 0.6;
    var lascia = P.conta ? 1 - valore(lA, cor.n, cor.g, -g, k, R, true) : g - valore(lA, cor.n, cor.g, 0, k, R, false);
    return vm > lascia ? m : null;
  }

  function partita(R, squadre, r, S) {
    var k = R.carte, ris = R.riserva, pt = [0, 0], round = 0, meta = -1, vuota = false, minuti = 0, spareggi = 0, prima = 0;
    var meta_k = (R.carte + R.fine) / 2, ruolo = [{}, {}], ultimo = [-1, -1], inizia = r() < 0.5 ? 0 : 1, parte = inizia;
    var quanti = [Math.ceil(R.giocatori / 2), Math.floor(R.giocatori / 2)], volte = [quanti[0], quanti[1]].map(function (n) { var a = []; while (n--) a.push(0); return a; });
    while (true) {
      if (k <= R.fine) { if (pt[0] !== pt[1] || spareggi >= 6) break; spareggi++; k = Math.max(k, R.fine + 1); }
      round++; prima = pt[0] - pt[1];
      var gente = [0, 1].map(function (s) {
        var a = [], j; for (j = 0; j < quanti[s]; j++) {
          if (R.tutti ? (R.riposo && quanti[s] > 1 && ultimo[s] === j) : j !== round % quanti[s]) continue;
          var x = idee(squadre[s].P, k, R, r); x.j = j; a.push(x);
        } return a; });
      var chi = parte, cor = null, vince = parte, m, passi = 0;
      while ((m = decidi(squadre[chi], gente[chi], cor, pt[chi] - pt[1 - chi], k, R))) { cor = m; vince = chi; chi = 1 - chi; passi++; }
      var n = cor.n, cap = gente[vince][cor.i], l = cap.vera[n], colpite = 0, i, h = 0, costo = 0, usata = false, doppio = 1, ki = k, li;
      ultimo = [-1, -1]; ultimo[vince] = cap.j; volte[vince][cap.j]++;
      for (i = 0; i < cor.g; i++) if (r() < colpo(n - colpite, ki - i)) colpite++;
      for (i = 0; i < n; i++) {
        li = l - (i < colpite ? IPOTESI.danno : 0);
        if (R.raddoppio && i === n - 1 && h === i && prob(li + squadre[vince].P.errore * normale(r)) > 0.62) doppio = 2;
        if (r() < prob(li)) h++;
        else if (R.secondaParola && !usata && h === i && r() < IPOTESI.ascolto) { usata = true; costo = 1; if (r() < prob(li + IPOTESI.aiuto)) h++; }
      }
      var ok = h === n, extra = 0;
      if (ok) { pt[vince] += R.premi[n] * doppio; ris -= R.premi[n] * doppio - n; }
      else {
        extra = R.furto && r() < IPOTESI.furto * prob(l) ? 1 : 0;
        pt[1 - vince] += R.penalita * (n - h) * doppio + extra; ris += h - (R.penalita * doppio - 1) * (n - h) - extra;
      }
      pt[1 - vince] += costo; ris -= costo;
      if (ris < 0) vuota = true;
      k -= n; minuti += TEMPO.fisso + TEMPO.perCarta * n + TEMPO.girata * cor.g + (usata ? 0.3 : 0) + (R.furto && !ok ? 0.2 : 0);
      S.aste[n]++; if (ok) S.riuscite[n]++; S.rilanci += passi - 1; S.round++;
      if (cor.g) { S.conGirate++; if (colpite) S.colpite++; if (ok) S.girateOk++; }
      if (usata) S.usata++; if (doppio > 1) S.doppi++;
      if (meta < 0 && k <= meta_k) meta = pt[0] === pt[1] ? 2 : pt[0] > pt[1] ? 0 : 1;
      parte = 1 - parte;
    }
    var v = pt[0] === pt[1] ? (r() < 0.5 ? 0 : 1) : pt[0] > pt[1] ? 0 : 1;
    S.vince[v]++; if (v === inizia) S.primo++; S.durata[Math.min(round, 14)]++; S.minuti += minuti;
    if (spareggi) S.pari++; if (vuota) S.vuota++;
    if (meta < 2) { S.conMeta++; if (meta !== v) S.rimonte++; }
    if (prima === 0 || (prima > 0) !== (v === 0)) S.ultimo++;
    S.scarto += Math.abs(pt[0] - pt[1]);
    [0, 1].forEach(function (s) { volte[s].forEach(function (x) { S.persone++; if (!x) S.mai++; }); });
  }

  // o: {regole, profilo | profili:[a,b], stili:[a,b], comportamento, partite, seme}
  function simula(o) {
    o = o || {};
    var R = completa(REGOLE, o.regole), N = o.partite || 10000, r = generatore(o.seme || 1), i;
    var p = o.profili || [o.profilo || 'medio', o.profilo || 'medio'], st = o.stili || ['normale', 'normale'];
    var sq = [0, 1].map(function (j) { return { P: completa(PROFILI[p[j]], o.comportamento), stile: st[j] }; });
    var S = { vince: [0, 0], primo: 0, durata: [], aste: [0, 0, 0, 0, 0, 0], riuscite: [0, 0, 0, 0, 0, 0], rilanci: 0, round: 0, minuti: 0, pari: 0, vuota: 0, conMeta: 0, rimonte: 0, ultimo: 0, scarto: 0, conGirate: 0, colpite: 0, girateOk: 0, usata: 0, doppi: 0, persone: 0, mai: 0 };
    for (i = 0; i < 15; i++) S.durata.push(0);
    for (i = 0; i < N; i++) partita(R, sq, r, S);
    var v = S.vince[0] / N * 100, cento = function (x, t) { return t ? x / t * 100 : 0; };
    return {
      partite: N, vittorie: v, margine: 196 * Math.sqrt(v / 100 * (1 - v / 100) / N), primo: cento(S.primo, N),
      durata: S.durata.map(function (x) { return cento(x, N); }), round: S.round / N, minuti: S.minuti / N,
      aste: S.aste.map(function (x) { return cento(x, S.round); }), riuscite: S.riuscite.map(function (x, j) { return cento(x, S.aste[j]); }),
      riuscita: cento(S.riuscite.reduce(function (a, b) { return a + b; }, 0), S.round),
      conGirate: cento(S.conGirate, S.round), colpite: cento(S.colpite, S.conGirate), girateOk: cento(S.girateOk, S.conGirate),
      usata: cento(S.usata, S.round), doppi: cento(S.doppi, S.round), mai: cento(S.mai, S.persone),
      rilanci: S.rilanci / S.round, pari: cento(S.pari, N), vuota: cento(S.vuota, N), rimonte: cento(S.rimonte, S.conMeta), ultimo: cento(S.ultimo, N), scarto: S.scarto / N
    };
  }

  var api = { REGOLE: REGOLE, PROFILI: PROFILI, IPOTESI: IPOTESI, TEMPO: TEMPO, generatore: generatore, logit: logit, esito: esito, valore: valore, simula: simula };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else radice.CiSta = api;
})(typeof window !== 'undefined' ? window : this);
