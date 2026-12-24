# Malocchio - risultati Monte Carlo

File generato da `analisi.js`. Partite simulate: 14.500.000. Obiettivo: Jettatore vincente circa 40,00% delle volte.

Le regole sono quelle della scheda; i comportamenti dei giocatori sono ipotesi (vedi `PROFILI` in `motore.js`). I confronti tra varianti sono più affidabili dei valori assoluti.

## Regole attuali: vittorie dello Jettatore (%)

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 58,04 | 63,96 | 69,00 | 71,14 | 77,57 |
| medio | 38,34 | 39,49 | 34,73 | 33,93 | 37,86 |
| esperto | 24,78 | 34,11 | 25,61 | 26,83 | 27,22 |

## Regole attuali: come finiscono le partite, giocatori medi (%)

| Giocatori | Processo giusto | Notti superate | Autogol | Alba | Occhiolino | Processo sbagliato | Notti medie | Cadute simultanee | Mestieri usati |
|---|---|---|---|---|---|---|---|---|---|
| 4 | 57,87 | 3,25 | 0,54 | 1,30 | 36,02 | 1,02 | 2,52 | 0,19 | 1,23 |
| 5 | 58,20 | 1,34 | 0,98 | 1,81 | 35,76 | 1,92 | 2,39 | 0,31 | 1,45 |
| 6 | 54,98 | 8,02 | 2,27 | 3,20 | 30,07 | 1,46 | 3,01 | 0,77 | 2,60 |
| 7 | 57,21 | 6,24 | 2,62 | 3,49 | 28,22 | 2,22 | 2,97 | 0,97 | 3,07 |
| 8 | 49,38 | 8,67 | 4,09 | 5,01 | 30,92 | 1,93 | 3,24 | 1,54 | 3,92 |

## Varianti: vittorie dello Jettatore (%)

### Senza Mestieri (regole v0.3)

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 66,34 | 71,26 | 83,23 | 85,10 | 89,66 |
| medio | 42,09 | 44,57 | 55,39 | 56,68 | 62,62 |
| esperto | 25,43 | 36,57 | 48,42 | 53,36 | 59,26 |

### Tutti gli 8 Mestieri anche con 4-5 giocatori

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 52,54 | 57,24 | 68,93 | 70,93 | 77,54 |
| medio | 29,21 | 30,54 | 34,38 | 34,23 | 37,92 |
| esperto | 18,61 | 23,27 | 25,60 | 26,76 | 27,36 |

### Ultimo sguardo: con 1 cornetto salva qualsiasi incrocio

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 58,01 | 63,40 | 66,57 | 68,40 | 74,33 |
| medio | 38,26 | 39,30 | 35,17 | 34,10 | 37,18 |
| esperto | 25,43 | 34,54 | 25,82 | 27,55 | 27,75 |

### 5 rintocchi

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 48,32 | 53,04 | 50,46 | 50,47 | 54,07 |
| medio | 22,98 | 21,98 | 13,31 | 11,30 | 10,65 |
| esperto | 10,44 | 12,55 | 6,26 | 5,39 | 5,24 |

### 4 cornetti

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 25,54 | 34,81 | 32,46 | 34,54 | 35,10 |
| medio | 9,22 | 10,39 | 7,52 | 6,99 | 6,46 |
| esperto | 3,15 | 5,78 | 3,24 | 3,00 | 2,45 |

### 4 Notti

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 54,73 | 61,84 | 56,45 | 60,28 | 61,72 |
| medio | 34,21 | 36,25 | 27,01 | 25,92 | 26,83 |
| esperto | 19,76 | 24,73 | 14,67 | 13,84 | 12,96 |

### 6 Notti

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 59,19 | 64,64 | 73,12 | 73,45 | 80,72 |
| medio | 39,63 | 39,99 | 39,47 | 37,19 | 42,13 |
| esperto | 30,15 | 39,97 | 35,48 | 38,43 | 41,88 |

### Rimescolare invece di scambiare

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 60,14 | 68,67 | 75,22 | 76,04 | 81,25 |
| medio | 45,39 | 49,94 | 47,84 | 44,84 | 48,39 |
| esperto | 32,01 | 43,93 | 35,61 | 35,35 | 36,27 |

### Processo con metà dei voti

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 58,20 | 65,11 | 63,14 | 71,35 | 72,62 |
| medio | 36,19 | 40,01 | 30,24 | 34,45 | 34,33 |
| esperto | 23,32 | 34,13 | 25,22 | 26,76 | 26,87 |

### Senza occhiolino

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 36,24 | 47,40 | 55,14 | 59,21 | 66,99 |
| medio | 17,45 | 19,29 | 19,65 | 19,63 | 21,78 |
| esperto | 5,13 | 7,03 | 5,05 | 5,22 | 4,30 |

## Un solo Mestiere in gioco: vittorie dello Jettatore (%), giocatori medi

| Mestiere | In mano a | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|---|
| nessuno | - | 42,09 | 44,57 | 55,39 | 56,68 | 62,62 |
| comare | Paesano | 39,75 | 41,37 | 53,10 | 53,49 | 61,14 |
| comare | Jettatore | 42,83 | 44,26 | 54,76 | 55,58 | 63,25 |
| fabbro | Paesano | 28,51 | 32,07 | 45,14 | 46,42 | 56,48 |
| fabbro | Jettatore | 42,48 | 44,62 | 56,38 | 59,13 | 67,19 |
| lampionaio | Paesano | 42,68 | 43,72 | 54,77 | 57,66 | 63,74 |
| lampionaio | Jettatore | 47,04 | 45,77 | 55,91 | 56,14 | 61,18 |
| sagrestano | Paesano | 41,71 | 41,94 | 53,32 | 52,99 | 61,12 |
| sagrestano | Jettatore | 42,30 | 42,96 | 53,86 | 53,33 | 60,79 |
| sensale | Paesano | 41,48 | 42,57 | 52,12 | 52,98 | 58,67 |
| sensale | Jettatore | 42,83 | 44,26 | 54,76 | 55,58 | 63,25 |
| fattucchiera | Paesano | 30,96 | 34,13 | 42,94 | 45,85 | 54,26 |
| fattucchiera | Jettatore | 41,53 | 41,14 | 54,66 | 54,88 | 62,23 |
| maresciallo | Paesano | 36,80 | 41,21 | 51,22 | 53,67 | 60,66 |
| maresciallo | Jettatore | 47,80 | 49,86 | 57,46 | 57,41 | 64,72 |
| sindaco | Paesano | 36,65 | 40,02 | 48,90 | 50,46 | 57,91 |
| sindaco | Jettatore | 42,56 | 45,31 | 56,40 | 57,04 | 64,88 |

## Strategie: vittorie dello Jettatore (%)

### Paesani: probabilità di servire chi li cerca invece di inseguire = 0,00

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 74,71 | 83,65 | 88,25 | 88,70 | 92,83 |
| medio | 78,83 | 88,91 | 93,05 | 94,13 | 96,78 |
| esperto | 90,49 | 96,90 | 98,17 | 97,71 | 99,41 |

### Paesani: probabilità di servire chi li cerca invece di inseguire = 0,25

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 61,71 | 68,47 | 74,36 | 76,72 | 82,03 |
| medio | 55,46 | 60,89 | 62,90 | 62,36 | 68,29 |
| esperto | 52,12 | 68,14 | 60,35 | 63,17 | 65,44 |

### Paesani: probabilità di servire chi li cerca invece di inseguire = 0,50

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 54,20 | 59,37 | 61,63 | 63,19 | 69,91 |
| medio | 37,79 | 39,53 | 34,38 | 34,23 | 37,92 |
| esperto | 24,97 | 33,95 | 25,60 | 26,76 | 27,36 |

### Paesani: probabilità di servire chi li cerca invece di inseguire = 0,75

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 47,78 | 53,24 | 51,34 | 54,15 | 59,57 |
| medio | 29,52 | 30,21 | 24,00 | 23,62 | 26,01 |
| esperto | 16,01 | 22,54 | 16,68 | 17,32 | 17,65 |

### Paesani: probabilità di servire chi li cerca invece di inseguire = 1,00

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 44,12 | 48,34 | 46,25 | 47,98 | 52,48 |
| medio | 26,63 | 27,75 | 20,54 | 20,27 | 22,41 |
| esperto | 12,24 | 18,09 | 13,11 | 15,08 | 16,93 |

### Jettatore: probabilità di evitare chi lo cerca = 0,00

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 53,85 | 64,28 | 68,65 | 72,65 | 78,86 |
| medio | 38,30 | 49,86 | 40,41 | 43,81 | 45,03 |
| esperto | 22,16 | 31,36 | 21,72 | 21,52 | 21,79 |

### Jettatore: probabilità di evitare chi lo cerca = 0,25

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 55,91 | 64,72 | 70,19 | 72,70 | 78,35 |
| medio | 42,10 | 51,15 | 43,65 | 46,72 | 48,01 |
| esperto | 24,97 | 33,95 | 25,60 | 26,76 | 27,36 |

### Jettatore: probabilità di evitare chi lo cerca = 0,50

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 57,76 | 64,07 | 69,19 | 72,37 | 78,18 |
| medio | 40,62 | 46,78 | 42,45 | 43,06 | 46,81 |
| esperto | 23,74 | 29,94 | 23,56 | 23,81 | 25,46 |

### Jettatore: probabilità di evitare chi lo cerca = 0,75

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 58,82 | 63,42 | 68,11 | 69,61 | 76,44 |
| medio | 38,31 | 40,88 | 36,74 | 35,93 | 39,76 |
| esperto | 21,97 | 25,31 | 19,47 | 18,52 | 18,73 |

### Jettatore: probabilità di evitare chi lo cerca = 1,00

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 58,65 | 63,14 | 66,59 | 67,00 | 73,63 |
| medio | 35,68 | 33,75 | 29,01 | 27,10 | 29,89 |
| esperto | 20,77 | 22,03 | 14,88 | 13,79 | 12,45 |

### Occhiolino usato appena possibile

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 7,63 | 11,31 | 8,32 | 9,57 | 9,25 |
| medio | 2,75 | 4,35 | 2,81 | 2,84 | 2,74 |
| esperto | 0,56 | 0,84 | 0,43 | 0,37 | 0,25 |

### Paese che non vota mai

| Esperienza | 4 giocatori | 5 giocatori | 6 giocatori | 7 giocatori | 8 giocatori |
|---|---|---|---|---|---|
| principiante | 69,65 | 82,18 | 75,62 | 80,51 | 84,33 |
| medio | 66,20 | 72,26 | 56,51 | 56,95 | 58,18 |
| esperto | 32,63 | 41,62 | 26,71 | 27,13 | 26,01 |

## Griglia completa

960 combinazioni di giocatori, cornetti, rintocchi, Notti ed esperienza in `griglia.csv`.
