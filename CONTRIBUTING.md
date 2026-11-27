# Contributing

The tool reports what changed in a question bank. It does not judge whether the new content is right, and it should not start doing so.

## Running things

```bash
npm test
node bin/mcq-bank-diff.js before.json after.json
```

## Adding a change class or a field

`CONTENT_FIELDS` and `META_FIELDS` in `src/diff.js` decide what counts as a change. Adding a field there changes the output of every consumer, so:

1. Add the field and a test that shows it being reported in the right class.
2. Update `formatDiff` and `formatMarkdown` if the new field needs to read well.
3. Update the README's "what counts as what" section, because that section is the contract.

## Rules

- No dependencies.
- Ids are identity: a question that changes id is a removal plus an addition, and that must stay true.
- A key compares as a set, so reordering the correct options is not a change.
- No question content ships in this repository; tests use small invented fixtures.
