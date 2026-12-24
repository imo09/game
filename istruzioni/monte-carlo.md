# Istruzioni per la simulazione Monte Carlo

Versione 0.2. Servono a capire che cosa succede in un gioco su molte partite e quali regole cambiare.

## Procedimento

1. **Fissare l'obiettivo**: per esempio "la fazione nascosta vince circa 40,00% delle volte".
2. **Scrivere il motore**: le regole della scheda diventano codice, un'opzione per ogni regola che si potrebbe cambiare.
3. **Separare regole e comportamenti**: le regole sono certe, il modo di giocare è un'ipotesi. I comportamenti stanno in profili con parametri espliciti (principiante, medio, esperto).
4. **Controllare il motore**: probabilità note confrontate con il calcolo esatto, casi estremi dal risultato prevedibile, stesso seme uguale stesso risultato.
5. **Simulare**: regole attuali, varianti una alla volta, strategie, griglia completa dei valori numerici.
6. **Leggere i risultati** e trasformarli in proposte numerate, ognuna con il suo effetto misurato.
7. **Tarare**: dopo le partite vere, correggere i profili finché la simulazione riproduce i risultati osservati.

## Domande a cui rispondere sempre

1. **Equilibrio**: quanto vince ogni fazione, per numero di giocatori ed esperienza?
2. **Finali**: quale condizione di fine partita domina? Ce n'è una che non capita mai?
3. **Strategia dominante**: esiste una mossa sempre migliore, che rende finta una scelta?
4. **Situazioni senza uscita**: un giocatore può trovarsi condannato senza poter fare nulla?
5. **Elementi inutili**: quali componenti o fasi non cambiano mai l'esito?
6. **Buchi nelle regole**: quali casi il motore ha dovuto decidere da solo?
7. **Durata**: quanti turni dura davvero una partita?

## Come leggere i numeri

1. **Margine**: riportare sempre numero di partite e margine statistico (95%).
2. **Limite principale**: il margine misura il caso, non gli errori sulle ipotesi di comportamento, che pesano di più.
3. **Confronti prima dei valori assoluti**: la differenza tra due varianti simulate con le stesse ipotesi è più affidabile della singola percentuale.

## Giochi tutti contro tutti

1. **Equilibrio senza fazioni**: si misura sui posti a tavola (ordine di turno), sulle rimonte (quanto vince chi è primo o ultimo a metà partita) e su quanto vince un giocatore diverso dagli altri.
2. **Stili fissi**: per cercare una strategia dominante si mette un solo giocatore con una regola fissa (sempre, mai) contro gli altri che valutano ogni turno, ruotandone il posto.
3. **Taratura dei profili**: prima dell'analisi si prova ogni parametro di comportamento su un solo giocatore. Se un valore diverso vince molto di più, il profilo normale non è un buon riferimento e va corretto.

## File di ogni gioco

| File | Contenuto |
|---|---|
| `montecarlo/motore.js` | regole, profili, simulazione; usato anche dalla scheda |
| `montecarlo/prova.js` | controlli del motore |
| `montecarlo/analisi.js` | analisi in blocco |
| `montecarlo/risultati.js` | dati letti dalla scheda |
| `montecarlo/griglia.csv` | tutte le combinazioni, separatore punto e virgola e virgola decimale |
| `montecarlo/RISULTATI.md` | rapporto leggibile |

## Sezione M della scheda

Riquadri: affidabilità, equilibrio, finali, combinazioni, strategie, modifiche proposte, simulatore interattivo con elenco delle prove.
