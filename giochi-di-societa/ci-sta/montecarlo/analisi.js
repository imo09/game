// Analisi in blocco: node analisi.js  (circa 2 minuti)
// Scrive risultati.js (letto dalla scheda), griglia.csv e RISULTATI.md
var fs = require('fs'), path = require('path'), M = require('./motore.js');
var PROFILI = ['principiante', 'medio', 'esperto'], GRANDE = 100000, MEDIO = 25000, PICCOLO = 8000, totale = 0;
var L2468 = { 2: 2, 3: 4, 4: 6, 5: 8 };
function d2(x) { return Math.round(x * 100) / 100; }
function it(x) { return x.toFixed(2).replace('.', ','); }
function scrivi(n, t) { fs.writeFileSync(path.join(__dirname, n), t); }
function fai(o) { totale += o.partite; var x = M.simula(o); return {
  vittorie: d2(x.vittorie), margine: d2(x.margine), primo: d2(x.primo), round: d2(x.round), minuti: d2(x.minuti), aste: x.aste.slice(2).map(d2), riuscite: x.riuscite.slice(2).map(d2),
  riuscita: d2(x.riuscita), alte: d2(x.aste[4] + x.aste[5]), rilanci: d2(x.rilanci), pari: d2(x.pari), vuota: d2(x.vuota), rimonte: d2(x.rimonte), scarto: d2(x.scarto), mai: d2(x.mai),
  conGirate: d2(x.conGirate), colpite: d2(x.colpite), girateOk: d2(x.girateOk), usata: d2(x.usata), durata: x.durata.map(d2) }; }
function perProfili(o, n) { var r = {}; PROFILI.forEach(function (p) { var q = { profilo: p, partite: n }; for (var k in o) q[k] = o[k]; r[p] = fai(q); }); return r; }

var ris = { base: perProfili({}, GRANDE), varianti: {}, stili: {}, sfide: {}, tavoli: {}, sensibilita: {} };
var VAR = {
  secondaParola: ['Seconda parola del Capitano, costa 1 punto', { secondaParola: true }],
  furto: ['Furto degli avversari, 1 punto', { furto: true }],
  insieme: ['Seconda parola e furto', { secondaParola: true, furto: true }],
  raddoppio: ['Raddoppio del Capitano', { raddoppio: true }],
  riserva15: ['Seconda parola e furto, mazzo da 40 carte', { secondaParola: true, furto: true, riserva: 15 }],
  premi2468: ['Premi 2 / 4 / 6 / 8', { premi: L2468 }],
  senzaGirate: ['Senza girate', { girate: 0 }],
  turno: ['Un Capitano a turno invece di asta per tutti', { tutti: false }],
  senzaRiposo: ['Asta per tutti, senza riposo del Capitano', { riposo: false }],
  penalita2: ['Penalità doppia', { penalita: 2 }]
};
Object.keys(VAR).forEach(function (k) { ris.varianti[k] = perProfili({ regole: VAR[k][1] }, MEDIO); ris.varianti[k].nome = VAR[k][0]; });
[4, 6, 8, 10].forEach(function (g) { ris.tavoli[g] = fai({ regole: { giocatori: g }, partite: MEDIO }); });
['prudente', 'attesa', 'spaccone'].forEach(function (s) { ris.stili[s] = perProfili({ stili: [s, 'normale'] }, MEDIO); });
[['esperto', 'principiante'], ['medio', 'principiante'], ['esperto', 'medio']].forEach(function (c) { ris.sfide[c.join('_')] = fai({ profili: c, partite: MEDIO }); });

// Quanto contano le ipotesi piu' incerte
ris.sensibilita = { calo: [0.35, 0.45, 0.55, 0.65, 0.80], attuale: [], insieme: [] };
ris.sensibilita.calo.forEach(function (c) {
  ris.sensibilita.attuale.push(fai({ comportamento: { calo: c }, partite: MEDIO }));
  ris.sensibilita.insieme.push(fai({ comportamento: { calo: c }, regole: { secondaParola: true, furto: true }, partite: MEDIO }));
});

// Griglia completa
var CARTE = [16, 20, 25], FINE = [3, 5, 7], FUN = { nessuna: {}, insieme: { secondaParola: true, furto: true } }, PREMI = { crescenti: M.REGOLE.premi, regolari: L2468 };
ris.griglia = { carte: CARTE, fine: FINE, valori: {} };
var csv = ['Esperienza;Premi;Funzioni in prova;Carte a terra;Fine a;Aste riuscite %;Puntate da 4-5 %;Round;Minuti;Rimonte %;Pareggi %;Riserva finita %'];
PROFILI.forEach(function (p) { Object.keys(PREMI).forEach(function (m) { Object.keys(FUN).forEach(function (f) {
  ris.griglia.valori[[p, m, f].join('_')] = FINE.map(function (fi) { return CARTE.map(function (c) {
    var g = { carte: c, riserva: 30 - c, fine: fi, premi: PREMI[m] }; for (var k in FUN[f]) g[k] = FUN[f][k];
    var x = fai({ profilo: p, partite: PICCOLO, regole: g });
    csv.push([p, m === 'crescenti' ? '2/4/7/11' : '2/4/6/8', f === 'nessuna' ? 'nessuna' : 'seconda parola e furto', c, fi].concat([x.riuscita, x.alte, x.round, x.minuti, x.rimonte, x.pari, x.vuota].map(it)).join(';'));
    return { riuscita: x.riuscita, minuti: x.minuti, round: x.round, alte: x.alte };
  }); });
}); }); });
ris.partite = totale;
scrivi('risultati.js', 'window.RISULTATI = ' + JSON.stringify(ris) + ';\n');
scrivi('griglia.csv', '\ufeff' + csv.join('\r\n') + '\r\n');

var B = ris.base, V = ris.varianti, md = [];
function tab(t, righe) { md.push('| ' + t.join(' | ') + ' |', '|' + t.map(function () { return '---'; }).join('|') + '|'); righe.forEach(function (r) { md.push('| ' + r.join(' | ') + ' |'); }); md.push(''); }
md.push('# Ci sta - risultati della simulazione', '', 'Regole della bozza v0.2, 6 giocatori salvo dove indicato. Partite simulate: ' + totale.toLocaleString('it-IT') + '. Margine sulle vittorie (95%): ±' + it(B.medio.margine) + ' punti per le regole attuali. Il margine non copre gli errori sulle ipotesi di comportamento, che pesano di più.', '', '## Regole attuali', '');
tab(['Esperienza', 'Aste riuscite %', 'Puntate 2 / 3 / 4 / 5 %', 'Riuscita 2 / 3 / 4 / 5 %', 'Aste con girate %', 'Girate a segno %', 'Round', 'Minuti', 'Rimonte %', 'Pareggi %', 'Riserva finita %'], PROFILI.map(function (p) { var x = B[p]; return [p, it(x.riuscita), x.aste.map(it).join(' / '), x.riuscite.map(it).join(' / '), it(x.conGirate), it(x.colpite), it(x.round), it(x.minuti), it(x.rimonte), it(x.pari), it(x.vuota)]; }));
md.push('## Varianti, giocatori medi', '');
tab(['Variante', 'Aste riuscite %', 'Puntate da 4-5 %', 'Round', 'Minuti', 'Rimonte %', 'Riserva finita %', 'Mai Capitani %'], [['Regole attuali', B.medio]].concat(Object.keys(V).map(function (k) { return [V[k].nome, V[k].medio]; })).map(function (r) { var x = r[1]; return [r[0], it(x.riuscita), it(x.alte), it(x.round), it(x.minuti), it(x.rimonte), it(x.vuota), it(x.mai)]; }));
md.push('## Numero di giocatori, livello medio', '');
tab(['Giocatori', 'Aste riuscite %', 'Puntate da 4-5 %', 'Minuti', 'Mai Capitani %'], Object.keys(ris.tavoli).map(function (g) { var x = ris.tavoli[g]; return [g, it(x.riuscita), it(x.alte), it(x.minuti), it(x.mai)]; }));
md.push('## Stili di gioco contro una squadra normale (vittorie %)', '');
tab(['Stile', 'Principianti', 'Medi', 'Esperti'], [['Prudente: punta 2 e non rilancia mai', 'prudente'], ['Attesa: apre normalmente, poi lascia sempre', 'attesa'], ['Spaccone: punta sempre almeno 4', 'spaccone']].map(function (s) { return [s[0]].concat(PROFILI.map(function (p) { return it(ris.stili[s[1]][p].vittorie); })); }));
md.push('## Squadre di livello diverso (vittorie % della prima)', '');
tab(['Sfida', 'Vittorie %'], Object.keys(ris.sfide).map(function (k) { return [k.replace('_', ' contro '), it(ris.sfide[k].vittorie)]; }));
md.push('## Ipotesi più incerta: difficoltà dei legami lunghi, giocatori medi', '', 'Il calo indica quanto peggiora il legame per ogni carta in più. Il valore usato è 0,55.', '');
tab(['Calo', 'Riuscite %, regole attuali', 'Riuscite %, seconda parola e furto'], ris.sensibilita.calo.map(function (c, i) { return [it(c), it(ris.sensibilita.attuale[i].riuscita), it(ris.sensibilita.insieme[i].riuscita)]; }));
md.push('Tutte le combinazioni sono in [griglia.csv](griglia.csv).', '');
scrivi('RISULTATI.md', md.join('\n'));
console.log(md.join('\n'));
