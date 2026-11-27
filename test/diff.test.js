import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { diffBanks, formatDiff, hasDifferences } from '../src/diff.js';

const cli = fileURLToPath(new URL('../bin/mcq-bank-diff.js', import.meta.url));

const question = (overrides = {}) => ({
  id: 'q-1',
  stem: 'ما ناتج 7 × 6؟',
  options: ['42', '36', '48', '13'],
  answerIndex: 0,
  explanation: '7 × 6 = 42.',
  ...overrides,
});

const bank = (...questions) => ({ questions });

test('identical banks report no differences', () => {
  const diff = diffBanks(bank(question()), bank(question()));
  assert.equal(hasDifferences(diff), false);
  assert.equal(diff.unchanged, 1);
  assert.match(formatDiff(diff), /no differences/);
});

test('added and removed questions are listed by id', () => {
  const diff = diffBanks(bank(question()), bank(question(), question({ id: 'q-2' })));
  assert.deepEqual(diff.added, ['q-2']);
  assert.deepEqual(diff.removed, []);

  const reverse = diffBanks(bank(question(), question({ id: 'q-2' })), bank(question()));
  assert.deepEqual(reverse.removed, ['q-2']);
});

test('a key that moved one option over is a change', () => {
  const diff = diffBanks(bank(question()), bank(question({ answerIndex: 1 })));
  assert.equal(diff.changed.length, 1);
  assert.deepEqual(diff.changed[0].fields, ['key']);
});

test('reordered options count as a change, because the key now points elsewhere', () => {
  const diff = diffBanks(bank(question()), bank(question({ options: ['36', '42', '48', '13'] })));
  assert.ok(diff.changed[0].fields.includes('options'));
});

test('a reworded explanation or stem is a change', () => {
  assert.deepEqual(diffBanks(bank(question()), bank(question({ explanation: '7 × 6 = 42، لأن الضرب تكرار.' }))).changed[0].fields, ['explanation']);
  assert.deepEqual(diffBanks(bank(question()), bank(question({ stem: 'ما حاصل ضرب 7 في 6؟' }))).changed[0].fields, ['stem']);
});

test('metadata-only edits are separated from content edits', () => {
  const diff = diffBanks(bank(question()), bank(question({ difficulty: 'hard' })));
  assert.deepEqual(diff.changed, []);
  assert.deepEqual(diff.metadataOnly[0].fields, ['difficulty']);
  assert.equal(hasDifferences(diff), true);
});

test('multi-answer keys compare as sets', () => {
  const multi = question({ id: 'm-1', type: 'multi', answerIndices: [0, 2], answerIndex: undefined });
  const reordered = question({ id: 'm-1', type: 'multi', answerIndices: [2, 0], answerIndex: undefined });
  const diff = diffBanks(bank(multi), bank(reordered));
  assert.equal(diff.changed.length, 0);
  assert.equal(diff.unchanged, 1);
});

test('the summary counts add up', () => {
  const before = bank(question(), question({ id: 'q-2' }), question({ id: 'q-3' }));
  const after = bank(question(), question({ id: 'q-2', difficulty: 'hard' }), question({ id: 'q-4' }));
  const { summary } = diffBanks(before, after);
  assert.deepEqual(summary, {
    before: 3, after: 3, added: 1, removed: 1, changed: 0, metadataOnly: 1, unchanged: 1,
  });
});

const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

test('the CLI prints a report, and --exit-code makes differences fail a build', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bank-diff-'));
  const before = join(dir, 'before.json');
  const after = join(dir, 'after.json');
  writeFileSync(before, JSON.stringify(bank(question())));
  writeFileSync(after, JSON.stringify(bank(question({ answerIndex: 1 }))));

  const plain = run(before, after);
  assert.equal(plain.status, 0, plain.stderr);
  assert.match(plain.stdout, /changed: 1/);

  const gated = run(before, after, '--exit-code');
  assert.equal(gated.status, 1);

  const same = run(before, before, '--exit-code');
  assert.equal(same.status, 0);
});

test('the CLI emits JSON and rejects bad usage', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bank-diff-json-'));
  const file = join(dir, 'bank.json');
  writeFileSync(file, JSON.stringify(bank(question())));

  const result = run(file, file, '--format', 'json');
  assert.equal(result.status, 0, result.stderr);
  const parsed = JSON.parse(result.stdout);
  assert.equal(parsed.summary.unchanged, 1);

  assert.equal(run().status, 2);
  assert.equal(run(file, join(dir, 'missing.json')).status, 2);
  assert.equal(run(file, file, '--format', 'yaml').status, 2);
});

test('--summary-only prints one line, for a CI log', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bank-diff-summary-'));
  const before = join(dir, 'before.json');
  const after = join(dir, 'after.json');
  writeFileSync(before, JSON.stringify(bank(question())));
  writeFileSync(after, JSON.stringify(bank(question(), question({ id: 'q-2' }))));

  const result = run(before, after, '--summary-only');
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout.trim(), 'added 1, removed 0, changed 0, metadata 0, unchanged 1');
});
