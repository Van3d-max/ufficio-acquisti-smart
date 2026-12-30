# Ufficio Acquisti Smart

Programma web per l'ufficio acquisti: confronta le offerte dei fornitori e indica la più conveniente per costo, consegna, pagamento, affidabilità, qualità e tipo di cliente.

Sito online: https://ufficio-acquisti-55z.pages.dev

Simulazione pronta con 4 flight controller: https://ufficio-acquisti-55z.pages.dev/?demo=fc#riepilogo

## Funzioni

- Confronto offerte con costo reale: sconti, trasporto, dazi, cambio, ordine minimo, prezzi per quantità
- Riepilogo acquisti: tutti gli acquisti affiancati in una sola tabella con ogni voce di costo e i totali, più i prezzi per negozio, filtro per data ed export Excel
- Tipi di cliente con ricarico, sconto, priorità e requisiti propri
- Ordini in PDF, storico prezzi, testo della richiesta ai fornitori
- Import ed export Excel, anche di più file insieme
- Più aziende, con dati separati

## Avvio

Apri `index.html` nel browser, tenendo tutti i file nella stessa cartella. Non serve installare nulla. Serve internet per creare PDF ed Excel (ExcelJS e jsPDF vengono caricati da jsDelivr).

## Dati

I dati restano nel browser di chi usa la pagina: non c'è un server né un account. Per salvarli o spostarli: scheda Azienda, **Scarica copia** e **Ripristina copia**.

## File

| File | Contenuto |
|---|---|
| `index.html` | Pagina e grafica |
| `core.js` | Salvataggio, calcoli, tipi di cliente iniziali |
| `app1.js` | Dati di esempio, apertura e salvataggio aziende |
| `app2.js` | Schermata Confronto |
| `app3.js` | Ordini, Fornitori, Clienti, Storico, Azienda |
| `demo-fc.js` | Simulazione con 4 flight controller |
| `riepilogo.js` | Tabella Riepilogo acquisti ed export |
| `app4.js` | Finestre di modifica e testo per i fornitori |
| `app5.js` | Pulsanti ed export Excel |
| `app6.js` | Import Excel, PDF, avvio |

I file `.js` vanno caricati nell'ordine indicato in `index.html`.
