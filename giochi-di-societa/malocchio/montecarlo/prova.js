// Controlli del motore: node prova.js
var M = require('./motore.js'), assert = require('assert');
var r = M.generatore(7), n, i, k;

// F1: ognuno ha un compare diverso da se' e le carte restano una per Casa
for (n = 4; n <= 8; n++) {
  var scambi = 0, giri = 40000;
  for (k = 0; k < giri; k++) {
    var c = [], s = [];
    if (M.sorte(n, r, c, s) > 0) scambi++;
    assert.strictEqual(new Set(c).size, n);
    for (i = 0; i < n; i++) assert.notStrictEqual(c[i], i);
    if (k < 2000) { M.sorte(n, r, c, s, true); for (i = 0; i < n; i++) assert.notStrictEqual(c[i], i); }
  }
  // probabilita' esatta che almeno uno peschi la propria Casa: 1 - somma (-1)^k / k!
  var esatta = 1, f = 1, p = 0;
  for (k = 0; k <= n; k++) { if (k) f *= k; p += (k % 2 ? -1 : 1) / f; }
  esatta -= p;
  assert(Math.abs(scambi / giri - esatta) < 0.01, 'scambi con ' + n);
}

// Stesso seme, stesso risultato; esiti che sommano a 100
var a = M.simula({ partite: 3000, seme: 5 }), b = M.simula({ partite: 3000, seme: 5 });
assert.deepStrictEqual(a, b);
Object.keys(M.PROFILI).forEach(function (pr) {
  for (var g = 4; g <= 8; g++) {
    var x = M.simula({ partite: 2000, profilo: pr, regole: { giocatori: g } }), t = 0;
    M.ESITI.forEach(function (e) { t += x.esiti[e]; });
    assert(Math.abs(t - 100) < 1e-6);
    assert(Math.abs(x.jettatore - x.esiti.alba - x.esiti.occhiolino - x.esiti.errore) < 1e-6);
    assert(x.notti >= 1 && x.notti <= 5);
    assert(x.usati >= 0 && x.usati <= g); // un uso a testa
    x = M.simula({ partite: 2000, profilo: pr, regole: { giocatori: g, mestieri: false } });
    assert(x.usati === 0 && (x.spacciati === 0 || x.condannati === 100)); // T3: senza Mestieri la condanna e' certa
  }
});

// Casi estremi prevedibili
assert.strictEqual(M.simula({ partite: 2000, regole: { cornetti: 6 }, senzaVoto: true }).esiti.alba, 0); // 6 cornetti, 5 Notti
assert.strictEqual(M.simula({ partite: 2000, regole: { malocchio: false } }).esiti.occhiolino, 0);
assert.strictEqual(M.simula({ partite: 2000, senzaVoto: true }).processi, 0);
assert.strictEqual(M.simula({ partite: 2000, regole: { rimescola: true } }).scambi, 0);
M.MESTIERI.forEach(function (m) { ['paese', 'jett'].forEach(function (a) {
  assert(M.simula({ partite: 2000, regole: { mestieri: false, soloMestiere: m, soloA: a } }).usati <= 1);
}); });
console.log('Tutti i controlli superati');
