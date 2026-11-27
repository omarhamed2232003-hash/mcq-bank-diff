/**
 * Compare two versions of a multiple-choice question bank.
 *
 * The point is to see what a question bank change actually did: which questions
 * appeared, which disappeared, and which kept their id but changed in a way a
 * reader would notice (stem, options, key, explanation). A key that moved one
 * option over is the change most worth catching, because the explanation still
 * reads correctly.
 */

const CONTENT_FIELDS = ['stem', 'options', 'key', 'explanation'];
const META_FIELDS = ['type', 'subject', 'grade', 'chapter', 'difficulty', 'tags'];

const sameList = (left = [], right = []) => left.length === right.length && left.every((value, index) => value === right[index]);

const keyOf = (question) => {
  if (Array.isArray(question.answerIndices)) return [...question.answerIndices].sort((a, b) => a - b);
  return question.answerIndex === undefined ? null : [question.answerIndex];
};

const contentOf = (question) => ({
  stem: String(question.stem ?? '').trim(),
  options: (question.options ?? []).map((option) => String(option).trim()),
  key: keyOf(question),
  explanation: String(question.explanation ?? '').trim(),
});

const metaOf = (question) => ({
  type: question.type ?? 'single',
  subject: question.subject ?? null,
  grade: question.grade ?? null,
  chapter: question.chapter ?? null,
  difficulty: question.difficulty ?? null,
  tags: [...(question.tags ?? [])].sort(),
});

const indexById = (bank) => {
  const map = new Map();
  for (const question of bank?.questions ?? []) {
    if (question && typeof question.id === 'string') map.set(question.id, question);
  }
  return map;
};

/**
 * @param {object} before parsed bank
 * @param {object} after parsed bank
 * @returns {{added: string[], removed: string[], changed: object[], metadataOnly: object[], unchanged: number, summary: object}}
 */
export function diffBanks(before, after) {
  const beforeMap = indexById(before);
  const afterMap = indexById(after);

  const added = [...afterMap.keys()].filter((id) => !beforeMap.has(id)).sort();
  const removed = [...beforeMap.keys()].filter((id) => !afterMap.has(id)).sort();
  const changed = [];
  const metadataOnly = [];
  let unchanged = 0;

  for (const [id, oldQuestion] of beforeMap) {
    const newQuestion = afterMap.get(id);
    if (!newQuestion) continue;

    const oldContent = contentOf(oldQuestion);
    const newContent = contentOf(newQuestion);
    const fields = CONTENT_FIELDS.filter((field) => {
      const left = oldContent[field];
      const right = newContent[field];
      return Array.isArray(left) || Array.isArray(right) ? !sameList(left, right) : left !== right;
    });

    if (fields.length > 0) {
      changed.push({ id, fields });
      continue;
    }

    const oldMeta = metaOf(oldQuestion);
    const newMeta = metaOf(newQuestion);
    const metaFields = META_FIELDS.filter((field) => {
      const left = oldMeta[field];
      const right = newMeta[field];
      return Array.isArray(left) || Array.isArray(right) ? !sameList(left, right) : left !== right;
    });

    if (metaFields.length > 0) metadataOnly.push({ id, fields: metaFields });
    else unchanged += 1;
  }

  changed.sort((left, right) => left.id.localeCompare(right.id));
  metadataOnly.sort((left, right) => left.id.localeCompare(right.id));

  return {
    added,
    removed,
    changed,
    metadataOnly,
    unchanged,
    summary: {
      before: beforeMap.size,
      after: afterMap.size,
      added: added.length,
      removed: removed.length,
      changed: changed.length,
      metadataOnly: metadataOnly.length,
      unchanged,
    },
  };
}

/** True when the two banks are the same in every field this tool looks at. */
export function hasDifferences(diff) {
  return diff.added.length > 0 || diff.removed.length > 0 || diff.changed.length > 0 || diff.metadataOnly.length > 0;
}

/** Human-readable report, one line per change. */
export function formatDiff(diff) {
  const lines = [];
  const block = (title, items, render) => {
    if (items.length === 0) return;
    lines.push(`${title}: ${items.length}`);
    for (const item of items) lines.push(`  ${render(item)}`);
  };

  block('added', diff.added, (id) => id);
  block('removed', diff.removed, (id) => id);
  block('changed', diff.changed, (item) => `${item.id}: ${item.fields.join(', ')}`);
  block('metadata only', diff.metadataOnly, (item) => `${item.id}: ${item.fields.join(', ')}`);
  if (lines.length === 0) lines.push('no differences');
  const { summary } = diff;
  lines.push(`before ${summary.before}, after ${summary.after}, unchanged ${summary.unchanged}`);
  return lines.join('\n');
}

/**
 * The same diff as Markdown, for a pull-request comment or a release note.
 * Deliberately plain: a list per change class and one summary line, so it
 * reads in a comment box without a renderer.
 */
export function formatMarkdown(diff) {
  const { summary } = diff;
  const lines = [
    `**${summary.added} added, ${summary.removed} removed, ${summary.changed} changed, ${summary.metadataOnly} metadata-only** — ${summary.before} → ${summary.after} questions, ${summary.unchanged} unchanged`,
  ];

  if (!hasDifferences(diff)) {
    lines.push('', 'No differences.');
    return lines.join('\n');
  }

  const section = (title, items, render) => {
    if (items.length === 0) return;
    lines.push('', `### ${title} (${items.length})`, '');
    for (const item of items) lines.push(`- ${render(item)}`);
  };

  section('Added', diff.added, (id) => `\`${id}\``);
  section('Removed', diff.removed, (id) => `\`${id}\``);
  section('Changed', diff.changed, (item) => `\`${item.id}\`: ${item.fields.join(', ')}`);
  section('Metadata only', diff.metadataOnly, (item) => `\`${item.id}\`: ${item.fields.join(', ')}`);
  return lines.join('\n');
}
