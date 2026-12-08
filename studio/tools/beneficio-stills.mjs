// Renderiza fotogramas sueltos de Historia-beneficio con un solo bundle y un solo navegador.
// uso: node tools/beneficio-stills.mjs <dir_salida> <nombre> <seg1> <seg2> ... [--scale=0.5]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const args = process.argv.slice(2);
const scaleArg = args.find((a) => a.startsWith('--scale='));
const scale = scaleArg ? Number(scaleArg.split('=')[1]) : 0.5;
const [out, name, ...secs] = args.filter((a) => !a.startsWith('--'));
fs.mkdirSync(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const browser = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium', chromeMode: 'chrome-for-testing'});
const composition = await selectComposition({serveUrl, id: 'Historia-beneficio', puppeteerInstance: browser});
for (const s of secs) {
  const frame = Math.round(Number(s) * 30);
  const file = path.join(out, `${name}-${String(Number(s).toFixed(1)).padStart(5, '0')}.png`);
  await renderStill({composition, serveUrl, output: file, frame, scale, puppeteerInstance: browser});
  console.log(file);
}
await browser.close({silent: true});
