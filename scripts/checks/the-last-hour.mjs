// node scripts/checks/the-last-hour.mjs — runs the-last-hour.ts through esbuild and reports PASS/FAIL.
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', '..', 'out', '.checks');
mkdirSync(outDir, { recursive: true });
const out = join(outDir, 'the-last-hour-check.mjs');
await build({ entryPoints: [join(here, 'the-last-hour.ts')], bundle: true, platform: 'node', format: 'esm',
  outfile: out, packages: 'external', logLevel: 'error', loader: { '.json': 'json' }, jsx: 'automatic' });
const { lastHourChecks } = await import(pathToFileURL(out).href);
const r = lastHourChecks();
const expected = ['60:00', '59:59', '59:58', '59:57', '59:56', '59:55', '59:54', '45:00', '44:59', '20:00', '19:59', '05:00', '04:59', '00:05', '00:02', '00:01', '00:00'];
const line = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}: ${msg}`); if (!ok) process.exitCode = 1; };
line(r.minGap > 0, `pencil never touches the paper — min clearance ${r.minGap.toFixed(2)} units at ${r.minGapT.toFixed(2)} s`);
line(Math.abs(r.gap16 - r.finalGap) < 0.01 && r.gapPx >= 6, `gap at 16.00 = ${r.gap16.toFixed(2)} units (${r.gapPx.toFixed(1)} px full-res in 5B)`);
line(r.moving === 0, `motionless from 16.00 — ${r.moving} frames differ from the 16.00 pose`);
const landmarks = ['60:00', '45:00', '20:00', '05:00', '00:05', '00:02', '00:01', '00:00'];
const order = landmarks.map((l) => r.seen.indexOf(l));
const forbidden = r.seen.filter((v) => v === '00:04' || v === '00:03');
line(order.every((i, k) => i >= 0 && (k === 0 || i > order[k - 1])) && forbidden.length === 0,
  `visible countdown: ${r.seen.join(' ')}${forbidden.length ? ' (00:04/00:03 visible!)' : ''}`);
void expected;
line(!r.overlaps.figure && !r.overlaps.paper && !r.overlaps.clock, `message clear of figure/paper/clock in 6A — ${JSON.stringify(r.clearance)}`);
