// Analisi in blocco: node analisi.js  (circa 5 minuti)
// Scrive risultati.js (letto dalla scheda), griglia.csv e RISULTATI.md
var fs = require('fs'), path = require('path'), M = require('./motore.js');
var PROFILI = ['principiante', 'medio', 'esperto'], GRANDE = 60000, MEDIO = 24000, PICCOLO = 12000, CELLA = 2000, totale = 0;
function d2(x) { return Math.round(x * 100) / 100; }
function it(x) { return x.toFixed(2).replace('.', ','); }
function scrivi(n, t) { fs.writeFileSync(path.join(__dirname, n), t); }
function unisci(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b || {}) o[k] = b[k]; return o; }
function fai(o) {
  totale += o.partite; var x = M.simula(o), r = {}, k;
  for (k in x) r[k] = Array.isArray(x[k]) ? x[k].map(d2) : typeof x[k] === 'number' ? d2(x[k]) : x[k];
  r.eventi = d2((x.minuti - x.turni * M.TEMPO.turno) / M.TEMPO.evento);
  return r;
}
function perProfili(o, n) { var r = {}; PROFILI.forEach(function (p) { r[p] = fai(unisci(o, { profilo: p, partite: n })); }); return r; }

var ris = { regole: { caselle: M.REGOLE.caselle, porti: M.porti(M.REGOLE), proci: M.REGOLE.proci, mazzo: M.REGOLE.mazzo, tempo: M.TEMPO }, tipi: M.TIPI };
ris.base = perProfili({}, GRANDE);
ris.tavoli = {}; [3, 4, 5, 6].forEach(function (n) { ris.tavoli[n] = fai({ regole: { giocatori: n }, partite: MEDIO }); });

// Scenari per le alleanze: cima tra due navi, solo patti a parole, unione contro Scilla
ris.alleanze = {};
['cordata', 'nessuna', 'gruppo'].forEach(function (a) { ris.alleanze[a] = {}; [3, 4, 6].forEach(function (n) { ris.alleanze[a][n] = fai({ regole: { alleanza: a, giocatori: n }, partite: MEDIO }); }); });
ris.cima = {};
[1, 2, 3].forEach(function (c) { ris.cima[c] = {}; ['leale', 'traditore', 'solitario'].forEach(function (s) { ris.cima[c][s] = fai({ regole: { regge: c }, speciale: { stile: s }, partite: MEDIO }).speciale; }); });

var VAR = {
  subito: ['Vince subito il primo che arriva, senza completare il giro', { fine: 'subito' }],
  oboloPrimo: ['Un obolo di partenza al primo di turno', { oboliPrimo: 1 }],
  vendettaTutto: ['Vendetta anche per speronamenti e scambi', { vendettaPer: 'tutto' }],
  gettoni3: ['Tre gettoni Vendetta a testa', { gettoni: 3 }],
  senzaVendetta: ['Senza Vendetta', { vendetta: false }],
  senzaBottino: ['Senza bottino per chi manda Scilla a segno', { bottino: 0 }],
  oboloRitira: ["L'obolo fa ritirare un dado invece di spostarlo di 1", { obolo: 'ritira' }],
  senzaBestemmia: ['Senza bestemmia', { bestemmia: false }],
  senzaScilla: ['Senza Scilla', { scilla: false }],
  senzaSperone: ['Senza speronamento', { speronamento: false }],
  senzaRimpiazzo: ['Carte consumate non sostituite', { rimpiazzo: false }],
  pieta: ["Pietà degli dèi: chi è ultimo da solo tira 3 dadi", { pieta: true }],
  tempestaAvanti: ['La Tempesta colpisce solo le navi davanti', { tempestaAvanti: true }],
  circePrimo: ['Circe scambia con la nave in testa', { circePrimo: true }],
  rimonta: ['Pietà, Tempesta in avanti e Circe con il primo', { pieta: true, tempestaAvanti: true, circePrimo: true }],
  caccia: ['Scilla dà la caccia alla nave in testa', { caccia: true }],
  lungo: ['Percorso da 36 caselle e 11 banchetti', { caselle: 36, proci: 11 }]
};
ris.varianti = {};
Object.keys(VAR).forEach(function (k) {
  ris.varianti[k] = { nome: VAR[k][0], medio: fai({ regole: VAR[k][1], partite: MEDIO }), sei: fai({ regole: unisci(VAR[k][1], { giocatori: 6 }), partite: PICCOLO }) };
});
// Chi paga la vendetta larga e la vittoria immediata: uno stile fisso contro tre giocatori normali
ris.varianti.vendettaTutto.pacifico = fai({ regole: VAR.vendettaTutto[1], speciale: { stile: 'pacifico' }, partite: MEDIO }).speciale;
ris.varianti.gettoni3.pacifico = fai({ regole: VAR.gettoni3[1], speciale: { stile: 'pacifico' }, partite: MEDIO }).speciale;

var STILI = {
  velocista: 'Velocista: dado più alto alla nave, sempre',
  caso: 'A caso: assegna i dadi senza guardare',
  devoto: 'Devoto: non bestemmia mai',
  bestemmiatore: 'Bestemmiatore: bestemmia quasi a ogni turno',
  pacifico: 'Pacifico: non colpisce mai nessuno',
  violento: 'Violento: colpisce ogni volta che può',
  apripista: 'Apripista: cerca le carte coperte',
  seguace: 'Seguace: evita le carte coperte',
  leale: 'Leale: regge sempre la cima',
  traditore: 'Traditore: taglia sempre la cima',
  solitario: 'Solitario: non si lega mai'
};
ris.stili = {};
Object.keys(STILI).forEach(function (s) { var x = fai({ speciale: { stile: s }, partite: MEDIO }); ris.stili[s] = { nome: STILI[s], vittorie: x.speciale, margine: d2(196 * Math.sqrt(0.25 * 0.75 / MEDIO)) }; });
ris.sfide = {
  esperto_principianti: fai({ profilo: 'principiante', speciale: { profilo: 'esperto' }, partite: MEDIO }).speciale,
  esperto_medi: fai({ speciale: { profilo: 'esperto' }, partite: MEDIO }).speciale,
  principiante_medi: fai({ speciale: { profilo: 'principiante' }, partite: MEDIO }).speciale,
  principiante_esperti: fai({ profilo: 'esperto', speciale: { profilo: 'principiante' }, partite: MEDIO }).speciale
};

// Quanto contano le ipotesi piu' incerte: la cattiveria del tavolo e il tempo per turno
ris.sensibilita = { cattiveria: [0, 0.3, 0.6, 0.9, 1.4], esiti: [], tempo: [0.4, 0.6, 0.9] };
ris.sensibilita.cattiveria.forEach(function (c) { ris.sensibilita.esiti.push(fai({ comportamento: { cattiveria: c }, partite: PICCOLO })); });

// Partite di esempio: semi scelti con criteri fissi, cosi' la scheda le ricalcola con lo stesso motore
function cerca(regole, criterio, punteggio) {
  var best = null, bv = 1e9, s, e, c, v;
  for (s = 1; s <= 6000; s++) {
    e = M.racconta({ seme: s, regole: regole });
    c = {}; e.eventi.forEach(function (x) { c[x.t] = (c[x.t] || 0) + 1; if (x.t === 'morte') c[x.causa] = (c[x.causa] || 0) + 1; });
    if (!criterio(e, c)) continue;
    v = punteggio(e, c); if (v < bv) { bv = v; best = { seme: s, giocatori: (regole && regole.giocatori) || M.REGOLE.giocatori, vincitori: e.vincitori, giri: e.giri, finale: e.finale, pos: e.pos }; }
  }
  return best;
}
function secondo(e) { var w = e.vincitori[0], s = -1; e.pos.forEach(function (p, k) { if (k !== w && p > s) s = p; }); return s; }
ris.esempi = {
  E1: cerca({}, function (e, c) { return e.finale === 'arrivo' && e.giri === 9 && e.vincitori.length === 1 && c.taglia && c.regge && c.vendicato && c.scilla && c.fulmine && c.cordata; }, function (e, c) { return e.eventi.length; }),
  E2: cerca({}, function (e, c) { return e.finale === 'arrivo' && e.vincitori.length === 1 && e.giri <= 6; }, function (e, c) { return e.giri * 1000 + e.eventi.length; }),
  E3: cerca({ giocatori: 5 }, function (e, c) { return e.finale === 'volata' && e.vincitori.length === 1 && e.pos[e.vincitori[0]] - secondo(e) <= 2 && c.vendicato; }, function (e, c) { return -(c.morte || 0) * 10 + e.eventi.length / 10; })
};

// Griglia completa
var righe = ['Giocatori;Caselle;Banchetti dei Proci;Alleanze;Esperienza;Arrivo a Itaca %;Giri;Minuti;Capo a metà vince %;Ultimo a metà vince %;In corsa all\'ultimo giro %;Morti per giocatore;Cime per partita;Vittoria condivisa %'];
var NOMI = { cordata: 'cima', nessuna: 'solo a parole', gruppo: 'unione contro Scilla' };
ris.griglia = {};
[3, 4, 5, 6].forEach(function (n) { [28, 32, 36].forEach(function (c) { [8, 10, 12].forEach(function (k) { ['cordata', 'nessuna', 'gruppo'].forEach(function (a) { PROFILI.forEach(function (p) {
  var x = fai({ regole: { giocatori: n, caselle: c, proci: k, alleanza: a }, profilo: p, partite: CELLA });
  righe.push([n, c, k, NOMI[a], p, it(x.arrivo), it(x.giri), it(x.minuti), it(x.capo), it(x.coda), it(x.inCorsa), it(x.morti), it(x.cordate), it(x.pari)].join(';'));
  ris.griglia[[n, c, k, a, p].join('_')] = [x.arrivo, x.giri, x.minuti, x.capo, x.coda, x.inCorsa, x.morti];
}); }); }); }); });
ris.partite = totale; ris.cella = CELLA;

scrivi('griglia.csv', '\ufeff' + righe.join('\r\n') + '\r\n');
scrivi('risultati.js', '// Generato da analisi.js: non modificare a mano\n(typeof window !== \'undefined\' ? window : globalThis).RISULTATI = ' + JSON.stringify(ris) + ';\n');

// Rapporto leggibile
var b = ris.base, T = M.TIPI, md = [];
function tab(t, r) { md.push('| ' + t.join(' | ') + ' |', '|' + t.map(function () { return '---'; }).join('|') + '|'); r.forEach(function (x) { md.push('| ' + x.join(' | ') + ' |'); }); md.push(''); }
md.push('# Viaggi pazzi - risultati della simulazione', '',
  'Regole della bozza v0.3, nomi del set Odissea, 4 giocatori salvo dove indicato. Partite simulate: ' + totale.toLocaleString('it-IT') + '. Margine sulle vittorie (95%): ±' + it(b.medio.margine) + ' punti per le regole attuali. Il margine non copre gli errori sulle ipotesi di comportamento, che pesano di più.', '',
  '## Regole attuali', '');
tab(['Esperienza', 'Vittorie per posto a tavola %', 'Arrivo a Itaca %', 'Volata %', 'Giri', 'Minuti', 'Capo a metà vince %', 'Ultimo a metà vince %', 'Morti a testa', 'Bestemmie a testa', 'Oboli spesi a testa', 'Turni con scelta vera %'],
  PROFILI.map(function (p) { var x = b[p]; return [p, x.posti.map(it).join(' / '), it(x.arrivo), it(x.volata), it(x.giri), it(x.minuti), it(x.capo), it(x.coda), it(x.morti), it(x.bestemmie), it(x.oboliSpesi), it(x.vere)]; }));
md.push('## Numero di giocatori, livello medio', '');
tab(['Giocatori', 'Vittorie per posto %', 'Arrivo a Itaca %', 'Giri', 'Minuti', 'Capo a metà vince %', 'Ultimo a metà vince %', 'In corsa all\'ultimo giro %', 'Morti a testa'],
  [3, 4, 5, 6].map(function (n) { var x = ris.tavoli[n]; return [n, x.posti.map(it).join(' / '), it(x.arrivo), it(x.giri), it(x.minuti), it(x.capo), it(x.coda), it(x.inCorsa), it(x.morti)]; }));
md.push('## Scenari per le alleanze, livello medio', '');
var ra = []; ['cordata', 'nessuna', 'gruppo'].forEach(function (a) { [3, 4, 6].forEach(function (n) { var x = ris.alleanze[a][n]; ra.push([NOMI[a], n, it(x.arrivo), it(x.minuti), it(x.capo), it(x.coda), it(x.morti), it(x.speronamenti), it(x.cordate), it(x.rette), it(x.tagli), it(x.respinte)]); }); });
tab(['Scenario', 'Giocatori', 'Arrivo a Itaca %', 'Minuti', 'Capo a metà vince %', 'Ultimo a metà vince %', 'Morti a testa', 'Speronamenti', 'Cime', 'Cime rette', 'Cime tagliate', 'Scilla respinta'], ra);
md.push('Vittorie % di un giocatore con stile fisso contro tre normali, al variare delle caselle perse da chi regge la cima (quota equa 25,00):', '');
tab(['Caselle perse da chi regge', 'Leale', 'Traditore', 'Solitario'], [1, 2, 3].map(function (c) { return [c, it(ris.cima[c].leale), it(ris.cima[c].traditore), it(ris.cima[c].solitario)]; }));
md.push('## Varianti, livello medio', '');
tab(['Variante', 'Vittorie per posto %', 'Arrivo a Itaca %', 'Giri', 'Minuti', 'Capo a metà vince %', 'Ultimo a metà vince %', 'Morti a testa', 'Minuti in 6'],
  [['Regole attuali', b.medio, ris.tavoli[6]]].concat(Object.keys(VAR).map(function (k) { return [VAR[k][0], ris.varianti[k].medio, ris.varianti[k].sei]; })).map(function (v) { var x = v[1]; return [v[0], x.posti.map(it).join(' / '), it(x.arrivo), it(x.giri), it(x.minuti), it(x.capo), it(x.coda), it(x.morti), it(v[2].minuti)]; }));
md.push('## Stili di gioco contro tre giocatori normali (vittorie %, quota equa 25,00)', '');
tab(['Stile', 'Vittorie %'], Object.keys(STILI).map(function (s) { return [STILI[s], it(ris.stili[s].vittorie)]; }));
md.push('## Esperienza diversa allo stesso tavolo (vittorie % del giocatore diverso, quota equa 25,00)', '');
tab(['Sfida', 'Vittorie %'], [['Un esperto tra principianti', ris.sfide.esperto_principianti], ['Un esperto tra medi', ris.sfide.esperto_medi], ['Un principiante tra medi', ris.sfide.principiante_medi], ['Un principiante tra esperti', ris.sfide.principiante_esperti]].map(function (x) { return [x[0], it(x[1])]; }));
md.push('## Carte: quante volte scattano in una partita, livello medio', '');
tab(['Carta', 'Nel mazzo', 'Scatti per partita'], T.map(function (t, i) { return [t, M.REGOLE.mazzo[t], it(b.medio.carte[i])]; }));
md.push('## Ipotesi più incerta: quanto ci si colpisce al tavolo', '', 'La cattiveria indica quanto vale, per chi gioca, far perdere una casella a un altro. Il valore usato è 0,60.', '');
tab(['Cattiveria', 'Arrivo a Itaca %', 'Giri', 'Minuti', 'Morti a testa', 'Capo a metà vince %'], ris.sensibilita.cattiveria.map(function (c, i) { var x = ris.sensibilita.esiti[i]; return [it(c), it(x.arrivo), it(x.giri), it(x.minuti), it(x.morti), it(x.capo)]; }));
md.push('Durata con tempi per turno diversi, regole attuali (il valore usato è 0,60 minuti):', '');
tab(['Minuti per turno', '3 giocatori', '4 giocatori', '5 giocatori', '6 giocatori'], ris.sensibilita.tempo.map(function (t) { return [it(t)].concat([3, 4, 5, 6].map(function (n) { var x = ris.tavoli[n]; return it(x.turni * t + x.eventi * M.TEMPO.evento); })); }));
md.push('Tutte le combinazioni sono in [griglia.csv](griglia.csv).', '');
scrivi('RISULTATI.md', md.join('\n'));
console.log('Partite simulate: ' + totale + '. Esempi: ' + JSON.stringify(ris.esempi));
