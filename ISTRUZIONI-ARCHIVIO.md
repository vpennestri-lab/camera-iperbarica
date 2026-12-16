# Archivio casi · come collegarlo (una volta sola)

L'app non salva nulla da sola: il pulsante **Salva nell'archivio** invia la scheda a uno script Google
nel tuo account, che scrive una riga nel foglio **Registro casi** e crea il PDF nella cartella **PDF schede**.
I dati restano nel tuo Google Drive privato. Nome, data di nascita e dati clinici sono dati sanitari:
verifica con l'azienda/DPO che l'uso del Google personale sia ammesso.

## 1. Script nel foglio
1. Apri il foglio **Registro casi** (cartella *Archivio casi Camera Iperbarica* sul tuo Drive).
2. Menu **Estensioni > Apps Script**.
3. Cancella il contenuto di `Codice.gs` e incolla tutto il file [`archivio-apps-script/Code.gs`](archivio-apps-script/Code.gs). Salva (icona del dischetto).

## 2. Codice segreto
1. In alto, nel menu a tendina delle funzioni, scegli **impostaCodice** e premi **Esegui**.
2. Google chiede le autorizzazioni: *Rivedi autorizzazioni* > scegli il tuo account > *Avanzate* > *Vai a … (non sicuro)* > *Consenti*. (L'avviso compare perché lo script è tuo e non verificato da Google.)
3. Nel **Registro di esecuzione** compare `Codice segreto da inserire nella app: …`. Copialo.
   Viene creata anche la cartella **PDF schede** accanto al foglio.

## 3. Pubblicazione come app web
1. **Esegui il deployment > Nuovo deployment** > ingranaggio > **App web**.
2. *Esegui come*: **Me**. *Chi ha accesso*: **Chiunque** (serve perché l'app possa inviare i dati; senza il codice segreto lo script rifiuta tutto).
3. **Esegui il deployment** e copia l'**URL dell'app web** (finisce con `/exec`).

## 4. Su ogni dispositivo (iPhone, Mac…)
1. Apri l'app Camera iperbarica > scheda **Archivio casi**.
2. Incolla URL e codice segreto > **Salva collegamento**. Deve comparire *Collegamento riuscito* con il link al foglio.

## Note
- Un nuovo salvataggio dello stesso paziente e della stessa scheda aggiorna la riga e sostituisce il PDF; **Nuovo paziente** inizia un caso nuovo.
- Se modifichi lo script: *Esegui il deployment > Gestisci deployment > Modifica > Nuova versione* (l'URL resta lo stesso).
- Per cambiare il codice segreto riesegui `impostaCodice` e aggiornalo sui dispositivi.
- Se Safari cancella i dati del sito, basta reinserire URL e codice: i casi sono nel foglio, non sul telefono.
