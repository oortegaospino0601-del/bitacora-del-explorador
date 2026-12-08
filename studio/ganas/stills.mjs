// Uso: node ganas/stills.mjs <outdir> <seg1> <seg2> ...  (renderiza fotogramas sueltos para revisión)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const [outdir, ...secs] = process.argv.slice(2);
fs.mkdirSync(outdir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/styles/ganas/index.tsx')});
const browserExecutable = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const comp = await selectComposition({serveUrl, id: 'Ganas', browserExecutable, chromeMode: 'chrome-for-testing'});
for (const s of secs) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(parseFloat(s) * 30));
  await renderStill({composition: comp, serveUrl, frame, output: path.join(outdir, `f${String(frame).padStart(4, '0')}.jpg`), imageFormat: 'jpeg', jpegQuality: 85, browserExecutable, chromeMode: 'chrome-for-testing', scale: 0.5});
  console.log('ok', s);
}
