// Ci sta - motore di simulazione. Usato dalla scheda (browser) e dalle analisi (Node.js).
// REGOLE = certe, prese dalla scheda. PROFILI = ipotesi su come giocano le persone.
(function (radice) {
  'use strict';
  var REGOLE = {
    carte: 20,          // carte a terra
    riserva: 10,        // carte fuori dal tavolo, servono per i premi
    fine: 5,            // si finisce quando a terra ne restano cosi' poche
    minimo: 2, massimo: 5,
    premi: { 2: 2, 3: 4, 4: 7, 5: 11 },
    penalita: 1,        // punti agli avversari per ogni carta mancata
    girata: true,       // chi vince l'asta puo' girare una carta
    stopErrore: false,  // variante: al primo errore ci si ferma
    parziale: false     // variante: le carte riconosciute valgono 1 anche se si fallisce
  };
  // tocco: probabilita' di toccare la carta giusta con un legame normale da 2 carte
  // calo: quanto peggiora il legame per ogni carta in piu' (logit)
  // estro: quanto variano le idee da un round all'altro
  // errore, fiducia: quanto il Capitano sbaglia e si sopravvaluta nel giudicare la propria idea
  // conta: true se nel rilanciare tiene conto del punteggio e delle carte rimaste
  var PROFILI = {
    principiante: { tocco: 0.74, calo: 0.60, estro: 0.70, errore: 0.70, fiducia: 0.45, conta: false },
    medio:        { tocco: 0.82, calo: 0.55, estro: 0.75, errore: 0.45, fiducia: 0.20, conta: true },
    esperto:      { tocco: 0.89, calo: 0.50, estro: 0.80, errore: 0.25, fiducia: 0.05, conta: true }
  };
  var SPAZIO = 0.35, GIRATA = 0.25;                       // meno carte, meno legami; girare toglie una trappola
  var TEMPO = { fisso: 1.6, perCarta: 0.4 };              // minuti per round

  function generatore(seme) {
    var a = (seme >>> 0) || 1;
    return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function normale(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307179586 * r()); }
  function logit(p) { return Math.log(p / (1 - p)); }
  function prob(l) { return 1 / (1 + Math.exp(-l)); }
  var BIN = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1]];

  function completa(base, sopra) { var o = {}, k; for (k in base) o[k] = base[k]; for (k in sopra || {}) o[k] = sopra[k]; return o; }

  // Variazione del distacco quando si riconoscono h carte su n (positivo = a favore di chi gioca)
  function esito(R, n, h) { return h === n ? R.premi[n] : (R.parziale ? h : 0) - R.penalita * (n - h); }

  // Utilita' di un distacco g con k carte rimaste: quanto e' probabile vincere da li'
  function utile(g, k, R, conta) {
    if (!conta) return g;
    if (k <= R.fine) return g > 0 ? 1 : g < 0 ? 0 : 0.5;
    return prob(g / (2.4 * Math.sqrt((k - R.fine) / 3)));
  }
  function valore(q, n, g, k, R, conta) {
    var v = 0, h, p;
    if (R.stopErrore) {
      for (h = 0; h < n; h++) v += Math.pow(q, h) * (1 - q) * utile(g + esito(R, n, h), k - n, R, conta);
      return v + Math.pow(q, n) * utile(g + esito(R, n, n), k - n, R, conta);
    }
    for (h = 0; h <= n; h++) { p = BIN[n][h] * Math.pow(q, h) * Math.pow(1 - q, n - h); v += p * utile(g + esito(R, n, h), k - n, R, conta); }
    return v;
  }

  // Idee di un Capitano: chiarezza vera e stimata del legame migliore per ogni numero di carte
  function idee(P, k, R, r) {
    var z = normale(r), e = normale(r), vera = [], stima = [], n, l;
    for (n = R.minimo; n <= R.massimo; n++) {
      l = logit(P.tocco) - P.calo * (n - 2) + P.estro * (0.7 * z + 0.7 * normale(r)) + SPAZIO * Math.log(k / 20) + (R.girata ? GIRATA : 0);
      vera[n] = prob(l); stima[n] = prob(l + P.fiducia + P.errore * e);
    }
    return { vera: vera, stima: stima };
  }

  // Puntata migliore sopra 'b' (0 = apertura obbligatoria). Ritorna 0 per "Vai".
  function decidi(P, stile, I, b, g, k, R) {
    var alto = Math.min(R.massimo, k), n, v, migliore = 0, vm = -1e9;
    var da = Math.max(R.minimo, b + 1);
    if (da > alto) return 0;
    if (stile === 'prudente') return b ? 0 : R.minimo;       // apre al minimo, non rilancia mai
    if (stile === 'spaccone') return Math.max(da, Math.min(4, alto)); // punta sempre almeno 4
    if (stile === 'attesa' && b) return 0;                    // gioca normale in apertura, poi lascia sempre
    for (n = da; n <= alto; n++) { v = valore(I.stima[n], n, g, k, R, P.conta); if (v > vm) { vm = v; migliore = n; } }
    if (!b) return migliore;
    var qA = prob(logit(P.tocco) - P.calo * (b - 2) + SPAZIO * Math.log(k / 20) + 0.45);
    // valore di lasciare giocare gli avversari: stessa formula vista da loro
    var lascia = P.conta ? 1 - valore(qA, b, -g, k, R, true) : g - valore(qA, b, 0, k, R, false);
    return vm > lascia ? migliore : 0;
  }

  // Una partita. squadre: [{P, stile}, {P, stile}]
  function partita(R, squadre, r, S) {
    var k = R.carte, ris = R.riserva, pt = [0, 0], apre = 0, round = 0, meta = -1, vuota = false, minuti = 0, spareggi = 0, prima = 0;
    var meta_k = (R.carte + R.fine) / 2;
    while (true) {
      if (k <= R.fine) {
        if (pt[0] !== pt[1] || spareggi >= 6) break;
        spareggi++; k = Math.max(k, R.fine + 1);
      }
      round++;
      prima = pt[0] - pt[1];
      var I = [idee(squadre[0].P, k, R, r), idee(squadre[1].P, k, R, r)], chi = apre, b = 0, vince = apre, n, h = 0, i, puntate = 0;
      while (true) {
        n = decidi(squadre[chi].P, squadre[chi].stile, I[chi], b, pt[chi] - pt[1 - chi], k, R);
        if (!n) break;
        b = n; vince = chi; chi = 1 - chi; puntate++;
      }
      var q = I[vince].vera[b];
      for (i = 0; i < b; i++) { if (r() < q) h++; else if (R.stopErrore) break; }
      var mancate = b - h;
      if (h === b) { pt[vince] += R.premi[b]; ris -= R.premi[b] - b; }
      else { pt[1 - vince] += R.penalita * mancate; if (R.parziale) pt[vince] += h; else ris += h; ris -= (R.penalita - 1) * mancate; }
      if (ris < 0) vuota = true;
      k -= b; minuti += TEMPO.fisso + TEMPO.perCarta * b;
      S.aste[b]++; if (h === b) S.riuscite[b]++; S.rilanci += puntate - 1; S.round++;
      if (meta < 0 && k <= meta_k) meta = pt[0] === pt[1] ? 2 : pt[0] > pt[1] ? 0 : 1;
      apre = 1 - apre;
    }
    var v = pt[0] === pt[1] ? (r() < 0.5 ? 0 : 1) : pt[0] > pt[1] ? 0 : 1;
    S.vince[v]++; S.durata[Math.min(round, 12)]++; S.minuti += minuti;
    if (spareggi) S.pari++;
    if (vuota) S.vuota++;
    if (meta < 2) { S.conMeta++; if (meta !== v) S.rimonte++; }
    if (prima === 0 || (prima > 0) !== (v === 0)) S.ultimo++;
    S.scarto += Math.abs(pt[0] - pt[1]);
    S.punti += pt[0] + pt[1];
  }

  // o: {regole, profilo | profili:[a,b], stili:[a,b], partite, seme}
  function simula(o) {
    o = o || {};
    var R = completa(REGOLE, o.regole), N = o.partite || 10000, r = generatore(o.seme || 1), i;
    var p = o.profili || [o.profilo || 'medio', o.profilo || 'medio'], st = o.stili || ['normale', 'normale'];
    var sq = [0, 1].map(function (j) { return { P: completa(PROFILI[p[j]], o.comportamento), stile: st[j] }; });
    var S = { vince: [0, 0], durata: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], aste: [0, 0, 0, 0, 0, 0], riuscite: [0, 0, 0, 0, 0, 0], rilanci: 0, round: 0, minuti: 0, pari: 0, vuota: 0, conMeta: 0, rimonte: 0, ultimo: 0, scarto: 0, punti: 0 };
    // la squadra 0 apre sempre il primo round, salvo alterna: serve per i confronti tra stili diversi
    for (i = 0; i < N; i++) {
      if (o.alterna && i % 2) { S.vince.reverse(); partita(R, [sq[1], sq[0]], r, S); S.vince.reverse(); }
      else partita(R, sq, r, S);
    }
    var v = S.vince[0] / N * 100, cento = function (x, t) { return t ? x / t * 100 : 0; };
    return {
      partite: N, vittorie: v, margine: 196 * Math.sqrt(v / 100 * (1 - v / 100) / N),
      durata: S.durata.map(function (x) { return cento(x, N); }), round: S.round / N, minuti: S.minuti / N,
      aste: S.aste.map(function (x) { return cento(x, S.round); }), riuscite: S.riuscite.map(function (x, j) { return cento(x, S.aste[j]); }),
      riuscita: cento(S.riuscite.reduce(function (a, b) { return a + b; }, 0), S.round),
      rilanci: S.rilanci / S.round, pari: cento(S.pari, N), vuota: cento(S.vuota, N), rimonte: cento(S.rimonte, S.conMeta), ultimo: cento(S.ultimo, N), scarto: S.scarto / N, punti: S.punti / N
    };
  }

  var api = { REGOLE: REGOLE, PROFILI: PROFILI, TEMPO: TEMPO, generatore: generatore, esito: esito, valore: valore, simula: simula };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else radice.CiSta = api;
})(typeof window !== 'undefined' ? window : this);
