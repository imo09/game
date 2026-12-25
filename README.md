# game

Raccolta di giochi in fase di ideazione, organizzati per tipologia.

## Giochi

| Tipologia | Gioco | Versione | In breve |
|---|---|---|---|
| [Giochi di società](giochi-di-societa/) | [Malocchio](giochi-di-societa/malocchio/) | bozza v0.4 | Ruoli nascosti, Mestieri e sguardi, 4-8 giocatori |
| [Giochi di società](giochi-di-societa/) | [Ci sta](giochi-di-societa/ci-sta/) | bozza v0.2 | Asta e associazioni a squadre, 4-10 giocatori, 18+ |
| [Giochi di società](giochi-di-societa/) | [Viaggi pazzi](giochi-di-societa/viaggi-pazzi/) | bozza v0.4 | Percorso con dadi, minacce e tradimenti in 3 ambientazioni, 3-6 giocatori, 18+ |
| [Giochi di società](giochi-di-societa/) | [Operazione Ferragosto](giochi-di-societa/operazione-ferragosto/) | bozza v0.1 | Conquista a dadi sul tabellone di Lavinio, stesse regole dell'originale, 3-6 giocatori |

## Struttura

```
istruzioni/              regole comuni a tutti i giochi
  scheda-gioco.md        come si costruisce la scheda di un gioco
  monte-carlo.md         come si simula e si tara un gioco
giochi-di-societa/       una cartella per tipologia
  ci-sta/                una cartella per gioco
  malocchio/             una cartella per gioco
  operazione-ferragosto/ una cartella per gioco
  viaggi-pazzi/          una cartella per gioco
    index.html           scheda di gioco
    montecarlo/          motore, analisi e risultati
```

## Aggiungere un gioco

1. Scegliere la tipologia. Se manca, creare una nuova cartella con nome breve, minuscolo e con i trattini (per esempio `giochi-di-carte`).
2. Creare la cartella del gioco e la scheda `index.html` seguendo [istruzioni/scheda-gioco.md](istruzioni/scheda-gioco.md).
3. Simulare il gioco seguendo [istruzioni/monte-carlo.md](istruzioni/monte-carlo.md) e chiudere la scheda con la sezione M.
4. Aggiungere una riga alla tabella qui sopra e al README della tipologia.
