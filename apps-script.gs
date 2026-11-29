/**
 * Bitácora CIM — base de datos central en una Hoja de Google.
 * Guarda los registros que llegan desde index.html y se los devuelve
 * a la página para que todos vean la misma información.
 *
 * INSTALACIÓN (una sola vez, 5 minutos):
 * 1. Crea una Hoja de cálculo de Google, por ejemplo "BITACORA CIM".
 * 2. Menú Extensiones > Apps Script. Borra lo que haya, pega TODO este código.
 * 3. Cambia la CLAVE_ADMIN de abajo (se pide para eliminar registros). Guarda (Ctrl+S).
 * 4. Botón "Implementar" > "Nueva implementación" > engranaje > "Aplicación web".
 *      Ejecutar como: Yo
 *      Quién tiene acceso: Cualquier usuario
 *    Pulsa "Implementar" y autoriza los permisos con tu cuenta.
 * 5. Copia la "URL de la aplicación web" (termina en /exec) y pégala en index.html:
 *      const CONFIG = { endpoint: "https://script.google.com/macros/s/XXXX/exec" };
 *
 * Si más adelante cambias este código: Implementar > Gestionar implementaciones >
 * editar (lápiz) > Versión: "Nueva versión" > Implementar. La URL no cambia.
 */
const CLAVE_ADMIN = 'CAMBIA-ESTA-CLAVE';
const HOJA = 'BITACORA';
const COLUMNAS = ['ID', 'MARCA TEMPORAL', 'FECHA', 'LÍNEA', 'EQUIPO', 'ACTIVIDAD', 'SUP', 'MEC', 'SOL', 'AUX',
  'CONTEO', 'HORARIO', 'SUPERVISOR', 'MECÁNICOS', 'SOLDADORES', 'AUXILIARES', 'ARGOS', 'observaciones'];
const SEP = ' - ';

function hoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(HOJA);
  if (!h) {
    h = libro.insertSheet(HOJA);
    h.appendRow(COLUMNAS);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, COLUMNAS.length).setFontWeight('bold').setBackground('#20318D').setFontColor('#FFFFFF');
    h.getRange('C:C').setNumberFormat('dd/mm/yyyy');
    h.getRange('L:L').setNumberFormat('@');
  }
  return h;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function fecha_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const m = String(v).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);           // dd/mm/yyyy escrito a mano
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : String(v);
}

function lista_(v) {
  return String(v || '').split(SEP).map(s => s.trim()).filter(String);
}

/** GET  ?accion=listar  → todos los registros */
function doGet() {
  const h = hoja_();
  const filas = h.getDataRange().getValues();
  const cab = filas.shift();
  const i = Object.fromEntries(cab.map((c, n) => [c, n]));
  const registros = filas.filter(f => f[i['ID']] !== '').map(f => ({
    id: String(f[i['ID']]),
    creado: f[i['MARCA TEMPORAL']] instanceof Date ? f[i['MARCA TEMPORAL']].toISOString() : String(f[i['MARCA TEMPORAL']]),
    fecha: fecha_(f[i['FECHA']]),
    linea: String(f[i['LÍNEA']]),
    area: String(f[i['EQUIPO']]),
    actividad: String(f[i['ACTIVIDAD']]),
    horario: String(f[i['HORARIO']]),
    personal: {
      sup: lista_(f[i['SUPERVISOR']]),
      mec: lista_(f[i['MECÁNICOS']]),
      sol: lista_(f[i['SOLDADORES']]),
      aux: lista_(f[i['AUXILIARES']]),
    },
    interventor: String(f[i['ARGOS']]),
    obs: String(f[i['observaciones']]),
  }));
  return json_({ ok: true, registros });
}

/** POST {accion:"agregar", registro:{...}}  |  {accion:"eliminar", id, clave} */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const d = JSON.parse(e.postData.contents);
    const h = hoja_();
    const ids = h.getRange(1, 1, Math.max(h.getLastRow(), 1), 1).getValues().map(r => String(r[0]));

    if (d.accion === 'agregar') {
      const r = d.registro;
      if (ids.indexOf(String(r.id)) !== -1) return json_({ ok: true, repetido: true });   // reintento: ya estaba
      const [y, m, dd] = String(r.fecha).split('-').map(Number);
      const p = r.personal;
      h.appendRow([
        r.id, new Date(), new Date(y, m - 1, dd), r.linea, r.area, r.actividad,
        p.sup.length, p.mec.length, p.sol.length, p.aux.length,
        p.sup.length + p.mec.length + p.sol.length + p.aux.length,
        r.horario, p.sup.join(SEP), p.mec.join(SEP), p.sol.join(SEP), p.aux.join(SEP),
        r.interventor, r.obs,
      ]);
      return json_({ ok: true });
    }

    if (d.accion === 'eliminar') {
      if (!CLAVE_ADMIN || d.clave !== CLAVE_ADMIN) return json_({ ok: false, error: 'clave' });
      const fila = ids.indexOf(String(d.id));
      if (fila > 0) h.deleteRow(fila + 1);
      return json_({ ok: true });
    }

    return json_({ ok: false, error: 'accion' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
