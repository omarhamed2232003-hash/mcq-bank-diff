# Changelog

## 0.1.0

- `diffBanks(before, after)`: added, removed, changed (stem, options, key,
  explanation) and metadata-only changes, with a summary that adds up.
- `formatDiff` for a readable report and `hasDifferences` for callers that only
  need a boolean; both exported.
- CLI `mcq-bank-diff before.json after.json`, with `--format json` and
  `--exit-code` so a repository can fail a build on an unintended bank change.
- Multi-answer keys compare as sets.
- 10 tests covering each change class, the summary totals, the CLI report, the
  CI exit code, JSON output and the usage errors.
