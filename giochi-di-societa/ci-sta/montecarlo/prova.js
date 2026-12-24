// Controlli del motore: node prova.js
var M = require('./motore.js'), assert = require('assert'), R = M.REGOLE;

// Regole: premi e penalita'
assert.strictEqual(M.esito(R, 4, 4), 7);
assert.strictEqual(M.esito(R, 4, 1), -3);
assert.strictEqual(M.esito(R, 2, 0), -2);

// Valore medio di una puntata confrontato con il conto a mano: q = 0,80, 3 carte
// 0,512 * 4 - (0,384 * 1 + 0,096 * 2 + 0,008 * 3) = 1,448
assert(Math.abs(M.valore(0.8, 3, 0, 20, R, false) - 1.448) < 1e-9);

// Stesso seme, stesso risultato; percentuali che sommano a 100
assert.deepStrictEqual(M.simula({ partite: 3000, seme: 5 }), M.simula({ partite: 3000, seme: 5 }));
var somma = function (v) { return v.reduce(function (a, b) { return a + b; }, 0); };
Object.keys(M.PROFILI).forEach(function (p) {
  var x = M.simula({ partite: 5000, profilo: p });
  assert(Math.abs(somma(x.aste) - 100) < 1e-6 && Math.abs(somma(x.durata) - 100) < 1e-6);
  assert.strictEqual(x.durata[1] + x.durata[2], 0);   // 15 carte da togliere, al massimo 5 per round: mai meno di 3 round
});

// Casi estremi prevedibili
var certo = { tocco: 1 - 1e-12, calo: 0, estro: 0, errore: 0, fiducia: 0 };
var x = M.simula({ partite: 2000, comportamento: certo });
assert(x.riuscita > 99.99);                            // legami perfetti: nessuna asta fallita
assert(x.aste[5] > 60);                                // e si punta il massimo appena possibile
x = M.simula({ partite: 2000, regole: { massimo: 2 }, comportamento: certo });
assert.strictEqual(x.durata[8] + x.durata[9] + x.durata[10] + x.durata[11] + x.durata[12], 100); // solo coppie: 8 round, piu' gli spareggi
assert.strictEqual(M.simula({ partite: 2000, regole: { premi: { 2: 2, 3: 3, 4: 4, 5: 5 } } }).vuota, 0); // senza premi extra la riserva non cala
x = M.simula({ partite: 60000, seme: 3 });
assert(Math.abs(x.vittorie - 50) < 3);                 // squadre uguali: circa meta' ciascuna
console.log('Tutti i controlli superati');
