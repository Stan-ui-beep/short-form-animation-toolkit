// Renders inspection stills: node scripts/stills.mjs <compId> <outDir> <scale> <t1,t2,...> (seconds)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import path from 'node:path';

const [compId, outDir, scale, times] = process.argv.slice(2);
const browserExecutable =
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable});
const composition = await selectComposition({serveUrl, id: compId, puppeteerInstance});
for (const s of times.split(',')) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * composition.fps));
  await renderStill({
    composition,
    serveUrl,
    frame,
    output: path.join(outDir, `t${String(s).padStart(5, '0')}.png`),
    scale: Number(scale),
    puppeteerInstance,
    browserExecutable,
  });
  console.log('rendered', s);
}
await puppeteerInstance.close({silent: true});
