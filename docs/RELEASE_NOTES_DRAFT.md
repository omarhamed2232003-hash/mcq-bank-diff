# Release notes — draft for Omar to read

**Status: DRAFT. Not published. Nothing is tagged.**

## What this is

A tool that shows what a question-bank change actually did: which questions were added, which were removed, which changed under the same id, and which only had metadata move. It exists so a moved key or a silently reworded option cannot pass unnoticed in a diff of a large JSON file.

## What is in it

- **`diffBanks(before, after)`** — added, removed, changed (stem, options, key, explanation) and metadata-only changes, with a summary whose numbers add up.
- **A readable report** — `formatDiff`, and `hasDifferences` for callers that only need a boolean.
- **A CLI** — `mcq-bank-diff before.json after.json`, with `--format json`, `--exit-code` to fail a build on an unintended change, and `--summary-only` for a one-line CI log.
- **Set semantics for keys** — a multi-answer key compares as a set, so reordering the correct options is not a change.

## What it does not do

- **It does not judge correctness.** It reports that a key moved, not that the new key is right.
- It compares content, so a question that was removed and re-added under a new id reads as one removal plus one addition. That is the honest reading, and it means ids are identity here.
- No rendering, no review, no question content of its own.

## Use

```bash
npm install --save-dev mcq-bank-diff
npx mcq-bank-diff before.json after.json --summary-only --exit-code
```

MIT licensed. Node 20 or newer, no dependencies.

## For the published body

Keep the sentence that ids are identity. It is the one assumption a user has to share for the output to mean what it says.
