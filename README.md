# Ministero delle Scartoffie

![Copertina del gioco](negozio/immagini/copertina.png)

Un gestionale incrementale (idle) sulla burocrazia, disegnato a biro su moduli da ufficio.

**[Gioca nel browser](https://marcofratus.github.io/ministero-delle-scartoffie/)**

Timbri moduli, assumi i cittadini in coda, li promuovi, apri il Catasto e riformi tutto da capo. È un prototipo: i video con premio sono simulati e non ci sono pubblicità né acquisti veri. I progressi restano nel browser in cui giochi.

## Avvio in locale

Serve solo Node.js, senza dipendenze da installare.

```
node serve.js
```

Poi apri http://localhost:8765

## File

| File | Contenuto |
|---|---|
| `index.html`, `stile.css`, `gioco.js` | Interfaccia |
| `engine.js` | Regole e costi |
| `evento.js` | Click Day, l'evento a tempo |
| `testi.js` | Circolari, pratiche, notizie |
| `grafica.js` | Disegni generati dal codice |
| `simula.js`, `simula-evento.js`, `utenti.js`, `utenti100.js` | Simulazioni per il bilanciamento |
| `negozio/` | Immagini per il Play Store: `node negozio/genera.js` le ricrea (serve Edge o Chrome su Windows) |

I resoconti [20 utenti](resoconto-20-utenti.md) e [100 utenti](resoconto-100-utenti.md) descrivono giocatori simulati, non persone vere.
