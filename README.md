# mcq-bank-diff

**Where this stands:** [STATUS.md](STATUS.md) — what is verified, who reviewed it, and what is not verified yet.

Compare two versions of a multiple-choice question bank: what was added, what was removed, and what kept its id but changed in a way a student would notice.

Zero dependencies, one file out, works on any bank shaped like `{ "questions": [ { "id", "stem", "options", "answerIndex" | "answerIndices", "explanation" } ] }`.

## Why

A bank change is easy to review by eye and hard to review by eye at the same time. A key that moves one option over still has an explanation that reads correctly, and a reworded option can silently change which answer is right. Comparing two files field by field catches both.

## Install

```bash
npm install -g mcq-bank-diff
# or run it from a checkout
node bin/mcq-bank-diff.js before.json after.json
```

## Use

```bash
mcq-bank-diff before.json after.json
mcq-bank-diff before.json after.json --format json
mcq-bank-diff before.json after.json --exit-code   # CI gate: exit 1 when anything differs
mcq-bank-diff before.json after.json --summary-only # one line, for a CI log
```

```
added: 1
  phy-ohm-011
removed: 1
  math-old-003
changed: 2
  chem-mole-005: explanation
  phy-ohm-010: options, key
metadata only: 1
  bio-cell-008: difficulty
before 251, after 251, unchanged 246
```

Exit codes: `0` when the comparison ran (with or without differences unless `--exit-code` is set), `1` when `--exit-code` is set and anything differs, `2` for bad usage or an unreadable file.

## Markdown for a pull request

```bash
mcq-bank-diff before.json after.json --format markdown
```

Prints a summary line and one list per change class, so the result can be pasted into a PR comment:

```
**1 added, 1 removed, 1 changed, 0 metadata-only** — 2 → 2 questions, 0 unchanged

### Changed (1)

- `q1`: key
```

`formatMarkdown(diff)` is exported for the same output from code.

## What counts as what

| Change | Reported as |
|---|---|
| id in the new bank only | added |
| id in the old bank only | removed |
| same id, different stem, options, key or explanation | changed (with the field list) |
| same id, only type, subject, grade, chapter, difficulty or tags differ | metadata only |
| same id, nothing differs | unchanged |

Multi-answer keys compare as sets, so listing `[0, 2]` instead of `[2, 0]` is not a change.

## As a library

```js
import { diffBanks, formatDiff, hasDifferences } from 'mcq-bank-diff';

const diff = diffBanks(before, after);
console.log(formatDiff(diff));
// diff: { added, removed, changed, metadataOnly, unchanged, summary }
```

## In CI

```yaml
- name: No unintended bank changes
  run: node bin/mcq-bank-diff.js main-bank.json data/questions.json --exit-code
```

## Limits

- It compares content, not correctness: a changed explanation is reported whether or not the new one is right. Pair it with a linter such as `mcq-bank-lint` for the answer-key audit.
- Ids are the identity. A question whose id changed is reported as one removed and one added, even if the text is identical.

## Tests

```bash
npm test
```

The suite covers every change class against a real pair of bank versions, the case that matters most (same id, different answer), the markdown summary shape, and the usage errors. It carries no dependencies and runs in CI on Node 20, 22 and 24.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md). A new change class needs a fixture pair that produces it and a test that pins the label, because the label is what a reviewer reads in a pull request.

## Part of a set

Four small tools that share one question-bank format:

- [thanaweya-mcq-kit](https://github.com/omarhamed2232003-hash/thanaweya-mcq-kit) — the engine and the sample bank.
- [mcq-bank-lint](https://github.com/omarhamed2232003-hash/mcq-bank-lint) — audits each key against its own explanation.
- [mcq-exam-paper](https://github.com/omarhamed2232003-hash/mcq-exam-paper) — a printable paper and key.

`docs/PIPELINE.md` in the engine repository shows how they compose.

## License

MIT.
