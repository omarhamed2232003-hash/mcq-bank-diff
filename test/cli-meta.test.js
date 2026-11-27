import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const run = (...args) => execFileSync(process.execPath, ['bin/mcq-bank-diff.js', ...args], { encoding: 'utf8' });

test('--version prints the package version', () => {
  assert.equal(run('--version').trim(), pkg.version);
});

test('--help prints the usage and exits 0', () => {
  const out = run('--help');
  assert.match(out, /usage: mcq-bank-diff/);
  assert.match(out, /markdown/);
});
