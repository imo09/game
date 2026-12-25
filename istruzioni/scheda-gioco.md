# Istruzioni per la scheda di gioco

Versione 0.9. Ricavate dalla creazione delle schede di Malocchio, Ci sta, Viaggi pazzi e Operazione Ferragosto; si aggiornano a ogni iterazione.

## Requisiti di ogni gioco

1. **Fine certa**: tempo limitato e pochi round, mai partite infinite. La fine deve dipendere dai componenti che si esauriscono o da un numero fisso di round.
2. **Niente ripetizione**: la situazione sul tavolo cambia a ogni round.
3. **Coinvolgente per tutti**: chi non è di turno ha comunque qualcosa da fare.

## Principi

1. **Una scheda per gioco**: un solo `index.html`, regolamento visivo leggibile a colpo d'occhio, aggiornato a ogni iterazione.
2. **Riquadri con codice**: ogni riquadro ha un codice in alto a destra (A1, C3, F2b), da citare per chiedere una modifica. I codici esistenti non si riassegnano.
3. **Telefono prima di tutto**: una colonna su schermo stretto, griglia da 720 px in su, nessuno scorrimento orizzontale della pagina.
4. **Testi brevi**: massimo 2-3 righe per riquadro.
5. **Ipotesi dichiarate**: ogni valore non verificato porta l'etichetta "ipotesi".

## Sezioni, in ordine

| Codice | Sezione | Contenuto |
|---|---|---|
| - | Testata | marchio grafico, nome, motto in una frase, versione della bozza, dati rapidi, indice |
| A | Obiettivo e dati | obiettivo di ogni fazione, giocatori, età, durata, genere, il gioco in tre mosse |
| C | Componenti | un riquadro per oggetto fisico: grafica, quantità, spiegazione in 1-2 righe |
| R | Riquadri specifici | sezioni proprie del tipo di gioco, per esempio i ruoli |
| P | Preparazione | passi numerati, uno per riquadro |
| F, V | Funzionamento | fasi del turno in ordine, mini-schemi per le azioni chiave, condizioni di fine partita |
| E, L | Esempi | una partita media e almeno due estreme, dall'inizio alla fine, più i casi limite; ogni partita è richiudibile, con titolo, esito e insegnamento sempre in vista |
| T, LOG | Da testare | dubbi aperti con rimando ai risultati della simulazione, registro delle modifiche |
| M | Simulazione Monte Carlo | sempre in fondo: equilibrio, finali, combinazioni, strategie, modifiche proposte, simulatore |

## Coinvolgimento

1. **Nessun ruolo vuoto**: ogni giocatore ha almeno una decisione propria, anche chi sta nella fazione numerosa.
2. **Poteri a testa, una riga ciascuno**: un effetto, una fase, un solo uso. Li riceve anche la fazione nascosta, così mostrarli non prova l'innocenza.
3. **Ogni potere si misura da solo**: chi non cambia l'esito, o danneggia la propria fazione, si ridisegna.

## Grafica

1. **Disegni originali**, fatti in SVG e definiti una volta sola come simboli, poi riusati identici in tutte le sezioni.
2. **Carattere del gioco**: colori e caratteri nascono dal tema, non da un modello fisso.
3. **Colori con significato fisso** in tutta la scheda. In Malocchio: verde salvo, rosso perdita. Nei grafici della sezione M le fazioni usano blu e rosso, distinguibili anche da chi confonde rosso e verde.
4. **Tema chiaro e scuro** entrambi leggibili.

## Coerenza

1. **Esempi calcolati**: gli esiti degli esempi sono prodotti dalle regole nel codice della pagina, non scritti a mano.
2. **Numeri collegati**: le percentuali nel testo della sezione M sono lette dal file dei risultati.
3. **Notazione italiana**: virgola decimale e due cifre dopo la virgola per le misure.
4. **Regole lette dal motore**: i numeri delle regole nei riquadri (caselle, carte, costi) arrivano dal motore, non sono scritti a mano.
5. **Esempi giocati dal motore**: nei giochi fatti di dadi e mosse meccaniche le partite di esempio sono giocate dal motore con un seme fisso, scelto dall'analisi con criteri dichiarati. La scheda avvisa se l'esito non corrisponde più.
6. **Ambientazioni**: se un gioco ha più ambientazioni con le stesse regole, la scheda resta una sola. Il testo usa segnaposto, ogni ambientazione ha il suo vocabolario, i suoi simboli e i suoi colori, e un selettore in alto li scambia. Regole, numeri e simulazione non si duplicano.

## Giochi ripresi da un originale

1. **Stessi pesi, altra veste**: se un gioco riprende regole e pesi di un gioco esistente e cambia solo ambientazione, la scheda dichiara in un riquadro che cosa resta identico e che cosa cambia, e accanto a ogni elemento nuovo scrive "al posto di" con il nome dell'originale.
2. **Requisiti in deroga**: se l'originale non rispetta un requisito (per esempio la fine certa), la deroga va scritta tra i punti da testare.
3. **Simulazione facoltativa**: se le regole non cambiano, la sezione M si può omettere su richiesta; la scheda lo dichiara tra i punti da testare.

## Tabelloni a mappa

1. **Rete prima del disegno**: i confini attesi sono un elenco di coppie. La mappa nasce da una griglia e uno script la confronta con l'elenco, confine per confine, prima di disegnare.
2. **Nomi separati dalle forme**: i nomi dei luoghi stanno in un elenco a parte nella scheda, così si cambiano senza rifare la geometria. I nomi non confermati portano l'etichetta "proposta".
3. **Telefono**: la mappa intera fa da colpo d'occhio, con un pulsante per ingrandirla; ogni zona ha il suo riquadro con il ritaglio ingrandito e i nomi leggibili.
4. **Il posto, non l'originale**: la mappa non deve ricordare la sagoma del gioco di partenza. Si disegna il luogo vero (costa, strade, ferrovia, isolati) e dentro ogni luogo quello che ci si trova davvero.
5. **Passaggi dichiarati**: ogni collegamento che non è un confine di terra porta un cartellino con i due numeri collegati, ripetuto ai due capi se sono lontani.
6. **Barriere vere**: ciò che separa due luoghi senza collegarli è un elemento del posto (strada grande, pineta, fosso, scarpata), mai uno spazio vuoto.
7. **Prima a parte**: quando si lavora solo sul tabellone lo si tiene in un file separato e lo si riporta nella scheda dopo l'approvazione.

## Iterazione

1. Si modifica la stessa scheda, si alza la versione in testata e si aggiunge una riga al registro.
2. Se cambia una regola, si aggiornano nell'ordine: riquadri F e V, esempi, motore di simulazione, risultati, sezione M.
3. Le modifiche suggerite dalla simulazione restano proposte finché non vengono approvate.
