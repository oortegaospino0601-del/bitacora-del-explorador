/**
 * Bitácora CIM — recibe los registros de index.html en una Hoja de Google.
 *
 * 1. Crea una Hoja de cálculo de Google (ej. "BITACORA CIM").
 * 2. Extensiones > Apps Script, pega este código y guarda.
 * 3. Implementar > Nueva implementación > Tipo: Aplicación web
 *      Ejecutar como: Yo   |   Quién tiene acceso: Cualquier usuario
 * 4. Copia la URL (termina en /exec) y pégala en index.html:
 *      const CONFIG = { endpoint: "https://script.google.com/macros/s/.../exec" };
 */
const HOJA = 'BITACORA';
const COLUMNAS = ['MARCA TEMPORAL', 'FECHA', 'LÍNEA', 'EQUIPO', 'ACTIVIDAD', 'SUP', 'MEC', 'SOL', 'AUX',
  'CONTEO', 'HORARIO', 'SUPERVISOR', 'MECÁNICOS', 'SOLDADORES', 'AUXILIARES', 'ARGOS', 'observaciones'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const hoja = libro.getSheetByName(HOJA) || libro.insertSheet(HOJA);
    if (hoja.getLastRow() === 0) hoja.appendRow(COLUMNAS);
    const d = JSON.parse(e.postData.contents);
    d['MARCA TEMPORAL'] = new Date();
    hoja.appendRow(COLUMNAS.map(c => d[c] !== undefined ? d[c] : ''));
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
