# Malocchio

Gioco di ruoli nascosti basato sugli sguardi: ogni Notte devi incrociare lo sguardo del tuo compare, ma uno al tavolo è lo Jettatore e vuole lasciare qualcuno senza fortuna. Ogni giocatore ha anche un Mestiere segreto, da usare una sola volta.

- **Scheda di gioco**: [index.html](index.html), con obiettivo, componenti, ruoli, funzionamento, esempi, prove e simulazione.
- **Risultati della simulazione**: [montecarlo/RISULTATI.md](montecarlo/RISULTATI.md).
- **Tutte le combinazioni**: [montecarlo/griglia.csv](montecarlo/griglia.csv), pronto per Excel in italiano.

## Rifare la simulazione

Serve Node.js, senza altri pacchetti.

```
cd giochi-di-societa/malocchio/montecarlo
node prova.js      # controlli del motore
node analisi.js    # circa 5 minuti, riscrive risultati.js, griglia.csv e RISULTATI.md
```

`motore.js` contiene le regole (`REGOLE`) e i comportamenti ipotizzati (`PROFILI`). La scheda legge lo stesso motore, quindi il simulatore del riquadro M7 e l'analisi in blocco usano le stesse regole.
