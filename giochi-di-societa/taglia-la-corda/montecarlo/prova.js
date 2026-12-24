// Controlli del motore: node prova.js
var M = require('./motore.js'), assert = require('assert'), R = M.REGOLE;
var somma = function (v) { return v.reduce(function (a, b) { return a + b; }, 0); };
var SOLO = { scilla: false, bestemmia: false, vendetta: false, speronamento: false, alleanza: 'nessuna' };
function con(a, b) { return M.completa(a, b); }

// Tabellone: porti a distanza regolare, carte sul percorso piu' riserva uguale al mazzo
assert.deepStrictEqual(M.porti(R), [8, 16, 24]);
assert.deepStrictEqual(M.porti(con(R, { caselle: 36 })), [9, 18, 27]);
var G = M.nuova(R, [{}, {}, {}, {}], M.generatore(1)), sulPercorso = G.carta.filter(function (t) { return t >= 0; }).length;
assert.strictEqual(sulPercorso, 28);
assert.strictEqual(sulPercorso + G.riserva.length, somma(Object.keys(R.mazzo).map(function (k) { return R.mazzo[k]; })));
assert.strictEqual(G.dietro[7], 0); assert.strictEqual(G.dietro[8], 8); assert.strictEqual(G.dietro[23], 16); assert.strictEqual(G.dietro[31], 24);

// Scilla pattuglia da 1 a 31 e rimbalza ai capi
assert.deepStrictEqual(M.scillaVa(31, -1, 3, 32), [28, -1]);
assert.deepStrictEqual(M.scillaVa(2, -1, 3, 32), [3, 1]);
assert.deepStrictEqual(M.scillaVa(30, 1, 4, 32), [28, -1]);

// Stesso seme, stesso risultato; le vittorie dei posti sommano a 100
assert.deepStrictEqual(M.simula({ partite: 2000, seme: 5 }), M.simula({ partite: 2000, seme: 5 }));
assert.deepStrictEqual(M.racconta({ seme: 9 }).eventi, M.racconta({ seme: 9 }).eventi);
Object.keys(M.PROFILI).forEach(function (p) {
  [3, 4, 6].forEach(function (n) {
    var x = M.simula({ partite: 2000, profilo: p, regole: { giocatori: n } });
    assert(Math.abs(somma(x.posti) - 100) < 1e-6 && Math.abs(somma(x.durata) - 100) < 1e-6 && Math.abs(x.arrivo + x.volata - 100) < 1e-6);
  });
});

// Probabilita' note. Un doppio esce 1 volta su 6: senza ritiri lo si vede nei tiri, con la bestemmia nei fulmini
var x = M.simula({ partite: 30000, stile: 'velocista' });
assert(Math.abs(x.doppi - 100 / 6) < 0.5);
x = M.simula({ partite: 30000 });
assert(Math.abs(x.fulmini - 100 / 6) < 1);

// Casi estremi prevedibili
// Solo mare calmo, nessuna interazione, sempre il dado piu' alto: servono almeno 6 giri per 32 caselle e si arriva sempre
x = M.simula({ partite: 3000, stile: 'velocista', regole: con(SOLO, { mazzo: { calmo: 40 }, proci: 30 }) });
assert.strictEqual(x.arrivo, 100); assert.strictEqual(somma(x.durata.slice(0, 6)), 0); assert.strictEqual(x.morti, 0);
// Il dado piu' alto tra due vale in media 161/36 (4,47): una nave sola impiega poco piu' di 7 giri, la piu' veloce di 4 meno
assert(x.giri > 6.2 && x.giri < 7.2);
// Proci che finiscono subito: un giro, poi la volata
x = M.simula({ partite: 2000, regole: { proci: 1 } });
assert.strictEqual(x.volata, 100); assert.strictEqual(x.durata[2], 100);
// Solo ciclopi: si muore a ogni carta coperta; senza ciclopi, Scilla e bestemmie non muore nessuno
x = M.simula({ partite: 2000, regole: con(SOLO, { mazzo: { ciclope: 40 } }) });
assert(x.perCiclope > 3);
x = M.simula({ partite: 2000, regole: con(SOLO, { mazzo: { calmo: 20, vento: 20 } }) });
assert.strictEqual(x.morti, 0);
// Regole spente: i contatori restano a zero
assert.strictEqual(M.simula({ partite: 2000, regole: { vendetta: false } }).vendetteUsate, 0);
assert.strictEqual(M.simula({ partite: 2000, regole: { alleanza: 'nessuna' } }).cordate, 0);
assert.strictEqual(M.simula({ partite: 2000, regole: { speronamento: false } }).speronamenti, 0);
assert.strictEqual(M.simula({ partite: 2000, regole: { bestemmia: false } }).bestemmie, 0);
assert.strictEqual(M.simula({ partite: 2000, regole: { scilla: false } }).perScilla, 0);
assert.strictEqual(M.simula({ partite: 2000 }).respinte, 0);
// Giocatori uguali: nessun posto a tavola lontano dalla quota equa (25%)
x = M.simula({ partite: 40000, seme: 3 });
x.posti.forEach(function (q) { assert(Math.abs(q - 25) < 2.5); });
// Chi sceglie a caso perde quasi sempre contro chi ragiona
assert(M.simula({ partite: 8000, speciale: { stile: 'caso' } }).speciale < 12);
console.log('Tutti i controlli superati');
