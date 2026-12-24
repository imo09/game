// Taglia la corda - motore di simulazione. Usato dalla scheda (browser) e dalle analisi (Node.js).
// REGOLE = prese dalla scheda. PROFILI, STILI e IPOTESI = come giocano le persone, da tarare con le partite vere.
(function (radice) {
  'use strict';
  var TIPI = ['calmo', 'vento', 'sirene', 'cariddi', 'ciclope', 'dono', 'circe', 'tiresia', 'tempesta', 'lotofagi'];
  var CALMO = 0, VENTO = 1, SIRENE = 2, CARIDDI = 3, CICLOPE = 4, DONO = 5, CIRCE = 6, TIRESIA = 7, TEMPESTA = 8, LOTOFAGI = 9;
  var REGOLE = {
    giocatori: 4,
    caselle: 32,           // Troia e' la casella 0, Itaca l'ultima
    porti: 3,              // porti a distanza regolare: con 32 caselle sono 8, 16, 24
    proci: 10,             // giri prima della volata finale
    mazzo: { calmo: 8, vento: 6, sirene: 3, cariddi: 3, ciclope: 4, dono: 5, circe: 3, tiresia: 3, tempesta: 3, lotofagi: 2 },
    vento: 2, cariddi: 3, tempesta: 2,
    scilla: true,          // il dado scartato muove Scilla, che divora chi trova
    caccia: false,         // proposta: Scilla non pattuglia, va sempre verso la nave in testa
    bestemmia: true,       // una volta per turno si ritirano i due dadi: con un doppio, fulmine
    obolo: 'sposta',       // che cosa fa un obolo: 'sposta' = un dado di 1 in piu' o in meno; 'ritira' = si ritira un dado
    oboloMorte: 1,         // oboli a chi muore
    bottino: 1,            // oboli a chi fa divorare una nave da Scilla
    vendetta: true,        // chi viene colpito da un altro riceve un suo gettone
    vendettaPer: 'morte',  // 'tutto' = ogni colpo subito da un altro; 'morte' = solo se si muore per mano di un altro
    gettoni: 1,            // gettoni Vendetta per giocatore: finche' il tuo e' in mano a un altro, non ne dai altri
    alleanza: 'cordata',   // 'cordata' = cima tra due navi; 'gruppo' = due navi insieme respingono Scilla; 'nessuna' = solo patti a parole
    regge: 2,              // caselle che arretra chi regge la cima
    speronamento: true, sperona: 2,
    rimpiazzo: true,       // le carte consumate sono sostituite da una nuova carta coperta
    fine: 'giro',          // 'giro' = si completa il giro, cosi' tutti giocano gli stessi turni; 'subito' = vince il primo che arriva
    pieta: false,          // proposta: chi e' ultimo da solo tira 3 dadi e ne tiene 2
    tempestaAvanti: false, // proposta: la Tempesta colpisce solo le navi davanti a chi la scopre
    circePrimo: false,     // proposta: Circe scambia con la nave in testa invece che con quella subito davanti
    oboliPrimo: 0          // proposta: oboli di partenza a chi gioca per primo
  };
  // conta: tiene il conto delle carte uscite per stimare quelle coperte
  // prudenza: quanto pesa il rischio di farsi trovare da Scilla
  // cattiveria: quanto vale far perdere caselle agli altri; costoV: quanto pesa regalare una Vendetta
  // rumore: errore di valutazione; margine: guadagno minimo per ritirare i dadi
  // fedele: che cosa fa quando il compagno di cima sta per morire; vendetta: danno minimo per usare una Vendetta
  // obolo: quanto vale un obolo, in caselle: piu' e' alto, meno volentieri lo si spende
  var PROFILI = {
    principiante: { conta: false, prudenza: 0, cattiveria: 0.8, costoV: 0, rumore: 1.6, margine: 1.2, fedele: 'leale', vendetta: 1.5, obolo: 1.2 },
    medio:        { conta: true, prudenza: 0.5, cattiveria: 0.6, costoV: 1, rumore: 0.8, margine: 0.6, fedele: 'opportunista', vendetta: 2.5, obolo: 1.2 },
    esperto:      { conta: true, prudenza: 1, cattiveria: 0.6, costoV: 2, rumore: 0.25, margine: 0.25, fedele: 'opportunista', vendetta: 3.5, obolo: 1.2 }
  };
  // Stili: modi di giocare fissi, per cercare una strategia dominante
  var STILI = ['normale', 'velocista', 'caso', 'devoto', 'bestemmiatore', 'pacifico', 'violento', 'apripista', 'seguace', 'leale', 'traditore', 'solitario'];
  var IPOTESI = {
    loto: 1.2,             // quanto costa il turno con un dado solo, in caselle
    soglia: 3.5,           // sotto questo valore del turno si pensa a ritirare
    bersaglio: 0.7         // quanto spesso chi puo' mandare Scilla su una nave lo fa
  };
  var TEMPO = { turno: 0.6, evento: 0.15 }; // minuti per turno e per ogni morte, incontro o vendetta

  function generatore(seme) {
    var a = (seme >>> 0) || 1;
    return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function normale(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307179586 * r()); }
  function completa(base, sopra) { var o = {}, k; for (k in base) o[k] = base[k]; for (k in sopra || {}) o[k] = sopra[k]; return o; }
  function dado(r) { return 1 + Math.floor(r() * 6); }

  // Posizioni dei porti e caselle con carta
  function porti(R) { var a = [], k; for (k = 1; k <= R.porti; k++) a.push(Math.round(R.caselle * k / (R.porti + 1))); return a; }
  // Scilla pattuglia le caselle da 1 a N-1 e rimbalza ai due capi. Restituisce [casella, verso]
  function scillaVa(sp, sd, d, N) { for (var k = 0; k < d; k++) { if (sp + sd < 1 || sp + sd > N - 1) sd = -sd; sp += sd; } return [sp, sd]; }
  // Con la caccia Scilla punta la nave in testa: il verso si decide prima di muovere
  function verso(G) {
    if (!G.R.caccia) return G.sd;
    for (var k = 0, mx = -1; k < G.n; k++) if (!G.arr[k] && G.pos[k] > mx) mx = G.pos[k];
    return mx > G.sp ? 1 : mx < G.sp ? -1 : G.sd;
  }

  function nuova(R, gente, r) {
    var N = R.caselle, P = porti(R), G = { R: R, N: N, n: gente.length, gente: gente, r: r }, x, t, k, mazzo = [];
    G.eporto = []; G.dietro = []; G.carta = []; G.sco = []; G.ignote = []; G.tot = 0;
    for (x = 0; x <= N; x++) { G.eporto[x] = P.indexOf(x) >= 0; G.dietro[x] = G.eporto[x] ? x : (x ? G.dietro[x - 1] : 0); G.carta[x] = -1; G.sco[x] = 0; }
    G.ultimo = P.length ? P[P.length - 1] : N;
    for (t = 0; t < TIPI.length; t++) { G.ignote[t] = R.mazzo[TIPI[t]] || 0; G.tot += G.ignote[t]; for (k = 0; k < G.ignote[t]; k++) mazzo.push(t); }
    for (k = mazzo.length - 1; k > 0; k--) { x = Math.floor(r() * (k + 1)); t = mazzo[k]; mazzo[k] = mazzo[x]; mazzo[x] = t; }
    for (x = 1; x < N; x++) if (!G.eporto[x] && mazzo.length) G.carta[x] = mazzo.pop();
    G.riserva = mazzo;
    G.pos = []; G.oboli = []; G.loto = []; G.arr = []; G.corda = []; G.dati = []; G.vend = []; G.morti = [];
    for (k = 0; k < G.n; k++) {
      G.pos[k] = 0; G.loto[k] = 0; G.arr[k] = 0; G.corda[k] = -1; G.dati[k] = 0; G.morti[k] = 0; G.vend[k] = [];
      G.oboli[k] = k ? 0 : R.oboliPrimo;
      for (x = 0; x < G.n; x++) G.vend[k][x] = 0;
    }
    G.sp = N - 1; G.sd = -1; G.proci = 0; G.giro = 0; G.volata = false; G.finita = false; G.vincitori = null;
    return G;
  }

  function peso(G, i, j, P) { // quanto mi conviene che j perda una casella
    var st = G.gente[i].stile;
    if (st === 'pacifico') return -0.5;
    if (st === 'violento') return 2;
    return P.cattiveria * (G.pos[j] >= G.pos[i] || G.volata ? 1 : 0.5);
  }
  function regge(G, c, i) { // c tiene la cima quando i sta per morire?
    var st = G.gente[c].stile, f = st === 'leale' || st === 'traditore' ? st : G.gente[c].P.fedele;
    if (f === 'leale') return true;
    if (f === 'traditore') return false;
    return G.pos[i] <= G.pos[c];   // opportunista: salva chi gli sta dietro, molla chi gli sta davanti
  }
  function salvato(G, j, q) { // j sta per morire: lo salva il compagno? q = casella colpita da Scilla, -1 se altra causa
    var c = G.corda[j];
    return c >= 0 && !(q >= 0 && G.pos[c] === q) && regge(G, c, j);
  }

  // Valore di un'assegnazione per il giocatore i: m caselle alla nave, s a Scilla (0 = Scilla ferma)
  function valuta(G, i, m, s, P) {
    var R = G.R, N = G.N, p = G.pos[i], st = G.gente[i].stile, sc = 0, j, n = 0, q = G.sp, dir = verso(G), k, x, t, c, start = p;
    G.paga = false;
    if (s && R.scilla) {
      for (k = 0; k < s; k++) { if (q + dir < 1 || q + dir > N - 1) dir = -dir; q += dir; }
      if (!G.eporto[q]) {
        for (j = 0; j < G.n; j++) if (!G.arr[j] && G.pos[j] === q) n++;
        if (n && !(R.alleanza === 'gruppo' && n > 1)) for (j = 0; j < G.n; j++) if (!G.arr[j] && G.pos[j] === q) {
          if (salvato(G, j, q)) { c = G.corda[j]; if (c === i) start = Math.max(0, p - R.regge); else if (j !== i) sc += peso(G, i, c, P) * R.regge; }
          else if (j === i) { start = G.dietro[p]; sc += P.obolo * R.oboloMorte; }
          else { sc += peso(G, i, j, P) * (q - G.dietro[q]) + R.bottino * P.obolo; if (R.vendetta && G.dati[i] < R.gettoni) sc -= P.costoV; }
        }
      }
    }
    var d = start + m, f, ev = 0;
    for (x = start + 1; x < d && x < N; x++) if (G.sco[x] && G.carta[x] === SIRENE) {
      if (G.oboli[i] > 0 && (d >= N || d - x >= 3)) { G.paga = true; sc -= P.obolo; } else d = x;
      break;
    }
    if (d >= N) return 1000 + sc;
    f = d;
    if (!G.eporto[d] && (t = G.carta[d]) >= 0) {
      if (G.sco[d]) {
        if (t === VENTO) { f = d + R.vento; if (f >= N) return 900 + sc; }
        else if (t === CARIDDI) f = Math.max(0, d - R.cariddi);
        else if (t === CICLOPE) { if (!salvato(G, i, -1)) { f = G.dietro[d]; sc += P.obolo * R.oboloMorte; } }
        else if (t === LOTOFAGI) sc -= IPOTESI.loto;
      } else {
        if (P.conta && G.tot > 0) {
          var avanti = 0, piu = N + 1;
          for (j = 0; j < G.n; j++) if (j !== i && !G.arr[j] && G.pos[j] > d && !G.eporto[G.pos[j]] && (R.circePrimo ? (piu > N || G.pos[j] > piu) : G.pos[j] < piu)) piu = G.pos[j];
          if (piu <= N) avanti = piu - d;
          ev = (G.ignote[VENTO] * (d + R.vento >= N ? 8 : R.vento) - G.ignote[CARIDDI] * R.cariddi
            + G.ignote[CICLOPE] * (salvato(G, i, -1) ? 0 : P.obolo * R.oboloMorte - (d - G.dietro[d]))
            + G.ignote[DONO] * P.obolo + G.ignote[CIRCE] * avanti + G.ignote[TIRESIA] * 0.3
            - G.ignote[TEMPESTA] * (R.tempestaAvanti ? -0.5 : 0.5) - G.ignote[LOTOFAGI] * IPOTESI.loto) / G.tot;
        }
        if (st === 'apripista') ev += 1; else if (st === 'seguace') ev -= 1.5;
      }
    }
    sc += f - p + ev;
    if (P.prudenza && R.scilla && f > 0 && f < N && !G.eporto[f] && !G.volata) {
      for (k = 0, x = q, t = dir; k < 6; k++) { if (x + t < 1 || x + t > N - 1) t = -t; x += t; if (x === f) { sc -= P.prudenza * (11 / 36) * IPOTESI.bersaglio * Math.max(0, f - G.dietro[f] - P.obolo); break; } }
    }
    return sc;
  }
  function migliore(G, i, a, b, P) { // miglior valore tra le due assegnazioni, senza errori di valutazione
    var u = valuta(G, i, a, b, P), v = a === b ? u : valuta(G, i, b, a, P);
    return u > v ? u : v;
  }

  function nota(G, e) { if (G.log) G.log.push(e); }
  function daiVendetta(G, da, a, lieve) { // lieve: colpo che non uccide (speronamento, scambio)
    if (!G.R.vendetta || da === a || G.dati[da] >= G.R.gettoni || (lieve && G.R.vendettaPer === 'morte')) return;
    G.vend[a][da]++; G.dati[da]++; G.S.vendetteDate++; nota(G, { t: 'vendetta', da: da, a: a });
  }
  function sciogli(G, i) { var c = G.corda[i]; if (c < 0) return; G.corda[i] = -1; G.corda[c] = -1; }
  function arrivati(G, i) {
    if (G.pos[i] >= G.ultimo && G.corda[i] >= 0) { nota(G, { t: 'sciolta', a: i, b: G.corda[i] }); sciogli(G, i); }
  }
  // causa: 'scilla', 'ciclope', 'fulmine'. colpevole: chi ha mosso Scilla, -1 se nessuno. q: casella colpita da Scilla
  function muori(G, i, causa, colpevole, q) {
    var c = G.corda[i], S = G.S;
    if (c >= 0 && causa !== 'fulmine' && !(q >= 0 && G.pos[c] === q)) {
      if (regge(G, c, i)) { G.pos[c] = Math.max(0, G.pos[c] - G.R.regge); S.rette++; G.eventi++; nota(G, { t: 'regge', chi: c, per: i, a: G.pos[c], causa: causa }); return false; }
      sciogli(G, i); S.tagli++; nota(G, { t: 'taglia', chi: c, su: i }); daiVendetta(G, c, i);
    }
    var da = G.pos[i];
    G.pos[i] = G.dietro[da]; if (causa !== 'fulmine') G.oboli[i] += G.R.oboloMorte; G.morti[i]++; S.morti[causa]++; S.perse += da - G.pos[i]; G.eventi++;
    nota(G, { t: 'morte', g: i, causa: causa, da: da, a: G.pos[i] });
    if (colpevole >= 0 && colpevole !== i) { G.oboli[colpevole] += G.R.bottino; daiVendetta(G, colpevole, i); }
    return true;
  }
  function arrivo(G, i) {
    G.pos[i] = G.N; G.arr[i] = 1; G.S.arrivi++; nota(G, { t: 'arrivo', g: i });
    if (G.R.fine === 'subito') { G.finita = true; G.vincitori = [i]; }
  }
  function consuma(G, x) {
    if (G.R.rimpiazzo && G.riserva.length) { G.carta[x] = G.riserva.pop(); G.sco[x] = 0; } else { G.carta[x] = -1; G.sco[x] = 1; }
  }
  function carta(G, i, x) {
    var R = G.R, t = G.carta[x], S = G.S, j, k, n;
    if (t < 0) return;
    var nuovaCarta = !G.sco[x];
    if (nuovaCarta) { G.sco[x] = 1; G.ignote[t]--; G.tot--; S.rivelate++; }
    S.carte[t]++; var ev = { t: 'carta', g: i, x: x, tipo: TIPI[t], nuova: nuovaCarta }; nota(G, ev);
    if (t === VENTO) { if (x + R.vento >= G.N) arrivo(G, i); else { G.pos[i] = x + R.vento; arrivati(G, i); } }
    else if (t === CARIDDI) G.pos[i] = Math.max(0, x - R.cariddi);
    else if (t === CICLOPE) muori(G, i, 'ciclope', -1, -1);
    else if (t === DONO) { G.oboli[i]++; consuma(G, x); }
    else if (t === CIRCE) {
      for (j = -1, k = 0; k < G.n; k++) if (k !== i && !G.arr[k] && G.pos[k] > x && !G.eporto[G.pos[k]] && (j < 0 || (R.circePrimo ? G.pos[k] > G.pos[j] : G.pos[k] < G.pos[j]))) j = k;
      consuma(G, x);
      if (j >= 0) { G.pos[i] = G.pos[j]; G.pos[j] = x; S.scambi++; G.eventi++; nota(G, { t: 'scambio', g: i, con: j, a: G.pos[i] }); daiVendetta(G, i, j, true); arrivati(G, i); }
    }
    else if (t === TIRESIA) {
      consuma(G, x);
      for (n = 0, k = G.pos[i] + 1; k < G.N && n < 3; k++) if (G.carta[k] >= 0 && !G.sco[k]) { G.sco[k] = 1; G.ignote[G.carta[k]]--; G.tot--; S.rivelate++; n++; nota(G, { t: 'vista', x: k, tipo: TIPI[G.carta[k]] }); }
    }
    else if (t === TEMPESTA) {
      consuma(G, x);
      for (k = 0; k < G.n; k++) if (!G.arr[k] && G.pos[k] > (R.tempestaAvanti ? x : 0) && !G.eporto[G.pos[k]]) G.pos[k] = Math.max(0, G.pos[k] - R.tempesta);
    }
    else if (t === LOTOFAGI) G.loto[i] = 1;
    ev.a = G.pos[i];
  }
  function vuoleCima(G, i) { var st = G.gente[i].stile; return st !== 'solitario' && st !== 'violento' && G.corda[i] < 0 && G.pos[i] < G.ultimo; }
  function incontro(G, i) {
    var R = G.R, f = G.pos[i], P = G.gente[i].P, st = G.gente[i].stile, j, b = -1, v, vb = 0;
    if (f <= 0 || f >= G.N) return;
    if (R.alleanza === 'cordata' && vuoleCima(G, i)) for (j = 0; j < G.n; j++) if (j !== i && !G.arr[j] && G.pos[j] === f && vuoleCima(G, j)) {
      G.corda[i] = j; G.corda[j] = i; G.S.cordate++; G.eventi++; nota(G, { t: 'cordata', a: i, b: j, x: f }); return;
    }
    if (!R.speronamento || G.eporto[f] || st === 'pacifico') return;
    for (j = 0; j < G.n; j++) if (j !== i && !G.arr[j] && G.pos[j] === f && G.corda[i] !== j) {
      v = peso(G, i, j, P) * R.sperona - (R.vendetta && R.vendettaPer !== 'morte' && G.dati[i] < R.gettoni && st !== 'violento' ? P.costoV : 0) + P.rumore * 0.5 * normale(G.r);
      if (v > vb) { vb = v; b = j; }
    }
    if (b >= 0) { G.pos[b] = Math.max(0, f - R.sperona); G.S.speronamenti++; G.eventi++; nota(G, { t: 'sperona', g: i, su: b, a: G.pos[b] }); daiVendetta(G, i, b, true); }
  }
  function naviga(G, i, m, paga) {
    var p = G.pos[i], d = p + m, x;
    for (x = p + 1; x < d && x < G.N; x++) if (G.sco[x] && G.carta[x] === SIRENE) {
      if (paga && G.oboli[i] > 0) { G.oboli[i]--; G.S.oboliSpesi++; G.S.sirenePagate++; nota(G, { t: 'cera', g: i }); } else { d = x; G.S.sireneFermate++; nota(G, { t: 'sirene', g: i, x: x }); }
      break;
    }
    nota(G, { t: 'muove', g: i, da: p, a: Math.min(d, G.N) });
    if (d >= G.N) { arrivo(G, i); return; }
    G.pos[i] = d; arrivati(G, i);
    if (!G.eporto[d]) carta(G, i, d);
    if (!G.finita && !G.arr[i]) incontro(G, i);
  }
  function scilla(G, s, colpevole, vendicatore) {
    var R = G.R, v = scillaVa(G.sp, verso(G), s, G.N), q = v[0], j, n = 0, vittime = [];
    G.sp = q; G.sd = v[1];
    if (!G.eporto[q]) for (j = 0; j < G.n; j++) if (!G.arr[j] && G.pos[j] === q) vittime.push(j);
    nota(G, { t: 'scilla', s: s, a: q, vittime: vittime.length });
    if (!vittime.length) return;
    if (R.alleanza === 'gruppo' && vittime.length > 1) { G.sd = -G.sd; G.S.respinte++; nota(G, { t: 'respinta', x: q }); return; }
    G.S.morsi++;
    // prima si decide chi e' colpito, poi si muore: due navi colpite insieme non possono reggersi
    for (n = 0; n < vittime.length; n++) { j = vittime[n]; muori(G, j, 'scilla', j === colpevole || (vendicatore && j === G.attivo) ? -1 : colpevole, q); }
  }

  function turno(G, i) {
    var R = G.R, r = G.r, S = G.S, P = G.gente[i].P, st = G.gente[i].stile, a, b, u, v, k, j, x, y, m, s, paga;
    G.attivo = i; S.turni++;
    if (G.loto[i]) { G.loto[i] = 0; a = dado(r); nota(G, { t: 'tiro', g: i, a: a, b: 0 }); naviga(G, i, a, valuta(G, i, a, 0, P) > -1e9 && G.paga); return; }
    a = dado(r); b = dado(r);
    if (R.pieta) { // ultimo da solo: terzo dado, si tengono i due migliori
      for (k = 0, x = 1; k < G.n; k++) if (k !== i && !G.arr[k] && G.pos[k] <= G.pos[i]) x = 0;
      if (x) { y = dado(r); S.pieta++; u = migliore(G, i, a, b, P); v = migliore(G, i, a, y, P); x = migliore(G, i, b, y, P); nota(G, { t: 'pieta', g: i, a: a, b: b, c: y }); if (v > u && v >= x) b = y; else if (x > u) { a = b; b = y; } }
    }
    nota(G, { t: 'tiro', g: i, a: a, b: b });
    if (st !== 'velocista' && st !== 'caso') {
      var fatta = st === 'devoto' || !R.bestemmia, giri = 0;
      while (giri++ < 6) {
        var ora = migliore(G, i, a, b, P), gB = -1e9, gO = -1e9, oa = a, ob = b, e, piu;
        if (ora >= 900) break;
        if (!fatta && (ora < IPOTESI.soglia || st === 'bestemmiatore')) { // bestemmia: 30 esiti buoni su 36, 6 doppi che fulminano
          for (e = 0, x = 1; x <= 6; x++) for (y = x + 1; y <= 6; y++) e += 2 * Math.min(migliore(G, i, x, y, P), 12);
          e += 6 * (G.dietro[G.pos[i]] - G.pos[i]);   // il fulmine non da' oboli
          gB = e / 36 - Math.min(ora, 12);
          if (st === 'bestemmiatore') gB += 3;
        }
        if (G.oboli[i] > 0 && R.obolo !== 'nessuno') {
          if (R.obolo === 'ritira') { // variante: l'obolo fa ritirare un dado
            if (ora < IPOTESI.soglia) {
              for (e = 0, x = 1; x <= 6; x++) e += Math.min(migliore(G, i, x, b, P), 12); u = e / 6;
              for (e = 0, x = 1; x <= 6; x++) e += Math.min(migliore(G, i, a, x, P), 12); v = e / 6;
              oa = u >= v ? 0 : a; ob = u >= v ? b : 0; gO = Math.max(u, v) - Math.min(ora, 12) - P.obolo;
            }
          } else for (k = 0; k < 4; k++) { // regola: l'obolo sposta un dado di 1
            x = a + (k === 0 ? 1 : k === 1 ? -1 : 0); y = b + (k === 2 ? 1 : k === 3 ? -1 : 0);
            if (x < 1 || x > 6 || y < 1 || y > 6) continue;
            piu = Math.min(migliore(G, i, x, y, P), 12) - Math.min(ora, 12) - P.obolo;
            if (piu > gO) { gO = piu; oa = x; ob = y; }
          }
        }
        u = P.margine + Math.abs(P.rumore * 0.5 * normale(r));
        if (gB > u && gB >= gO) {
          fatta = true; a = dado(r); b = dado(r); S.bestemmie++; nota(G, { t: 'bestemmia', g: i, a: a, b: b });
          if (a === b) { S.fulmini++; muori(G, i, 'fulmine', -1, -1); return; }
        } else if (gO > u) {
          G.oboli[i]--; S.oboliSpesi++; S.ritiri++; a = oa || dado(r); b = ob || dado(r); nota(G, { t: 'obolo', g: i, a: a, b: b });
        } else break;
      }
    }
    // Vendetta: chi ha un gettone del giocatore di turno puo' assegnare i dadi al posto suo
    u = valuta(G, i, a, b, P); paga = G.paga; v = valuta(G, i, b, a, P); var paga2 = G.paga, vend = -1;
    S.scelte++; if (a === b) S.doppi++; else if (Math.abs(u - v) >= 1) S.vere++;
    if (R.vendetta && a !== b) for (k = 1; k < G.n && vend < 0; k++) {
      j = (i + k) % G.n;
      if (G.vend[j][i] > 0 && Math.abs(u - v) >= (G.volata || Math.max(u, v) >= 900 ? 0.5 : G.gente[j].P.vendetta)) vend = j;
    }
    if (vend >= 0) {
      G.vend[vend][i]--; G.dati[i]--; S.vendetteUsate++; G.eventi++; nota(G, { t: 'vendicato', da: vend, su: i });
      if (u <= v) { m = a; s = b; } else { m = b; s = a; paga = paga2; }
    } else if (st === 'velocista') { if (a >= b) { m = a; s = b; } else { m = b; s = a; paga = paga2; } }
    else if (st === 'caso') { if (r() < 0.5) { m = a; s = b; } else { m = b; s = a; paga = paga2; } }
    else {
      if (u + P.rumore * normale(r) >= v + P.rumore * normale(r)) { m = a; s = b; } else { m = b; s = a; paga = paga2; }
      if ((m === a ? u : v) < (m === a ? v : u) - 1) S.sbagli++;
    }
    nota(G, { t: 'assegna', g: i, nave: m, scilla: s });
    if (R.scilla) scilla(G, s, vend >= 0 ? vend : i, vend >= 0);
    if (!G.finita) naviga(G, i, m, paga);
  }

  function chiudi(G) { // fine senza arrivo immediato: vince chi e' piu' avanti, poi chi ha piu' oboli
    var best = -1, o = -1, k, v = [];
    for (k = 0; k < G.n; k++) if (G.pos[k] > best || (G.pos[k] === best && G.oboli[k] > o)) { best = G.pos[k]; o = G.oboli[k]; }
    for (k = 0; k < G.n; k++) if (G.pos[k] === best && G.oboli[k] === o) v.push(k);
    G.finita = true; G.vincitori = v;
  }

  // gente: [{P, stile}] in ordine di turno. S: contatori. log: elenco di eventi, se serve il racconto
  function partita(R, gente, r, S, log) {
    var G = nuova(R, gente, r), i, k, n = G.n, capo = -1, coda = -1, inizio = [], finale = 'arrivo';
    G.S = S; G.log = log || null; G.eventi = 0;
    var prima = S.turni;
    while (!G.finita) {
      G.giro++; nota(G, { t: 'giro', n: G.giro, volata: G.volata, pos: G.pos.slice(), scilla: G.sp });
      for (k = 0; k < n; k++) inizio[k] = G.pos[k];
      for (i = 0; i < n && !G.finita; i++) if (!G.arr[i]) turno(G, i);
      if (G.finita) break;
      if (G.arr.indexOf(1) >= 0) { chiudi(G); break; }   // fine 'giro': qualcuno e' arrivato
      if (G.volata) { finale = 'volata'; chiudi(G); break; }
      G.proci++; nota(G, { t: 'proci', n: G.proci });
      if (G.proci >= R.proci) { G.volata = true; nota(G, { t: 'volata' }); }
      if (capo === -1) {
        var mx = -1, mn = 1e9, cm = 0, cn = 0;
        for (k = 0; k < n; k++) { if (G.pos[k] > mx) { mx = G.pos[k]; cm = 1; capo = k; } else if (G.pos[k] === mx) cm++; if (G.pos[k] < mn) { mn = G.pos[k]; cn = 1; coda = k; } else if (G.pos[k] === mn) cn++; }
        if (mx < G.N / 2) capo = coda = -1; else { if (cm > 1) capo = -2; if (cn > 1) coda = -2; }
      }
    }
    var v = G.vincitori, w = v[0], quota = 1 / v.length, mxI = -1, inCorsa = 0;
    for (k = 0; k < v.length; k++) { S.vince[v[k]] += quota; if (G.gente[v[k]].speciale) S.speciale += quota; }
    if (v.length > 1) S.pari++;
    S.finali[finale]++; S.giri[Math.min(G.giro, S.giri.length - 1)]++; S.sommaGiri += G.giro;
    S.minuti += (S.turni - prima) * TEMPO.turno + G.eventi * TEMPO.evento;
    if (capo >= 0) { S.conCapo++; if (v.indexOf(capo) >= 0) S.capo += quota; }
    if (coda >= 0) { S.conCoda++; if (v.indexOf(coda) >= 0) S.coda += quota; }
    for (k = 0; k < n; k++) if (inizio[k] > mxI) mxI = inizio[k];
    for (k = 0; k < n; k++) { if (mxI - inizio[k] <= 6) inCorsa++; S.mortiG[Math.min(G.morti[k], S.mortiG.length - 1)]++; }
    S.inCorsa += inCorsa / n;
    var sec = -1; for (k = 0; k < n; k++) if (v.indexOf(k) < 0 && G.pos[k] > sec) sec = G.pos[k];
    S.scarto += G.pos[w] - sec;
    for (i = 0, k = 1; k < G.N; k++) if (G.carta[k] >= 0 && G.sco[k]) i++;
    S.scoperte += i;
    if (log) nota(G, { t: 'fine', vincitori: v, finale: finale, pos: G.pos.slice(), giri: G.giro });
    return { vincitori: v, giri: G.giro, finale: finale, pos: G.pos.slice(), morti: G.morti.slice() };
  }

  function contatori(n) {
    var S = { vince: [], speciale: 0, pari: 0, finali: { arrivo: 0, volata: 0 }, giri: [], sommaGiri: 0, turni: 0, minuti: 0, morti: { scilla: 0, ciclope: 0, fulmine: 0 }, perse: 0, mortiG: [0, 0, 0, 0, 0, 0, 0],
      bestemmie: 0, fulmini: 0, oboliSpesi: 0, ritiri: 0, sirenePagate: 0, sireneFermate: 0, vendetteDate: 0, vendetteUsate: 0, cordate: 0, rette: 0, tagli: 0, speronamenti: 0, scambi: 0, morsi: 0, respinte: 0, pieta: 0,
      carte: [], rivelate: 0, scoperte: 0, arrivi: 0, conCapo: 0, capo: 0, conCoda: 0, coda: 0, inCorsa: 0, scarto: 0, scelte: 0, doppi: 0, vere: 0, sbagli: 0 }, k;
    for (k = 0; k < n; k++) S.vince.push(0);
    for (k = 0; k < 16; k++) S.giri.push(0);
    for (k = 0; k < TIPI.length; k++) S.carte.push(0);
    return S;
  }
  function tavolo(o, R, g) { // chi siede dove nella partita g
    var n = R.giocatori, a = [], k, p, sp = o.speciale, posto = sp ? (sp.posto === undefined ? g % n : sp.posto) : -1;
    for (k = 0; k < n; k++) {
      p = o.profili ? o.profili[k % o.profili.length] : (o.profilo || 'medio');
      a.push(k === posto ? { P: completa(completa(PROFILI[sp.profilo || p], o.comportamento), sp.comportamento), stile: sp.stile || 'normale', speciale: true }
        : { P: completa(PROFILI[p], o.comportamento), stile: o.stile || 'normale' });
    }
    return a;
  }
  // o: {regole, profilo | profili, stile, speciale: {stile, profilo, posto}, comportamento, partite, seme}
  function simula(o) {
    o = o || {};
    var R = completa(REGOLE, o.regole), N = o.partite || 10000, r = generatore(o.seme || 1), n = R.giocatori, S = contatori(n), g, k, pc = function (x) { return 100 * x / N; };
    for (g = 0; g < N; g++) partita(R, tavolo(o, R, g), r, S);
    var gioc = N * n, m = S.morti.scilla + S.morti.ciclope + S.morti.fulmine, equo = 100 / n;
    return {
      partite: N, giocatori: n, equo: equo,
      posti: S.vince.map(pc), margine: 196 * Math.sqrt(equo / 100 * (1 - equo / 100) / N),
      speciale: o.speciale ? pc(S.speciale) : null,
      arrivo: pc(S.finali.arrivo), volata: pc(S.finali.volata), pari: pc(S.pari),
      giri: S.sommaGiri / N, turni: S.turni / N, minuti: S.minuti / N, durata: S.giri.map(pc),
      morti: m / gioc, perScilla: S.morti.scilla / gioc, perCiclope: S.morti.ciclope / gioc, perFulmine: S.morti.fulmine / gioc, perse: m ? S.perse / m : 0,
      mortiG: S.mortiG.map(function (x) { return 100 * x / gioc; }),
      bestemmie: S.bestemmie / gioc, fulmini: S.bestemmie ? 100 * S.fulmini / S.bestemmie : 0, oboliSpesi: S.oboliSpesi / gioc,
      vendetteDate: S.vendetteDate / N, vendetteUsate: S.vendetteUsate / N, cordate: S.cordate / N, rette: S.rette / N, tagli: S.tagli / N, speronamenti: S.speronamenti / N, scambi: S.scambi / N,
      morsi: S.morsi / N, respinte: S.respinte / N, pieta: S.pieta / N, sireneFermate: S.sireneFermate / N, sirenePagate: S.sirenePagate / N,
      carte: S.carte.map(function (x) { return x / N; }), scoperte: S.scoperte / N,
      capo: S.conCapo ? 100 * S.capo / S.conCapo : 0, coda: S.conCoda ? 100 * S.coda / S.conCoda : 0, inCorsa: pc(S.inCorsa), scarto: S.scarto / N,
      doppi: 100 * S.doppi / S.scelte, vere: 100 * S.vere / S.scelte
    };
  }
  // Una partita raccontata mossa per mossa: stesso motore, stesso seme, stesso risultato
  function racconta(o) {
    o = o || {};
    var R = completa(REGOLE, o.regole), r = generatore(o.seme || 1), log = [], S = contatori(R.giocatori);
    var e = partita(R, tavolo(o, R, 0), r, S, log);
    e.eventi = log; e.porti = porti(R); e.caselle = R.caselle;
    return e;
  }

  var api = { TIPI: TIPI, REGOLE: REGOLE, PROFILI: PROFILI, STILI: STILI, IPOTESI: IPOTESI, TEMPO: TEMPO, generatore: generatore, porti: porti, scillaVa: scillaVa, nuova: nuova, valuta: valuta, simula: simula, racconta: racconta, completa: completa };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else radice.TagliaLaCorda = api;
})(typeof window !== 'undefined' ? window : this);
