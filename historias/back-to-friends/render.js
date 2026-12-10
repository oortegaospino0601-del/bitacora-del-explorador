// Render final: N navegadores en paralelo, cada uno un tramo de fotogramas -> JPEG de alta calidad.
// Uso: node render.js <tiempos.json> <dir_frames> [workers] [desde] [hasta] [escala]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const [tj, dir, nw = '4', from = '0', to = '', scale = '1'] = process.argv.slice(2);
  const tm = JSON.parse(fs.readFileSync(tj)); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--disable-gpu-vsync'] });
  const probe = await b.newPage(); await probe.goto('file://' + path.resolve(__dirname, 'index.html'));
  const total = await probe.evaluate((tm) => window.setup(tm), tm); await probe.close();
  const N = Math.round(total * 30); const f0 = +from, f1 = to ? +to : N; const workers = +nw;
  console.log('total', total, 'frames', N, 'rango', f0, f1);
  const t0 = Date.now(); let done = 0;
  await Promise.all(Array.from({ length: workers }, async (_, w) => {
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.goto('file://' + path.resolve(__dirname, 'index.html'));
    await p.evaluate(async () => { for (const wgt of [400, 600, 700, 800]) await document.fonts.load(`${wgt} 40px Poppins`); });
    await p.evaluate((tm) => window.setup(tm), tm);
    // tramos contiguos por trabajador (mejor uso de cachés)
    const per = Math.ceil((f1 - f0) / workers); const a = f0 + w * per, z = Math.min(f1, a + per);
    for (let f = a; f < z; f++) {
      const d = await p.evaluate(([f, sc]) => { window.renderFrame(f / 30); const c = document.getElementById('c'); if (sc == 1) return c.toDataURL('image/jpeg', 0.95); const o = document.createElement('canvas'); o.width = 1080 * sc; o.height = 1920 * sc; o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/jpeg', 0.9); }, [f, +scale]);
      fs.writeFileSync(path.join(dir, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
      done++; if (done % 60 === 0) console.log(`${done}/${f1 - f0}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }));
  console.log('listo', ((Date.now() - t0) / 1000).toFixed(0), 's'); await b.close();
})();
