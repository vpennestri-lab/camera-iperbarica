/**
 * Archivio casi · Camera Iperbarica
 * Script da collegare al foglio Google "Registro casi" (Estensioni > Apps Script).
 * Riceve dalla app web le schede salvate: scrive una riga nel foglio e crea il PDF
 * nella sottocartella "PDF schede", accanto al foglio. Istruzioni: ISTRUZIONI-ARCHIVIO.md
 */

var INTESTAZIONI = ['ID caso', 'Salvato il', 'Cognome', 'Nome', 'Data di nascita', 'Età', 'Scheda',
  'Esito / indicazione', 'COHb %', 'Dati principali', 'Note', 'PDF scheda'];
var NOME_FOGLIO = 'Casi';
var NOME_CARTELLA_PDF = 'PDF schede';

/** Da eseguire una volta: crea il codice segreto e lo mostra nel registro di esecuzione. */
function impostaCodice() {
  var codice = Utilities.getUuid().replace(/-/g, '').slice(0, 20);
  PropertiesService.getScriptProperties().setProperty('CODICE', codice);
  foglio_();
  cartellaPdf_();
  Logger.log('Codice segreto da inserire nella app: ' + codice);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var dati = JSON.parse(e.postData.contents);
    var codice = PropertiesService.getScriptProperties().getProperty('CODICE');
    if (!codice || dati.codice !== codice) return risposta_({ ok: false, errore: 'Codice segreto non valido.' });

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (dati.azione === 'prova') {
      return risposta_({ ok: true, foglio: ss.getUrl(), cartella: cartellaPdf_().getUrl() });
    }
    if (dati.azione !== 'salva' || !dati.caso || !dati.caso.id) return risposta_({ ok: false, errore: 'Richiesta non valida.' });

    lock.waitLock(20000);
    var c = dati.caso, sh = foglio_();

    // PDF della scheda
    var nomePdf = String(dati.pdfNome || (c.id + '.pdf')).replace(/[\\/:*?"<>|]/g, '-');
    var pdf = Utilities.newBlob(String(dati.pdfHtml || ''), 'text/html', 'scheda.html').getAs('application/pdf').setName(nomePdf);
    var file = cartellaPdf_().createFile(pdf);

    var riga = [c.id, c.salvato, c.cognome, c.nome, c.nascita, c.eta, c.scheda, c.esito, c.cohb, c.riepilogo, c.note, file.getUrl()]
      .map(function (v) { return testo_(v); });

    // Stesso caso e stessa scheda: aggiorna la riga e sostituisce il PDF
    var aggiornato = false, n = sh.getLastRow();
    if (n > 1) {
      var chiavi = sh.getRange(2, 1, n - 1, 12).getDisplayValues();
      for (var i = 0; i < chiavi.length; i++) {
        if (chiavi[i][0] === c.id && chiavi[i][6] === c.scheda) {
          var vecchio = (chiavi[i][11].match(/\/d\/([\w-]+)/) || [])[1];
          if (vecchio) { try { DriveApp.getFileById(vecchio).setTrashed(true); } catch (err) {} }
          sh.getRange(i + 2, 1, 1, riga.length).setValues([riga]);
          aggiornato = true;
          break;
        }
      }
    }
    if (!aggiornato) sh.appendRow(riga);
    return risposta_({ ok: true, aggiornato: aggiornato, pdf: file.getUrl() });
  } catch (err) {
    return risposta_({ ok: false, errore: 'Errore dello script: ' + err.message });
  } finally {
    try { lock.releaseLock(); } catch (err) {}
  }
}

function doGet() {
  return ContentService.createTextOutput('Archivio casi Camera Iperbarica: attivo.');
}

function foglio_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(NOME_FOGLIO) || ss.getSheets()[0];
  if (sh.getLastRow() === 0) {
    sh.appendRow(INTESTAZIONI);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, INTESTAZIONI.length).setFontWeight('bold');
  }
  sh.getRange('A:L').setNumberFormat('@'); // tutto come testo: date e numeri restano come inseriti
  return sh;
}

function cartellaPdf_() {
  var id = PropertiesService.getScriptProperties().getProperty('CARTELLA_PDF');
  if (id) { try { return DriveApp.getFolderById(id); } catch (err) {} }
  var file = DriveApp.getFileById(SpreadsheetApp.getActiveSpreadsheet().getId());
  var padri = file.getParents(), padre = padri.hasNext() ? padri.next() : DriveApp.getRootFolder();
  var esistenti = padre.getFoldersByName(NOME_CARTELLA_PDF);
  var cartella = esistenti.hasNext() ? esistenti.next() : padre.createFolder(NOME_CARTELLA_PDF);
  PropertiesService.getScriptProperties().setProperty('CARTELLA_PDF', cartella.getId());
  return cartella;
}

// Evita che valori come "=..." vengano interpretati come formule
function testo_(v) {
  var s = v === undefined || v === null ? '' : String(v);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function risposta_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
