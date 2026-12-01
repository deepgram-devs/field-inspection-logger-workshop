// Scores a run against the answers in public/sample/expected.json. Plain functions, no network, no browser.
// The page and scripts/score.js both use it.

export const FIELDS = ["id", "condition", "severity", "note"];

// Nova-3 has no turns. It sends finished pieces of speech, each with the time its first word starts and its last word ends.
// A silence longer than gapSeconds between two pieces means a new record begins.
export function groupFinals(finals, gapSeconds = 1.9) {
  const groups = [];
  let lastEnd = -Infinity;
  for (const piece of finals) {
    if (!piece.text) continue;
    if (!groups.length || piece.start - lastEnd > gapSeconds) groups.push([]);
    groups[groups.length - 1].push(piece.text);
    lastEnd = piece.end;
  }
  return groups.map((parts) => parts.join(" "));
}

// Pulls { text, start, end } out of a Nova-3 Results message. Word times are used because the message's own
// start and duration run from one piece straight into the next, silence included.
export function finalPiece(message) {
  const alt = message.channel?.alternatives?.[0];
  const spoken = alt?.words ?? [];
  if (!message.is_final || !alt?.transcript || !spoken.length) return null;
  return { text: alt.transcript, start: spoken[0].start, end: spoken[spoken.length - 1].end };
}

const words = (text) => (text ?? "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);

// The share of the expected note's words that appear in the heard note (0 to 1).
export function noteOverlap(heard, expected) {
  const want = words(expected);
  if (!want.length) return 1;
  const pool = words(heard);
  let hit = 0;
  for (const w of want) {
    const at = pool.indexOf(w);
    if (at >= 0) {
      hit++;
      pool.splice(at, 1);
    }
  }
  return hit / want.length;
}

const NOTE_PASS = 0.8; // a note counts as right when at least 80% of its words came through
const same = (a, b) => (a ?? "").toLowerCase() === (b ?? "").toLowerCase();

// For each expected record, pick the heard record that fits it best (same ID counts most, then the note's words).
// Each heard record is used once, so a record that Flux split in two does not count twice.
export function matchRecords(heard, expected) {
  const used = new Set();
  return expected.map((want) => {
    let best = -1;
    let bestScore = 0;
    heard.forEach((got, i) => {
      if (used.has(i)) return;
      const score = (got.id && same(got.id, want.id) ? 10 : 0) + noteOverlap(got.note, want.note);
      if (score > bestScore) [best, bestScore] = [i, score];
    });
    if (best >= 0) used.add(best);
    return best >= 0 ? heard[best] : null;
  });
}

// heard and expected are lists of { id, condition, severity, note }.
export function scoreRecords(heard, expected) {
  const matches = matchRecords(heard, expected);
  const fields = Object.fromEntries(FIELDS.map((f) => [f, { right: 0, total: expected.length }]));
  expected.forEach((want, i) => {
    const got = matches[i];
    if (!got) return;
    for (const f of ["id", "condition", "severity"]) if (same(got[f], want[f])) fields[f].right++;
    if (noteOverlap(got.note, want.note) >= NOTE_PASS) fields.note.right++;
  });
  const tagsFound = expected.filter((want) => heard.some((got) => same(got.id, want.id))).length;
  const right = FIELDS.reduce((sum, f) => sum + fields[f].right, 0);
  const total = expected.length * FIELDS.length;
  return { tags: { found: tagsFound, expected: expected.length }, fields, overall: { right, total } };
}

const percent = ({ right, total }) => (total ? `${Math.round((100 * right) / total)}%` : "0%");

// Short strings for display.
export function summarize(score) {
  return {
    tags: `${score.tags.found} of ${score.tags.expected}`,
    fieldAccuracy: percent(score.overall),
    byField: Object.fromEntries(FIELDS.map((f) => [f, percent(score.fields[f])])),
  };
}
