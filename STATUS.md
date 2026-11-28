# Where this stands

As of 28 November 2026. Version 0.3.7. **No tag, no release, no visibility change.**

## Verified, and how

- The suite passes locally and in CI on Node 20, 22 and 24 (CI run 46084623688 on commit 2b5576c2). The CI log carries the count.
- Every change class is tested against a real pair of bank versions, including the case that matters most: a question whose id stayed the same while its answer changed, which is a different and more dangerous event than an edit.
- The `--format markdown` output is tested as text, so the pull-request summary cannot silently change shape.
- Usage errors are tested: a missing file or a malformed bank produces a message and a non-zero exit, not a stack trace.

## Reviewed by a person

- Written and checked by the author.

## Not verified

- It compares what is in the files. It cannot tell whether a change is an improvement.
- Ids are treated as identity by design; a question that was renumbered is reported as one removal and one addition, and that is stated in the release notes rather than guessed around.

## Cross-repo truth

The register row in the Central KB carries the same version, commit and CI run as this page. If they disagree, the repository is right.

## Pending decisions

- **Tag and release are gated on Omar's review of the README and the release notes.** Nothing is tagged; no GitHub Release exists; visibility is unchanged.
- No npm publish unless Omar asks for it. A tag is not a publish.

## What this page is not

It is not a release announcement and it is not a quality claim. It is the shortest honest answer to "where does this actually stand", written so the reviewer does not have to reconstruct it from the changelog and the findings files.
