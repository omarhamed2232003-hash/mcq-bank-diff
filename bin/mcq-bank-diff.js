#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { diffBanks, formatDiff, hasDifferences } from '../src/diff.js';

const usage = 'usage: mcq-bank-diff <before.json> <after.json> [--format text|json] [--summary-only] [--exit-code]';

const [, , beforePath, afterPath, ...flags] = process.argv;
if (!beforePath || !afterPath || beforePath.startsWith('--') || afterPath.startsWith('--')) {
  console.error(usage);
  process.exit(2);
}

const format = flags.includes('--format') ? flags[flags.indexOf('--format') + 1] : 'text';
if (format !== 'text' && format !== 'json') {
  console.error(`unknown --format ${format}; use text or json`);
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
else if (flags.includes('--summary-only')) console.log(summaryLine(diff));
else console.log(formatDiff(diff));

// --exit-code turns the tool into a CI gate: 1 when anything differs.
process.exit(flags.includes('--exit-code') && hasDifferences(diff) ? 1 : 0);
