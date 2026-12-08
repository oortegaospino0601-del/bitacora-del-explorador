// Renderiza Historia-beneficio fotograma por fotograma (una página nueva por fotograma)
// para evitar restos de fotogramas anteriores en el compositor de Chromium.
// uso: node tools/beneficio-frames.mjs <dir_salida> <desde> <hasta> [paso] [offset]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const [out, a, b, stepArg = '1', offArg = '0', bundleDir] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
const serveUrl = bundleDir || (await bundle({entryPoint: path.resolve('src/index.ts')}));
const browser = await openBrowser('chrome', {browserExecutable: '/opt/pw-browsers/chromium', chromeMode: 'chrome-for-testing'});
const composition = await selectComposition({serveUrl, id: 'Historia-beneficio', puppeteerInstance: browser});
const step = Number(stepArg);
for (let f = Number(a) + Number(offArg); f <= Math.min(Number(b), composition.durationInFrames - 1); f += step) {
  const file = path.join(out, `f${String(f).padStart(5, '0')}.jpeg`);
  if (fs.existsSync(file)) continue;
  await renderStill({composition, serveUrl, output: file, frame: f, scale: 1, imageFormat: 'jpeg', jpegQuality: 95, puppeteerInstance: browser});
}
await browser.close({silent: true});
