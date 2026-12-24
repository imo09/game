// Analisi in blocco: node analisi.js  (circa 5 minuti)
// Scrive risultati.js (letto dalla scheda), griglia.csv e RISULTATI.md
var fs = require('fs'), path = require('path'), M = require('./motore.js');
var TAVOLI = [4, 5, 6, 7, 8], PROFILI = ['principiante', 'medio', 'esperto'], ESITI = M.ESITI;
var OBIETTIVO = 40;
var GRANDE = 100000, MEDIO = 20000, PICCOLO = 5000;
function d2(x) { return Math.round(x * 100) / 100; }
function it(x) { return x.toFixed(2).replace('.', ','); }
function scrivi(nome, testo) { fs.writeFileSync(path.join(__dirname, nome), testo); }
function esegui(p, n, regole, comportamento, partite, senzaVoto) {
  var R = { giocatori: n }, k; for (k in regole) R[k] = regole[k];
  return M.simula({ profilo: p, regole: R, comportamento: comportamento, partite: partite, senzaVoto: senzaVoto });
}
function perTutti(regole, comportamento, partite, senzaVoto) {
  var o = {};
  PROFILI.forEach(function (p) { o[p] = TAVOLI.map(function (n) {
    return d2(esegui(p, n, typeof regole === 'function' ? regole(n) : regole, comportamento, partite, senzaVoto).jettatore); }); });
  return o;
}

var ris = { partite: 0, obiettivo: OBIETTIVO, tavoli: TAVOLI, base: {}, varianti: {}, strategie: {}, griglia: {} };

// 1. Regole attuali
PROFILI.forEach(function (p) { ris.base[p] = TAVOLI.map(function (n) {
  var s = esegui(p, n, {}, {}, GRANDE);
  return { jett: d2(s.jettatore), margine: d2(s.margine), esiti: ESITI.map(function (e) { return d2(s.esiti[e]); }), notti: d2(s.notti), usati: d2(s.usati),
    durata: s.durata.slice(1).map(d2), mancati: d2(s.mancati), scambi: d2(s.scambi), processi: d2(s.processi), sbagliati: d2(s.sbagliati), pari: d2(s.pari), spacciati: d2(s.spacciati), condannati: d2(s.condannati) };
}); });

// 2. Varianti di regole, una alla volta e nella combinazione proposta
var VARIANTI = {
  senzaMestieri: ['Senza Mestieri (regole v0.3)', { mestieri: false }],
  tuttiOtto: ['Tutti gli 8 Mestieri anche con 4-5 giocatori', { senzaForti: false }],
  ultimoSguardo: ['Ultimo sguardo: con 1 cornetto salva qualsiasi incrocio', { ultimoSguardo: true }],
  rintocchi5: ['5 rintocchi', { rintocchi: 5 }],
  cornetti4: ['4 cornetti', { cornetti: 4 }],
  notti4: ['4 Notti', { notti: 4 }],
  notti6: ['6 Notti', { notti: 6 }],
  rimescola: ['Rimescolare invece di scambiare', { rimescola: true }],
  votiMeta: ['Processo con metà dei voti', { votiMeta: true }],
  senzaMalocchio: ['Senza occhiolino', { malocchio: false }]
};
Object.keys(VARIANTI).forEach(function (k) { ris.varianti[k] = perTutti(VARIANTI[k][1], {}, MEDIO); ris.varianti[k].nome = VARIANTI[k][0]; });

// 2b. Un solo Mestiere in gioco, in mano a un Paesano o allo Jettatore: giocatori medi
ris.singoli = {};
M.MESTIERI.forEach(function (m) { ris.singoli[m] = {}; ['paese', 'jett'].forEach(function (a) {
  ris.singoli[m][a] = TAVOLI.map(function (n) { return d2(esegui('medio', n, { mestieri: false, soloMestiere: m, soloA: a }, {}, MEDIO).jettatore); }); }); });

// 3. Strategie: si muove un comportamento alla volta
[['servi', [0, 0.25, 0.5, 0.75, 1]], ['sabotaggio', [0, 0.25, 0.5, 0.75, 1]]].forEach(function (c) {
  ris.strategie[c[0]] = { valori: c[1], esiti: c[1].map(function (v) { var o = {}; o[c[0]] = v; return perTutti({}, o, MEDIO); }) };
});
ris.strategie.precoce = perTutti({}, { precoce: 1 }, MEDIO);
ris.strategie.senzaVoto = perTutti({}, {}, MEDIO, true);

// 4. Griglia completa: giocatori x cornetti x rintocchi x notti x esperienza
var C = [2, 3, 4, 5], T = [3, 4, 5, 6], N = [3, 4, 5, 6];
var csv = ['Esperienza;Giocatori;Cornetti;Rintocchi;Notti;Vittorie Jettatore %;Margine +/-;Processo giusto %;Notti superate %;Autogol %;Alba %;Occhiolino %;Processo sbagliato %;Notti medie'];
ris.griglia = { cornetti: C, rintocchi: T, notti: N, valori: {} };
PROFILI.forEach(function (p) { ris.griglia.valori[p] = {}; TAVOLI.forEach(function (n) {
  ris.griglia.valori[p][n] = N.map(function (nt) { return C.map(function (c) { return T.map(function (t) {
    var s = esegui(p, n, { cornetti: c, rintocchi: t, notti: nt }, {}, PICCOLO);
    csv.push([p, n, c, t, nt, it(s.jettatore), it(s.margine)].concat(ESITI.map(function (e) { return it(s.esiti[e]); }), it(s.notti)).join(';'));
    return d2(s.jettatore);
  }); }); });
}); });
ris.partite = 15 * GRANDE + (Object.keys(VARIANTI).length + 5 + 5 + 2) * 15 * MEDIO + M.MESTIERI.length * 2 * TAVOLI.length * MEDIO + (csv.length - 1) * PICCOLO;

scrivi('risultati.js', 'window.RISULTATI = ' + JSON.stringify(ris) + ';\n');
scrivi('griglia.csv', '\ufeff' + csv.join('\r\n') + '\r\n');

// 5. Rapporto leggibile
function tab(nomi, righe) {
  return ['| ' + nomi.join(' | ') + ' |', '|' + nomi.map(function () { return '---'; }).join('|') + '|'].concat(righe.map(function (r) { return '| ' + r.join(' | ') + ' |'; })).join('\n');
}
var testa = ['Esperienza'].concat(TAVOLI.map(function (n) { return n + ' giocatori'; }));
function tabJett(o) { return tab(testa, PROFILI.map(function (p) { return [p].concat(o[p].map(it)); })); }
var md = '# Malocchio - risultati Monte Carlo\n\nFile generato da `analisi.js`. Partite simulate: ' + ris.partite.toLocaleString('it-IT') + '. Obiettivo: Jettatore vincente circa ' + it(OBIETTIVO) + '% delle volte.\n\n'
  + 'Le regole sono quelle della scheda; i comportamenti dei giocatori sono ipotesi (vedi `PROFILI` in `motore.js`). I confronti tra varianti sono più affidabili dei valori assoluti.\n\n'
  + '## Regole attuali: vittorie dello Jettatore (%)\n\n' + tabJett({ principiante: ris.base.principiante.map(function (x) { return x.jett; }), medio: ris.base.medio.map(function (x) { return x.jett; }), esperto: ris.base.esperto.map(function (x) { return x.jett; }) })
  + '\n\n## Regole attuali: come finiscono le partite, giocatori medi (%)\n\n'
  + tab(['Giocatori', 'Processo giusto', 'Notti superate', 'Autogol', 'Alba', 'Occhiolino', 'Processo sbagliato', 'Notti medie', 'Cadute simultanee', 'Mestieri usati'], ris.base.medio.map(function (x, i) { return [TAVOLI[i]].concat(x.esiti.map(it), it(x.notti), it(x.pari), it(x.usati)); }))
  + '\n\n## Varianti: vittorie dello Jettatore (%)\n' + Object.keys(VARIANTI).map(function (k) { return '\n### ' + VARIANTI[k][0] + '\n\n' + tabJett(ris.varianti[k]) + '\n'; }).join('')
  + '\n## Un solo Mestiere in gioco: vittorie dello Jettatore (%), giocatori medi\n\n'
  + tab(['Mestiere', 'In mano a'].concat(testa.slice(1)), [['nessuno', '-'].concat(ris.varianti.senzaMestieri.medio.map(it))].concat(M.MESTIERI.reduce(function (o, m) {
      return o.concat([[m, 'Paesano'].concat(ris.singoli[m].paese.map(it)), [m, 'Jettatore'].concat(ris.singoli[m].jett.map(it))]); }, []))) + '\n'
  + '\n## Strategie: vittorie dello Jettatore (%)\n'
  + [['servi', 'Paesani: probabilità di servire chi li cerca invece di inseguire'], ['sabotaggio', 'Jettatore: probabilità di evitare chi lo cerca']].map(function (c) {
      return ris.strategie[c[0]].valori.map(function (v, i) { return '\n### ' + c[1] + ' = ' + it(v) + '\n\n' + tabJett(ris.strategie[c[0]].esiti[i]) + '\n'; }).join(''); }).join('')
  + '\n### Occhiolino usato appena possibile\n\n' + tabJett(ris.strategie.precoce) + '\n\n### Paese che non vota mai\n\n' + tabJett(ris.strategie.senzaVoto)
  + '\n\n## Griglia completa\n\n' + (csv.length - 1) + ' combinazioni di giocatori, cornetti, rintocchi, Notti ed esperienza in `griglia.csv`.\n';
scrivi('RISULTATI.md', md);
console.log('Partite:', ris.partite);
