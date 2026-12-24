/*
  Malocchio - motore di simulazione Monte Carlo.
  Stesso file per l'analisi in blocco (Node) e per il simulatore nella scheda (browser).

  REGOLE: quelle della scheda (sezioni P, F, V).
  COMPORTAMENTI: ipotesi, raccolte in PROFILI. Vanno tarate con partite vere.
*/
(function (radice) {
  'use strict';

  var REGOLE = {
    giocatori: 5, cornetti: 3, rintocchi: 4, notti: 5,
    malocchio: true,        // occhiolino disponibile una volta per partita
    votiMeta: false,        // false: serve piu' di meta' dei voti; true: basta la meta'
    rimescola: false,       // true: se qualcuno pesca la propria Casa si ridistribuisce tutto, niente scambio con il vicino
    ultimoSguardo: false,   // true: chi ha 1 solo cornetto si salva con qualsiasi incrocio
    mestieri: true,         // ognuno, Jettatore compreso, ha una carta Mestiere segreta da usare una volta
    senzaForti: true,       // con 4-5 giocatori Fabbro e Fattucchiera restano nella scatola
    soloMestiere: null,     // per misurare un Mestiere alla volta: ne entra in gioco uno solo...
    soloA: 'paese'          // ...in mano a un Paesano ('paese') o allo Jettatore ('jett')
  };

  // percezione: probabilita' di accorgersi di chi ti fissa mentre guardi altrove
  // servi: probabilita' di servire chi ti cerca quando non sei ancora salvo
  // acume: quanto pesano gli indizi pubblici nel voto (1 = tutti)
  // rumore: peso di simpatie, bluff e impressioni sbagliate
  // soglia: sicurezza minima per indicare un sospetto
  // sabotaggio: probabilita' che lo Jettatore, in una Notte, eviti chi lo cerca
  // caccia: probabilita' che punti chi ha 1 solo cornetto, a Occhio aperto
  // precoce: probabilita' che faccia l'occhiolino anche quando non chiude la partita (la vittima poi lo accusa)
  var PROFILI = {
    principiante: { percezione: 0.35, servi: 0.35, acume: 0.4, rumore: 1.0, soglia: 0.45, sabotaggio: 0.6, caccia: 0.3, precoce: 0 },
    medio:        { percezione: 0.5,  servi: 0.5,  acume: 0.7, rumore: 0.7, soglia: 0.5,  sabotaggio: 0.8, caccia: 0.5, precoce: 0 },
    esperto:      { percezione: 0.65, servi: 0.5,  acume: 1.0, rumore: 0.4, soglia: 0.55, sabotaggio: 0.25, caccia: 0.7, precoce: 0 }
  };

  // Due per fase: Sorte, Veglia, Alba, Piazza
  var MESTIERI = ['comare', 'fabbro', 'lampionaio', 'sagrestano', 'sensale', 'fattucchiera', 'maresciallo', 'sindaco'];

  var ESITI = ['processo', 'resiste', 'autogol', 'alba', 'occhiolino', 'errore'];
  // paese: processo giusto, 5 Notti superate, autogol; Jettatore: Alba, Malocchio, processo sbagliato

  function generatore(seme) { // mulberry32
    var a = seme >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function normale(r) { return Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307179586 * r()); }
  function unisci(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b || {}) o[k] = b[k]; return o; }

  // F1 - Sorte. Restituisce quante carte sono state scambiate con il vicino.
  function sorte(n, r, compare, scambi, rimescola) {
    var i, j, t, q = 0;
    for (i = 0; i < n; i++) { compare[i] = i; scambi[i] = 0; }
    for (i = n - 1; i > 0; i--) { j = (r() * (i + 1)) | 0; t = compare[i]; compare[i] = compare[j]; compare[j] = t; }
    if (rimescola) {
      for (i = 0; i < n; i++) if (compare[i] === i) return sorte(n, r, compare, scambi, true);
      return 0;
    }
    for (i = 0; i < n; i++) if (compare[i] === i) {
      j = (i + 1) % n; t = compare[i]; compare[i] = compare[j]; compare[j] = t; scambi[i] = 1; q++;
    }
    return q;
  }

  // Una partita. ind = indizi appresi dal pilota; reg = eventuale registro da riempire.
  function partita(R, P, r, ind, reg, senzaVoto) {
    var n = R.giocatori, i, j, k, t;
    var jett = (r() * n) | 0, chi = {}, usati = 0; // chi[mestiere] = giocatore che lo ha ancora da usare
    MESTIERI.forEach(function (m) { chi[m] = -1; });
    if (R.soloMestiere) {
      i = (r() * (n - 1)) | 0; if (i >= jett) i++;
      chi[R.soloMestiere] = R.soloA === 'jett' ? jett : i;
    } else if (R.mestieri) {
      var mazzo = MESTIERI.filter(function (m) { return !(R.senzaForti && n <= 5 && (m === 'fabbro' || m === 'fattucchiera')); });
      for (i = 0; i < n; i++) { j = i + ((r() * (mazzo.length - i)) | 0); t = mazzo[i]; mazzo[i] = mazzo[j]; mazzo[j] = t; chi[mazzo[i]] = i; }
    }
    function usa(m) { chi[m] = -1; usati++; }
    function chiude(e) { fuori.esito = e; fuori.usati = usati; return fuori; }
    var protetto = -1, mostrato = -1, luce = false, tocchi, incroci = new Array(n), pesi = new Array(n), prima = new Array(n);
    var corn = new Array(n), scoperto = new Array(n), sosp = new Array(n);
    var compare = new Array(n), scambi = new Array(n), salvo = new Array(n), g = new Array(n), voti = new Array(n), umore = new Array(n);
    var visto = []; // visto[i][j]: quante volte i ha notato j che lo fissa in questa Notte
    for (i = 0; i < n; i++) { corn[i] = R.cornetti; scoperto[i] = false; sosp[i] = 0; visto.push(new Array(n)); }
    var occhio = R.malocchio, smascherato = false, spacciato;
    var fuori = { esito: null, notti: 0, scambi: 0, mancati: 0, prove: 0, processi: 0, sbagliati: 0, spacciati: 0, condannati: 0, pari: 0, usati: 0 };

    function scegliVisto(io, escludi) { // chi mi cerca di piu' e non e' ancora salvo
      var m = 0, s = -1, c = 0;
      for (var x = 0; x < n; x++) if (x !== io && x !== escludi && !salvo[x] && visto[io][x] > 0) {
        if (visto[io][x] > m) { m = visto[io][x]; s = x; c = 1; }
        else if (visto[io][x] === m && r() * ++c < 1) s = x;
      }
      return s;
    }
    function aCaso(io, filtro) {
      var s = -1, c = 0;
      for (var x = 0; x < n; x++) if (x !== io && (!filtro || filtro(x)) && r() * ++c < 1) s = x;
      return s;
    }
    function sospettoMedio(io) { var s = 0; for (var x = 0; x < n; x++) if (x !== io) s += sosp[x]; return s / (n - 1); }

    function guardaPaesano(io) {
      var cerca = scegliVisto(io, -1);
      // con 1 cornetto e Occhio aperto non si serve chi e' piu' sospetto della media
      if (cerca >= 0 && corn[io] === 1 && occhio && !scoperto[cerca] && cerca !== compare[io] && sosp[cerca] * P.acume > sospettoMedio(io) + 0.5) cerca = -1;
      if (R.ultimoSguardo && !salvo[io] && corn[io] === 1 && cerca >= 0) return cerca;
      if (!salvo[io]) return (cerca >= 0 && r() < P.servi) ? cerca : compare[io];
      if (cerca >= 0) return cerca;
      var s = aCaso(io, function (x) { return !salvo[x]; });
      return s >= 0 ? s : aCaso(io);
    }
    function guardaJettatore(io, sabota) {
      var x, s = -1, c = 0;
      if (occhio) {
        // chi ha 1 cornetto e mi sta cercando: colpo sicuro se ricambio
        for (x = 0; x < n; x++) if (x !== io && x !== protetto && corn[x] === 1 && visto[io][x] > 0 && r() * ++c < 1) s = x;
        if (s >= 0 && !(compare[s] === io && !salvo[s] && r() < 0.5)) return s;
        if (r() < P.caccia) { s = aCaso(io, function (y) { return corn[y] === 1 && y !== protetto; }); if (s >= 0) return s; }
      }
      if (!salvo[io] && (corn[io] === 1 || r() < 0.6)) {
        if (!(sabota && visto[io][compare[io]] > 0 && corn[io] > 1)) return compare[io];
      }
      if (!sabota) return guardaPaesano(io);
      s = aCaso(io, function (y) { return !visto[io][y]; }); // distrae chi non lo cerca
      return s >= 0 ? s : aCaso(io);
    }

    // giocatore con 1 cornetto da aiutare: prima se' stesso, poi il meno sospetto
    function bisognoso(io, filtro) {
      if (corn[io] === 1 && (!filtro || filtro(io))) return io;
      var s = -1;
      for (var x = 0; x < n; x++) if (x !== io && corn[x] === 1 && (!filtro || filtro(x)) && (s < 0 || sosp[x] < sosp[s])) s = x;
      return s;
    }

    for (var notte = 1; notte <= R.notti; notte++) {
      fuori.notti = notte;
      fuori.scambi += sorte(n, r, compare, scambi, R.rimescola) > 0 ? 1 : 0;
      for (i = 0; i < n; i++) { salvo[i] = false; incroci[i] = false; for (j = 0; j < n; j++) visto[i][j] = 0; }
      for (i = 0; i < n; i++) if (scambi[i]) { j = (i + 1) % n; if (compare[j] === i) visto[i][j] = 1; }
      spacciato = false; // un Paesano con 1 cornetto ha lo Jettatore come compare (T3)
      for (i = 0; i < n; i++) if (i !== jett && corn[i] === 1 && compare[i] === jett) spacciato = true;
      if (spacciato) fuori.spacciati++;
      var sabota = r() < P.sabotaggio;

      // F1 - Mestieri della Sorte
      protetto = -1; mostrato = -1;
      if ((k = chi.fabbro) >= 0) { // il ferro va a chi rischia; lo Jettatore lo tiene per se'
        t = k === jett ? (corn[k] === 1 ? k : -1) : bisognoso(k);
        if (t >= 0) { protetto = t; usa('fabbro'); }
      }
      if ((k = chi.comare) >= 0 && k !== jett) { // mostra la carta Compare di chi rischia
        t = bisognoso(k, function (x) { return x !== protetto; });
        if (t < 0 && notte === R.notti - 1) t = k;
        if (t >= 0) { mostrato = t; visto[compare[t]][t] = 9; usa('comare'); }
      }

      // F2 - Veglia
      tocchi = R.rintocchi;
      for (t = 0; t < tocchi; t++) {
        // Lampionaio: guarda tutto il tavolo per un rintocco, quindi lo Jettatore si comporta bene
        luce = false; k = chi.lampionaio;
        if (k >= 0 && t === 2 && (k === jett ? sabota && !salvo[k] && notte > 1 : (salvo[k] && bisognoso(k, function (x) { return !salvo[x]; }) >= 0))) { luce = true; usa('lampionaio'); }
        for (i = 0; i < n; i++) if (luce && i === k) g[i] = -1; else g[i] = (i === jett && !luce) ? guardaJettatore(i, sabota) : guardaPaesano(i);
        for (i = 0; i < n; i++) if (g[i] >= 0 && g[g[i]] === i) { incroci[i] = true; if (compare[i] === g[i] || (R.ultimoSguardo && corn[i] === 1)) salvo[i] = true; }
        for (i = 0; i < n; i++) { j = g[i]; if (j >= 0 && g[j] !== i && (g[j] < 0 || r() < P.percezione)) visto[j][i]++; }
        k = g[jett];
        if (occhio && !luce && k >= 0 && g[k] === jett && k !== protetto) {
          if (corn[k] === 1) { if (spacciato) fuori.condannati++; return chiude('occhiolino'); }
          if (corn[k] === 2 && !salvo[k] && t === tocchi - 1) { // doppio colpo: occhiolino e poi Alba
            if (spacciato) fuori.condannati++; return chiude('occhiolino');
          }
          if (P.precoce && r() < P.precoce) { corn[k]--; occhio = false; smascherato = true; }
        }
        // Sagrestano: dopo l'ultimo rintocco ne aggiunge uno
        if (t === R.rintocchi - 1 && (k = chi.sagrestano) >= 0) {
          var serve = k === jett ? occhio && bisognoso(k, function (x) { return x !== k && x !== protetto; }) >= 0
            : bisognoso(k, function (x) { return !salvo[x] && x !== protetto; }) >= 0;
          if (serve) { tocchi++; usa('sagrestano'); }
        }
      }

      // F3 - Sensale: a un giocatore vale un incrocio qualsiasi di questa Notte
      if ((k = chi.sensale) >= 0) {
        var vale = function (x) { return !salvo[x] && incroci[x] && x !== protetto; };
        t = k === jett ? (corn[k] === 1 && vale(k) ? k : -1) : bisognoso(k, vale);
        if (t < 0 && k !== jett && notte >= 3 && vale(k)) t = k;
        if (t >= 0) { salvo[t] = true; usa('sensale'); }
      }

      // F3 - Alba
      var caduto = false;
      for (i = 0; i < n; i++) {
        fuori.prove++;
        if (!salvo[i]) {
          fuori.mancati++;
          if (i !== protetto) corn[i]--;
          if (corn[i] === 0 && i !== jett) caduto = true;
        }
        if (reg) { // per il pilota: frequenze di mancato incrocio per ruolo
          k = compare[i];
          if (i !== jett) { reg.c[k === jett ? 1 : 0][salvo[i] ? 1 : 0]++; }
          reg.p[i === jett ? 1 : 0][salvo[i] ? 1 : 0]++;
        }
        sosp[compare[i]] += ind.compare[salvo[i] ? 1 : 0] * (i === mostrato && !salvo[i] ? 2 : 1); // carta mostrata: il compare non ha scuse
        sosp[i] += ind.proprio[salvo[i] ? 1 : 0];
      }
      if (caduto && corn[jett] === 0) fuori.pari++;
      if (caduto) { if (spacciato) fuori.condannati++; return chiude('alba'); } // se cadono insieme prevale lo Jettatore: caso non coperto dalle regole
      if (corn[jett] === 0) return chiude('autogol');
      if ((k = chi.fattucchiera) >= 0) { // ridà 1 cornetto a chi e' sceso a 1; lo Jettatore solo a se' stesso
        t = k === jett ? (corn[k] === 1 ? k : -1) : bisognoso(k);
        if (t >= 0) { corn[t]++; usa('fattucchiera'); }
      }

      // F4 - Piazza. All'ultima Notte un paese attento non vota: puo' solo perdere.
      if (senzaVoto || notte === R.notti) continue;
      if (smascherato) { fuori.processi++; return chiude('processo'); } // la perdita del cornetto e' visibile: la vittima e' creduta
      for (i = 0; i < n; i++) { prima[i] = 0; pesi[i] = 1; umore[i] = normale(r) * P.rumore; }
      for (var giro = 0; giro < 2; giro++) {
      for (i = 0; i < n; i++) voti[i] = 0;
      for (i = 0; i < n; i++) if (i !== jett) {
        var somma = 0, max = -1, reo = -1;
        for (j = 0; j < n; j++) if (j !== i && !scoperto[j]) {
          var e = Math.exp(P.acume * sosp[j] + 0.5 * prima[j] + umore[j] + normale(r) * P.rumore);
          somma += e; if (e > max) { max = e; reo = j; }
        }
        if (reo >= 0 && max / somma >= P.soglia + (corn[reo] === 1 ? 0.2 : 0)) {
          if (i === chi.maresciallo && notte > 1) { pesi[i] = 2; usa('maresciallo'); }
          voti[reo] += pesi[i];
        }
      }
      // lo Jettatore si accoda al sospetto piu' votato, se non e' lui
      k = -1;
      for (j = 0; j < n; j++) if (j !== jett && voti[j] > 0 && (k < 0 || voti[j] > voti[k])) k = j;
      if (k >= 0) {
        voti[k]++;
        if (chi.maresciallo === jett && voti[k] * 2 <= n && (voti[k] + 1) * 2 > n) { voti[k]++; usa('maresciallo'); }
      }
      // Sindaco: senza maggioranza fa rivotare; i voti gia' visti spostano gli indecisi (ipotesi: +0,5 a voto)
      k = -1;
      for (j = 0; j < n; j++) if (k < 0 || voti[j] > voti[k]) k = j;
      if (giro || chi.sindaco < 0 || voti[k] * 2 > n || (R.votiMeta && voti[k] * 2 >= n) || voti[k] < 2 || (chi.sindaco === jett && k === jett)) break;
      usa('sindaco');
      for (j = 0; j < n; j++) prima[j] = voti[j];
      }
      for (j = 0; j < n; j++) if (R.votiMeta ? voti[j] * 2 >= n && unico(voti, j) : voti[j] * 2 > n) {
        fuori.processi++;
        if (j === jett) return chiude('processo');
        fuori.sbagliati++; scoperto[j] = true;
        if (j !== protetto && --corn[j] === 0) return chiude('errore');
        break;
      }
    }
    return chiude('resiste');
  }
  function unico(v, j) { for (var x = 0; x < v.length; x++) if (x !== j && v[x] >= v[j]) return false; return true; }

  // Il tavolo impara quanto pesa un mancato incrocio: partite pilota senza voto.
  function pilota(R, P, r, quante) {
    var reg = { c: [[1, 1], [1, 1]], p: [[1, 1], [1, 1]] }, zero = { compare: [0, 0], proprio: [0, 0] };
    for (var i = 0; i < quante; i++) partita(R, P, r, zero, reg, true);
    function llr(t) {
      var a = t[1][0] / (t[1][0] + t[1][1]), b = t[0][0] / (t[0][0] + t[0][1]);
      return [Math.log(a / b), Math.log((1 - a) / (1 - b))];
    }
    return { compare: llr(reg.c), proprio: llr(reg.p) };
  }

  // Simula tante partite e riassume. Percentuali da 0 a 100.
  function simula(opz) {
    var R = unisci(REGOLE, opz.regole), P = unisci(PROFILI[opz.profilo || 'medio'], opz.comportamento);
    var N = opz.partite || 10000, r = generatore(opz.seme || 20261224);
    var ind = pilota(R, P, r, Math.min(1500, N));
    var tot = { notti: 0, scambi: 0, mancati: 0, prove: 0, processi: 0, sbagliati: 0, spacciati: 0, condannati: 0, pari: 0, usati: 0 }, esiti = {}, durata = [], k, i;
    ESITI.forEach(function (e) { esiti[e] = 0; });
    for (i = 0; i <= R.notti; i++) durata.push(0);
    for (i = 0; i < N; i++) {
      var f = partita(R, P, r, ind, null, opz.senzaVoto);
      esiti[f.esito]++; durata[f.notti]++;
      for (k in tot) tot[k] += f[k];
    }
    var jett = (esiti.alba + esiti.occhiolino + esiti.errore) / N;
    for (k in esiti) esiti[k] = 100 * esiti[k] / N;
    return {
      regole: R, profilo: opz.profilo || 'medio', partite: N,
      jettatore: 100 * jett, margine: 196 * Math.sqrt(jett * (1 - jett) / N), esiti: esiti,
      notti: tot.notti / N, durata: durata.map(function (d) { return 100 * d / N; }),
      mancati: 100 * tot.mancati / tot.prove, scambi: 100 * tot.scambi / tot.notti,
      processi: tot.processi / N, sbagliati: tot.processi ? 100 * tot.sbagliati / tot.processi : 0, pari: 100 * tot.pari / N,
      spacciati: 100 * tot.spacciati / N, condannati: tot.spacciati ? 100 * tot.condannati / tot.spacciati : 0,
      usati: tot.usati / N,
      indizi: ind
    };
  }

  var API = { MESTIERI: MESTIERI, REGOLE: REGOLE, PROFILI: PROFILI, ESITI: ESITI, simula: simula, sorte: sorte, generatore: generatore };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else radice.Malocchio = API;
})(typeof self !== 'undefined' ? self : this);
