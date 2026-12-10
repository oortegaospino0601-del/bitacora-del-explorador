// Uso: node still.js <t1,t2,...> <salida_prefijo> [test]  -> PNG de fotogramas sueltos (control rápido)
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const ts = process.argv[2].split(',').map(Number); const pre = process.argv[3]; const test = process.argv[4];
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => console.log('[page]', m.text())); p.on('pageerror', e => console.log('[err]', e.message));
  await p.goto('file://' + path.resolve(__dirname, test ? 'test.html' : 'index.html'));
  await p.evaluate(async () => { await document.fonts.load('800 60px Poppins'); await document.fonts.load('400 30px Poppins'); await document.fonts.load('700 30px Poppins'); await document.fonts.load('600 30px Poppins'); });
  const tim = process.env.TIEMPOS ? JSON.parse(fs.readFileSync(process.env.TIEMPOS)) : null;
  await p.evaluate((tm) => window.setup && window.setup(tm), tim);
  for (const t of ts) {
    const d = await p.evaluate((t) => { window.renderFrame(t); return document.getElementById('c').toDataURL('image/png'); }, t);
    fs.writeFileSync(`${pre}_${String(t).replace('.', '_')}.png`, Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
})();
