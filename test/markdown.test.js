import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { diffBanks, formatMarkdown } from '../src/diff.js';

const question = (id, overrides = {}) => ({
  id,
  subject: 'physics',
  stem: `stem ${id}`,
  options: ['a', 'b', 'c', 'd'],
  answerIndex: 0,
  explanation: 'because',
  difficulty: 'easy',
  ...overrides,
});

const before = { questions: [question('q1'), question('q2')] };
const after = { questions: [question('q1', { answerIndex: 2 }), question('q3')] };

test('markdown names every change class it found', () => {
  const markdown = formatMarkdown(diffBanks(before, after));
  assert.match(markdown, /\*\*1 added, 1 removed, 1 changed, 0 metadata-only\*\*/);
  assert.match(markdown, /### Added \(1\)/);
  assert.match(markdown, /### Removed \(1\)/);
  assert.match(markdown, /### Changed \(1\)/);
  assert.match(markdown, /`q1`: key/);
  assert.doesNotMatch(markdown, /### Metadata only/);
});

test('markdown says so when nothing changed', () => {
  const markdown = formatMarkdown(diffBanks(before, before));
  assert.match(markdown, /No differences\./);
  assert.doesNotMatch(markdown, /###/);
});

test('the CLI writes markdown', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bank-diff-'));
  const beforePath = join(dir, 'before.json');
  const afterPath = join(dir, 'after.json');
  writeFileSync(beforePath, JSON.stringify(before));
  writeFileSync(afterPath, JSON.stringify(after));
  const out = execFileSync(process.execPath, ['bin/mcq-bank-diff.js', beforePath, afterPath, '--format', 'markdown'], { encoding: 'utf8' });
  assert.match(out, /### Added \(1\)/);
});

test('an unknown format is refused', () => {
  const dir = mkdtempSync(join(tmpdir(), 'bank-diff-'));
  const beforePath = join(dir, 'before.json');
  writeFileSync(beforePath, JSON.stringify(before));
  assert.throws(
    () => execFileSync(process.execPath, ['bin/mcq-bank-diff.js', beforePath, beforePath, '--format', 'csv'], { encoding: 'utf8', stdio: 'pipe' }),
    (error) => error.status === 2 && /use text, json or markdown/.test(error.stderr),
  );
});
