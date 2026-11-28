# Changelog

## 0.3.7

- README completed for a reviewer who has never seen the repository: a link to
  CONTRIBUTING.md with the one rule that matters for that project, and, in the
  kit, an explicit "what it does not do" section (it does not prove the content
  is right, it ships no server-side key, it does not fix mixed-direction text, and
  a subject teacher's signature is a separate step nobody has done yet).

## 0.3.6

- `STATUS.md`: a short page saying where the repository actually stands — what
  was verified and how, who has reviewed it, what is not verified, and what is
  waiting on a decision. It exists so the README review is a two-minute read
  instead of a reconstruction from the changelog and the findings files. Linked
  from the top of the README.
- `test/docs-truth.test.js` now also fails if the version on that page and the
  version in `package.json` disagree.

## 0.3.5

- `test/docs-truth.test.js`: the suite now fails if any document outside the
  changelog and the review findings states a test count. A count written into
  prose goes stale the next time a test is added, and a stale number in a release
  checklist is a claim nobody rechecks.
- RELEASE_CHECKLIST.md: the test-count line no longer carries a number; it says
  `npm test` passes and that the CI log is the authority.

## 0.3.4

- README: a short "Part of a set" section naming the three sibling tools.
## 0.3.3

- `test/readme-covers-api.test.js`: every exported function must be named in the
  README.
## 0.3.2

- `test/docs-links.test.js`: every relative link in the documentation must point
  at a file that exists. Tests 18/18.
## 0.3.1

- `--version` and `--help` on the CLI; `--help` exits 0 instead of 2.
- `CONTRIBUTING.md`: adding a change class, the rules that must stay true, and
  how to report a wrong diff.
- CI matrix now runs Node 20, 22 and 24. Tests 17/17.
## 0.3.0

- `--format markdown` (and `formatMarkdown(diff)`) prints the diff as a
  summary line plus one list per change class, ready to paste into a pull
  request comment.
- Tests 15/15: the markdown shape, the no-difference case, the CLI output and
  the refusal of an unknown format.
## 0.2.1

- `RELEASE_CHECKLIST.md`: what has to happen before the first tag, split into
  before, at, and after, with the repository-specific gates underneath.
- `docs/RELEASE_NOTES_DRAFT.md`: draft first-release notes for Omar to read
  next to the README, including a plain "what it does not do" section. Draft
  only: nothing is tagged or published.
## 0.2.0

- `--summary-only` prints a single line (`added 1, removed 0, changed 0,
  metadata 0, unchanged 1`) for CI logs where the full per-question list would
  bury the result. It composes with `--exit-code`, so a build can fail quietly
  and print one line saying why.
- 11 tests (was 10).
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
