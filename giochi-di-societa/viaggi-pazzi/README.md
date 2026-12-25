# Viaggi pazzi

Gioco di percorso per adulti, da 3 a 6 giocatori: si torna da Troia a Itaca su un sentiero di carte coperte. A ogni turno due dadi, uno muove la nave e l'altro muove Scilla. Si bestemmia per ritirare, ci si lega con una cima e la si taglia quando conviene. Chi muore risorge al porto alle sue spalle.

Nome di lavoro (prima "Taglia la corda"). Bozza v0.4.

La scheda ha tre ambientazioni, scelte con il selettore in alto: Odissea (navi, Scilla, Proci), Viaggio all'italiana (macchine, Corriera, giorni di ferie) e Terra ignota (canoe, Anaconda, barattoli di fagioli). Cambiano nomi, testi e disegni; regole, carte e segnalini restano identici, quindi il motore e la simulazione sono gli stessi per tutte. Nel motore i nomi interni sono quelli dell'Odissea. Ogni carta ha testo completo e battuta: l'effetto è scritto una volta sola e vale per tutti i set, la battuta cambia.

- **Scheda di gioco**: [index.html](index.html), con obiettivo, componenti, carte e colpi bassi, turno, esempi, prove e simulazione.
- **Risultati della simulazione**: [montecarlo/RISULTATI.md](montecarlo/RISULTATI.md).
- **Tutte le combinazioni**: [montecarlo/griglia.csv](montecarlo/griglia.csv), pronto per Excel in italiano.

## Rifare la simulazione

Serve Node.js, senza altri pacchetti.

```
cd giochi-di-societa/viaggi-pazzi/montecarlo
node prova.js      # controlli del motore
node analisi.js    # circa 5 minuti, riscrive risultati.js, griglia.csv e RISULTATI.md
```

`motore.js` contiene le regole (`REGOLE`) e i comportamenti ipotizzati (`PROFILI`, `STILI`, `IPOTESI`). La scheda legge lo stesso motore: i numeri delle regole nei riquadri, le tre partite di esempio e il simulatore del riquadro M12 usano le stesse regole dell'analisi in blocco.

Le partite di esempio sono scelte da `analisi.js` con criteri fissi e salvate come semi in `risultati.js`. Se si cambia una regola senza rifare l'analisi, la scheda segnala gli esempi da aggiornare.
