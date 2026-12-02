// Regression check for contrast.mjs: exactly one real failure, and no false failure from icons or badges that sit
// beside text (they used to be sampled as the text's background).   node tests/contrast.test.mjs
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, '..', 'skills', 'measured-design', 'scripts', 'contrast.mjs');
const url = pathToFileURL(join(here, 'contrast-fixture.html')).href;
const run = spawnSync(process.execPath, [script, url, '--widths', '1440'], { encoding: 'utf8' });
const out = run.stdout + run.stderr;

assert.equal(run.status, 1, `expected exit 1 (one failure), got ${run.status}\n${out}`);
const fails = out.split('\n').filter((l) => l.trim().startsWith('FAIL'));
assert.equal(fails.length, 1, `expected exactly 1 FAIL line, got ${fails.length}\n${out}`);
assert.match(fails[0], /Genuinely too light text/);
assert.doesNotMatch(out, /uneven .*Dark text beside a teal dot/, 'a dot beside text was sampled as background');
console.log('contrast.test: ok');
