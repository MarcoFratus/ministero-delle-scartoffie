# Resoconto: 100 utenti simulati, migliorie e video con premio

**Attenzione:** non sono persone vere. Sono 100 profili automatici nuovi, diversi dai 20 precedenti, in sei gruppi: pausa breve 25, serale 20, esperto 15, impaziente 15, occasionale 15, sottofondo 10.

**Cosa è misurato:** tempi, risorse mancanti, ripetizioni e, per ogni video, i secondi risparmiati fino alla missione successiva (stessa partita con e senza premio).

**Cosa è un'ipotesi:** la pazienza e la disponibilità ai video. Estratti a caso: 29 non li guardano mai, gli altri solo se il risparmio supera una soglia personale di 35-180 secondi, con un massimo di 2 o 5 video per sessione.

## Migliorie

| Segnale misurato (versione precedente) | Utenti | Miglioria aggiunta |
|---|---|---|
| Rivedono pratiche già lette (mediana 32, titoli 6) | 96 | 16 pratiche diverse |
| Rivedono circolari già lette (mediana 21, testi 5) | 92 | 20 circolari diverse |
| Freno principale sempre il personale, mai i moduli | 88 | Prezzo in moduli crescente a ogni assunzione |
| Oltre 8 acquisti al minuto (mediana 30) | 79 | Delega: un livello assume da solo, più lentamente |
| Non hanno tutte le carte, senza poter scegliere | 46 | A ogni promozione si sceglie una nomina su tre |
| Finiscono il gioco | 43 | Mandati da ministro senza fine |

## Difficoltà (senza video)

| Misura | Prima | Dopo |
|---|---|---|
| Minuti per completare i 10 gradi (mediana di chi finisce) | 52 | 55 |
| Completano i 10 gradi | 43 | 58 |
| Lasciano prima di 15 minuti | 8 | 6 |
| Lasciano in totale | 14 | 26 |
| Freno principale: moduli / coda / personale | 0 / 12 / 88 | 14 / 11 / 75 |

Più utenti completano i gradi grazie alla delega, che aiuta chi compra a mano. Gli abbandoni in più arrivano dopo il minuto 15, sui traguardi finali più alti.

## Dove guarderebbero un video (versione nuova)

| Premio | Lo troverebbero utile | Visti in totale |
|---|---|---|
| Ufficio a doppia velocità per 5 minuti | 57 | 129 |
| Salta 10 minuti di attesa | 51 | 71 |
| Fai arrivare 10 minuti di coda | 11 | 13 |
| Moduli ×3 per 4 minuti | 11 | 12 |
| Consegna subito l'allegato | 8 | 8 |
| Raddoppia i guadagni offline | 7 | 7 |
| Un decreto in più alla riforma | 4 | 4 |
| Nomina extra dopo la promozione | 1 | 1 |

Totale 245 video da 66 utenti (178 da 52 nella versione precedente), circa 0,5 per sessione. L'89% cade dal grado 7 in poi. Il valore di nomine e decreti è sottostimato: danno vantaggi permanenti, qui si misura solo la missione successiva.

Per rifare la prova: `DEL=1 node utenti100.js` (senza video: `DEL=1 node utenti100.js ./engine.js noads`)

## Aggiornamento: i due premi nel gioco (video simulato)

Stessi 100 profili, con i premi reali: doppia velocità dal grado 3 (di nuovo disponibile dopo 8 minuti di gioco), salto di 10 minuti dal grado 5 (dopo 15 minuti di gioco).

| Misura | Senza video | Con i due video |
|---|---|---|
| Completano i 10 gradi | 58 | 58 |
| Minuti per completarli (mediana di chi finisce) | 55 | 48 |
| Lasciano in totale | 26 | 30 |

Video visti: 189 da 65 utenti (106 doppia velocità, 83 salto), circa 0,4 per sessione.

Per rifare la prova: `DEL=1 REAL=1 node utenti100.js`

## Aggiornamento: secondo ufficio, il Catasto

Stessi 100 profili, con sessioni sufficienti ad arrivare in fondo e senza video. Prima il gioco aveva 10 gradi, ora 14.

| Misura | Prima | Con il Catasto |
|---|---|---|
| Minuti attivi di chi finisce (mediana) | 59 (10 gradi) | 93 (14 gradi) |
| Minuti per completare i primi 10 gradi | 59 | 40 |
| Lasciano in totale | 28 | 20 |
| Lasciano prima di 15 minuti | 6 | 10 |
| Esperti che lasciano | 6 su 15 | 0 su 15 |
| Freno principale: moduli / coda / personale | 14 / 13 / 73 | 8 / 31 / 61 |

Con i due video simulati la mediana di chi finisce scende da 93 a 83 minuti.

Per rifare la prova: `LONG=3 DEL=1 REAL=1 node utenti100.js ./engine.js noads`
