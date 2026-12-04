// Rig checks: Never Locked must stay bit-identical; the stair climb must not slide or over-stretch.
// Bundles the TypeScript check with esbuild (already installed with Remotion) and compares the
// Never Locked rig hash with the stored baseline. `--write` records a new baseline.
import { build } from 'esbuild';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, '..', '..', 'out', '.checks'); // inside the project so node_modules resolves
mkdirSync(outDir, { recursive: true });
const out = join(outDir, 'rig-regression.mjs');
await build({ entryPoints: [join(here, 'never-locked-rig.ts')], bundle: true, platform: 'node', format: 'esm',
  outfile: out, packages: 'external', logLevel: 'error', loader: { '.json': 'json' } });
const { neverLockedRigHash } = await import(pathToFileURL(out).href);
const climbOut = join(outDir, 'climb-check.mjs');
await build({ entryPoints: [join(here, 'climb-check.ts')], bundle: true, platform: 'node', format: 'esm',
  outfile: climbOut, packages: 'external', logLevel: 'error' });
const { climbCheck } = await import(pathToFileURL(climbOut).href);
const c = climbCheck();
const climbOk = c.maxSlide < 0.5 && c.maxStretch < 0.99 && c.maxSoleErr < 0.5;
console.log(`${climbOk ? 'PASS' : 'FAIL'}: stair climb — planted-foot slide ${c.maxSlide.toFixed(2)} px, sole error ${c.maxSoleErr.toFixed(2)} px, max leg stretch ${(c.maxStretch * 100).toFixed(1)} %`);
if (!climbOk) process.exitCode = 1;
const elOut = join(outDir, 'elevator-climb.mjs');
await build({ entryPoints: [join(here, 'elevator-climb.ts')], bundle: true, platform: 'node', format: 'esm',
  outfile: elOut, packages: 'external', logLevel: 'error', loader: { '.json': 'json' } });
const { elevatorClimbCheck } = await import(pathToFileURL(elOut).href);
const e = elevatorClimbCheck();
const elOk = e.maxSlide < 1 && e.maxStretch < 0.99 && e.maxSoleErr < 0.5;
console.log(`${elOk ? 'PASS' : 'FAIL'}: The Elevator climb — planted-foot drift ${e.maxSlide.toFixed(2)} px, sole error ${e.maxSoleErr.toFixed(2)} px, max leg stretch ${(e.maxStretch * 100).toFixed(1)} %`);
if (!elOk) process.exitCode = 1;
const result = neverLockedRigHash();
const baselineFile = join(here, 'never-locked-rig.baseline.json');
if (process.argv.includes('--write') || !existsSync(baselineFile)) {
  writeFileSync(baselineFile, JSON.stringify(result, null, 2) + '\n');
  console.log(`baseline written: ${result.frames} frames, ${result.hash.slice(0, 16)}…`);
} else {
  const base = JSON.parse(readFileSync(baselineFile, 'utf8'));
  const ok = base.hash === result.hash && base.frames === result.frames;
  console.log(`${ok ? 'PASS' : 'FAIL'}: Never Locked rig ${result.frames} frames, ${result.hash.slice(0, 16)}… (baseline ${base.hash.slice(0, 16)}…)`);
  if (!ok) process.exitCode = 1;
}
