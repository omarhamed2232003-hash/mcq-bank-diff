#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { diffBanks, formatDiff, formatMarkdown, hasDifferences } from '../src/diff.js';

const usage = 'usage: mcq-bank-diff <before.json> <after.json> [--format text|json|markdown] [--summary-only] [--exit-code]';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
if (process.argv.includes('--version') || process.argv.includes('-v')) {
  console.log(pkg.version);
  process.exit(0);
}

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  console.log(usage);
  process.exit(0);
}

const [, , beforePath, afterPath, ...flags] = process.argv;
if (!beforePath || !afterPath || beforePath.startsWith('--') || afterPath.startsWith('--')) {
  console.error(usage);
  process.exit(2);
}

const format = flags.includes('--format') ? flags[flags.indexOf('--format') + 1] : 'text';
if (!['text', 'json', 'markdown'].includes(format)) {
  console.error(`unknown --format ${format}; use text, json or markdown`);
  process.exit(2);
}

const read = (path) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    console.error(`could not read ${path}: ${error.message}`);
    process.exit(2);
  }
};

const diff = diffBanks(read(beforePath), read(afterPath));

const summaryLine = (d) => `added ${d.summary.added}, removed ${d.summary.removed}, changed ${d.summary.changed}, metadata ${d.summary.metadataOnly}, unchanged ${d.summary.unchanged}`;

if (format === 'json') console.log(JSON.stringify(diff, null, 2));
else if (format === 'markdown') console.log(flags.includes('--summary-only') ? summaryLine(diff) : formatMarkdown(diff));
else if (flags.includes('--summary-only')) console.log(summaryLine(diff));
else console.log(formatDiff(diff));

// --exit-code turns the tool into a CI gate: 1 when anything differs.
process.exit(flags.includes('--exit-code') && hasDifferences(diff) ? 1 : 0);
