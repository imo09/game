// Analisi in blocco: node analisi.js  (circa 2 minuti)
// Scrive risultati.js (letto dalla scheda), griglia.csv e RISULTATI.md
var fs = require('fs'), path = require('path'), M = require('./motore.js');
var PROFILI = ['principiante', 'medio', 'esperto'], GRANDE = 200000, MEDIO = 50000, PICCOLO = 20000, totale = 0;
var L2468 = { 2: 2, 3: 4, 4: 6, 5: 8 };
function d2(x) { return Math.round(x * 100) / 100; }
function it(x) { return x.toFixed(2).replace('.', ','); }
function scrivi(n, t) { fs.writeFileSync(path.join(__dirname, n), t); }
function fai(o) { totale += o.partite; var x = M.simula(o); return {
  vittorie: d2(x.vittorie), margine: d2(x.margine), round: d2(x.round), minuti: d2(x.minuti), aste: x.aste.slice(2).map(d2), riuscite: x.riuscite.slice(2).map(d2),
  riuscita: d2(x.riuscita), alte: d2(x.aste[4] + x.aste[5]), rilanci: d2(x.rilanci), pari: d2(x.pari), vuota: d2(x.vuota), rimonte: d2(x.rimonte), ultimo: d2(x.ultimo), scarto: d2(x.scarto), durata: x.durata.map(d2) }; }
function perProfili(o, n) { var r = {}; PROFILI.forEach(function (p) { var q = { profilo: p, partite: n }; for (var k in o) q[k] = o[k]; r[p] = fai(q); }); return r; }

var ris = { base: perProfili({}, GRANDE), varianti: {}, stili: {}, sfide: {}, sensibilita: {} };

var VAR = {
  penalita2: ['Penalità doppia: 2 punti per carta mancata', { penalita: 2 }],
  premi2468: ['Premi 2 / 4 / 6 / 8', { premi: L2468 }],
  massimo4: ['Puntata massima 4', { massimo: 4 }],
  carte24: ['24 carte a terra, 6 in riserva', { carte: 24, riserva: 6 }],
  fine3: ['Fine a 3 carte', { fine: 3 }],
  stop: ['Ci si ferma al primo errore', { stopErrore: true }],
  parziale: ['Le carte riconosciute valgono 1 punto anche se si fallisce', { parziale: true }],
  senzaGirata: ['Senza girata', { girata: false }],
  proposta: ['Proposta: penalità doppia, premi 2 / 4 / 6 / 8, 24 carte', { penalita: 2, premi: L2468, carte: 24, riserva: 6 }]
};
Object.keys(VAR).forEach(function (k) { ris.varianti[k] = perProfili({ regole: VAR[k][1] }, MEDIO); ris.varianti[k].nome = VAR[k][0]; });

['prudente', 'attesa', 'spaccone'].forEach(function (s) { ris.stili[s] = perProfili({ stili: [s, 'normale'], alterna: true }, MEDIO); });
[['esperto', 'principiante'], ['medio', 'principiante'], ['esperto', 'medio']].forEach(function (c) { ris.sfide[c.join('_')] = fai({ profili: c, alterna: true, partite: MEDIO }); });

// Quanto conta l'ipotesi piu' incerta: quanto e' difficile legare molte carte
ris.sensibilita = { calo: [0.35, 0.45, 0.55, 0.65, 0.80], attuale: [], doppia: [] };
ris.sensibilita.calo.forEach(function (c) {
  ris.sensibilita.attuale.push(fai({ comportamento: { calo: c }, partite: MEDIO }));
  ris.sensibilita.doppia.push(fai({ comportamento: { calo: c }, regole: { penalita: 2 }, partite: MEDIO }));
});

// Griglia completa
var CARTE = [16, 20, 24], FINE = [3, 5, 7], PEN = [1, 2], PREMI = { crescenti: M.REGOLE.premi, regolari: L2468 };
ris.griglia = { carte: CARTE, fine: FINE, valori: {} };
var csv = ['Esperienza;Premi;Penalità;Carte a terra;Fine a;Aste riuscite %;Puntate da 4-5 %;Round;Minuti;Rimonte %;Pareggi %;Riserva vuota %'];
PROFILI.forEach(function (p) { Object.keys(PREMI).forEach(function (m) { PEN.forEach(function (pen) {
  ris.griglia.valori[[p, m, pen].join('_')] = FINE.map(function (f) { return CARTE.map(function (c) {
    var x = fai({ profilo: p, partite: PICCOLO, regole: { carte: c, riserva: 30 - c, fine: f, penalita: pen, premi: PREMI[m] } });
    csv.push([p, m === 'crescenti' ? '2/4/7/11' : '2/4/6/8', pen, c, f].concat([x.riuscita, x.alte, x.round, x.minuti, x.rimonte, x.pari, x.vuota].map(it)).join(';'));
    return { riuscita: x.riuscita, minuti: x.minuti, round: x.round, alte: x.alte };
  }); });
}); }); });
ris.partite = totale;
scrivi('risultati.js', 'window.RISULTATI = ' + JSON.stringify(ris) + ';\n');
scrivi('griglia.csv', '\ufeff' + csv.join('\r\n') + '\r\n');

var B = ris.base, V = ris.varianti, md = [];
function tab(t, righe) { md.push('| ' + t.join(' | ') + ' |', '|' + t.map(function () { return '---'; }).join('|') + '|'); righe.forEach(function (r) { md.push('| ' + r.join(' | ') + ' |'); }); md.push(''); }
md.push('# Ci sta - risultati della simulazione', '', 'Partite simulate: ' + totale.toLocaleString('it-IT') + '. Margine massimo sulle vittorie (95%): ±' + it(B.medio.margine) + ' punti per le regole attuali. Il margine non copre gli errori sulle ipotesi di comportamento, che pesano di più.', '',
  '## Regole attuali', '');
tab(['Esperienza', 'Vince chi apre %', 'Aste riuscite %', 'Puntate 2 / 3 / 4 / 5 %', 'Riuscita 2 / 3 / 4 / 5 %', 'Round', 'Minuti', 'Rimonte %', 'Pareggi %', 'Riserva vuota %'], PROFILI.map(function (p) { var x = B[p]; return [p, it(x.vittorie), it(x.riuscita), x.aste.map(it).join(' / '), x.riuscite.map(it).join(' / '), it(x.round), it(x.minuti), it(x.rimonte), it(x.pari), it(x.vuota)]; }));
md.push('## Varianti, giocatori medi', '');
tab(['Variante', 'Aste riuscite %', 'Puntate da 4-5 %', 'Round', 'Minuti', 'Rimonte %', 'Riserva vuota %'], [['Regole attuali', B.medio]].concat(Object.keys(V).map(function (k) { return [V[k].nome, V[k].medio]; })).map(function (r) { var x = r[1]; return [r[0], it(x.riuscita), it(x.alte), it(x.round), it(x.minuti), it(x.rimonte), it(x.vuota)]; }));
md.push('## Stili di gioco contro una squadra normale (vittorie %)', '');
tab(['Stile', 'Principianti', 'Medi', 'Esperti'], [['Prudente: apre a 2 e non rilancia mai', 'prudente'], ['Attesa: apre normalmente, poi lascia sempre', 'attesa'], ['Spaccone: punta sempre almeno 4', 'spaccone']].map(function (s) { return [s[0]].concat(PROFILI.map(function (p) { return it(ris.stili[s[1]][p].vittorie); })); }));
md.push('## Squadre di livello diverso (vittorie % della prima)', '');
tab(['Sfida', 'Vittorie %'], Object.keys(ris.sfide).map(function (k) { return [k.replace('_', ' contro '), it(ris.sfide[k].vittorie)]; }));
md.push('## Ipotesi più incerta: difficoltà dei legami lunghi, giocatori medi', '', 'Il calo indica quanto peggiora il legame per ogni carta in più. Il valore usato è 0,55.', '');
tab(['Calo', 'Riuscite % (penalità 1)', 'Puntate 4-5 % (penalità 1)', 'Riuscite % (penalità 2)', 'Puntate 4-5 % (penalità 2)'], ris.sensibilita.calo.map(function (c, i) { var a = ris.sensibilita.attuale[i], b = ris.sensibilita.doppia[i]; return [it(c), it(a.riuscita), it(a.alte), it(b.riuscita), it(b.alte)]; }));
md.push('Tutte le combinazioni sono in [griglia.csv](griglia.csv).', '');
scrivi('RISULTATI.md', md.join('\n'));
console.log(md.join('\n'));
