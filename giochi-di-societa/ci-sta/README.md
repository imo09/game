# Ci sta

Gioco a squadre di asta e associazioni, per adulti: tutti rilanciano su quante carte sanno legare con una sola parola, poi chi vince l'asta deve farle riconoscere ai compagni mentre gli avversari disturbano.

- **Scheda di gioco**: [index.html](index.html), con obiettivo, componenti, premi e ruoli, round, esempi, prove e simulazione.
- **Risultati della simulazione**: [montecarlo/RISULTATI.md](montecarlo/RISULTATI.md).
- **Tutte le combinazioni**: [montecarlo/griglia.csv](montecarlo/griglia.csv), pronto per Excel in italiano.

## Rifare la simulazione

Serve Node.js, senza altri pacchetti.

```
cd giochi-di-societa/ci-sta/montecarlo
node prova.js      # controlli del motore
node analisi.js    # circa 2 minuti, riscrive risultati.js, griglia.csv e RISULTATI.md
```

`motore.js` contiene le regole (`REGOLE`) e i comportamenti ipotizzati (`PROFILI`, `IPOTESI`). La scheda legge lo stesso motore, quindi il simulatore del riquadro M8 e l'analisi in blocco usano le stesse regole.
