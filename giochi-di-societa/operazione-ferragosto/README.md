# Operazione Ferragosto

Il classico gioco di conquista a dadi (RisiKo!) portato a Lavinio, frazione di Anzio. Regole, pesi e confini restano quelli dell'originale: cambiano la mappa, i nomi dei luoghi, i pezzi e il tono. Da 3 a 6 giocatori.

Nome di lavoro. Bozza v0.1.

- **Scheda di gioco**: [index.html](index.html), con obiettivo, tabellone, pezzi, carte, zone, obiettivi, turno ed esempi.
- **Tabellone**: 42 luoghi in 6 zone, 82 confini. Ogni zona prende il posto di un continente (stesso numero di luoghi, stesso rinforzo), ogni luogo il posto di un territorio (stessi confini).

| Zona | Luoghi | Rinforzo | Al posto di |
|---|---|---|---|
| Lo Smeraldo | 9 | +5 | Nord America |
| La Spiaggia | 4 | +2 | Sud America |
| I Villini | 7 | +5 | Europa |
| La Piazzetta | 6 | +3 | Africa |
| Lavinio centro | 12 | +7 | Asia |
| Verso Anzio | 4 | +2 | Oceania |

## Cambiare i nomi dei luoghi

I nomi stanno nella scheda, nell'elenco `LUOGHI` di `index.html`: si cambia il testo e, se il luogo è confermato, lo stato da `'p'` (proposta) a `'i'` (indicato). Non vanno toccati la lettera iniziale e l'ordine delle righe, che legano il nome alla sua forma sulla mappa. Non serve rifare la geometria.

## Cambiare la forma del tabellone

La mappa nasce da una griglia di caselle scritta a mano in `mappa/costruisci.py`. Lo script controlla che i confini della griglia coincidano uno per uno con quelli attesi, poi riscrive la geometria dentro la scheda.

```
cd giochi-di-societa/operazione-ferragosto/mappa
python3 costruisci.py --prova   # solo il controllo dei confini
python3 costruisci.py           # controllo e geometria nella scheda
```

Servono Python 3 con numpy, scipy e shapely.

## Simulazione

Non prevista: regole e pesi sono quelli dell'originale. Gli esempi della scheda (rinforzi e battaglie) sono calcolati dalle regole scritte nella pagina.
