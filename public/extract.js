// Fills in the inspection record from the words. No AI model, just plain rules, so it behaves the same every time.
//
// The inspector says it like this:
//   "Pump P-101. Condition corroded. Severity high. Note seal weeping at the flange."
// The rules also cope with some variation ("pump one oh one is leaking, high severity").

const DIGITS = { zero: "0", oh: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9" };
const DIGIT_WORDS = Object.keys(DIGITS).join("|");
const DIGIT_RUN = new RegExp(`\\b(?:${DIGIT_WORDS})(?:[\\s-]+(?:${DIGIT_WORDS}))+\\b`, "gi");

// "one oh one" -> "101". A run of only "oh" words is left alone.
export function spokenDigits(text) {
  return text.replace(DIGIT_RUN, (run) => {
    const digits = run.split(/[\s-]+/).map((w) => DIGITS[w.toLowerCase()]);
    return digits.every((d) => d === "0") ? run : digits.join("");
  });
}

// Learns what a tag looks like from the keyterm list: "Pump P-101" tells us that P is a tag prefix and "pump" means P.
export function buildTagVocabulary(keyterms) {
  const prefixes = new Set();
  const words = new Map();
  const tags = new Set(); // whole tags from the list, like "PSV-12B"
  for (const term of keyterms) {
    const match = term.match(/^(.*?)\s*\b([A-Za-z]{1,4})-?(\d+[A-Za-z]?)$/);
    if (!match) continue;
    const prefix = match[2].toUpperCase();
    prefixes.add(prefix);
    tags.add(`${prefix}-${match[3].toUpperCase()}`);
    const name = match[1].trim().toLowerCase();
    if (name) words.set(name, prefix);
  }
  return { prefixes, words, tags };
}

const CONDITIONS = [
  ["corroded", /corrod|corrosion|rust/i],
  ["leaking", /leak|weep|drip/i],
  ["cracked", /crack/i],
  ["vibrating", /vibrat/i],
  ["worn", /\bworn\b|\bwear\b/i],
  ["loose", /loose/i],
  ["overheating", /overheat|running hot|too hot/i],
  ["damaged", /damag|dent/i],
  ["fouled", /foul|blocked|plugged/i],
  ["normal", /\bnormal\b|good condition|no issues|all clear|\bfine\b/i],
];

const SEVERITIES = [
  ["critical", /critical|urgent/i],
  ["high", /\bhigh\b|\bmajor\b/i],
  ["medium", /medium|moderate/i],
  ["low", /\blow\b|\bminor\b/i],
];

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Speech to text often writes a tag with spaces ("H X 204", "T K 45"), so the letters of a prefix may be apart.
const spaced = (prefix) => [...prefix].map(escape).join("[\\s-]?");
const ONE_DIGIT = { zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9" };

function findId(rawText, vocabulary) {
  const prefixes = [...vocabulary.prefixes].sort((a, b) => b.length - a.length);
  const names = [...vocabulary.words.keys()].sort((a, b) => b.length - a.length);
  const starts = [...prefixes.map(spaced), ...names.map((n) => escape(n).replace(/\s+/g, "\\s+"))];

  // "B seven" and "boiler seven" have a single spoken digit, which spokenDigits leaves alone. After a tag start it is safe to convert.
  let text = rawText;
  if (starts.length) {
    const single = new RegExp(`\\b(${starts.join("|")})[\\s-]+(${Object.keys(ONE_DIGIT).join("|")})\\b`, "gi");
    text = text.replace(single, (_, start, digit) => `${start} ${ONE_DIGIT[digit.toLowerCase()]}`);
  }

  // A spoken letter after the number ("PSV 12 B") only counts when that exact tag is in the keyterm list.
  const withSuffix = (prefix, number, after) => {
    if (/[A-Za-z]$/.test(number)) return `${prefix}-${number.toUpperCase()}`;
    const next = after.match(/^\s+([A-Za-z])\b/);
    const longer = next && `${prefix}-${number}${next[1]}`.toUpperCase();
    return longer && vocabulary.tags.has(longer) ? longer : `${prefix}-${number}`;
  };

  if (prefixes.length) {
    const tag = new RegExp(`\\b(${prefixes.map(spaced).join("|")})[\\s-]*(\\d{1,4}[A-Za-z]?)\\b`, "i");
    const m = text.match(tag);
    if (m) return withSuffix(m[1].replace(/[\s-]/g, "").toUpperCase(), m[2], text.slice(m.index + m[0].length));
  }
  // "pump 101" with no letter tag: use the name from the keyterm list.
  if (names.length) {
    const named = new RegExp(`\\b(${names.map((n) => escape(n).replace(/\s+/g, "\\s+")).join("|")})\\s+(\\d{1,4}[A-Za-z]?)\\b`, "i");
    const m = text.match(named);
    if (m) return withSuffix(vocabulary.words.get(m[1].toLowerCase().replace(/\s+/g, " ")), m[2], text.slice(m.index + m[0].length));
  }
  return "";
}

function firstMatch(list, text) {
  for (const [label, pattern] of list) if (pattern.test(text)) return label;
  return "";
}

export function extractRecord(rawText, vocabulary) {
  const text = spokenDigits(rawText);
  // Everything after the word "note" is the free-text note. Condition and severity are only read from before it.
  const split = text.match(/\bnotes?\b\s*[:,.\-]?\s*/i);
  const head = split ? text.slice(0, split.index) : text;
  const note = split ? text.slice(split.index + split[0].length).trim() : text.trim();

  const explicit = head.match(/\bseverity\b\s*(?:is|of|:)?\s*(\w+)/i);
  const severity = (explicit && firstMatch(SEVERITIES, explicit[1])) || firstMatch(SEVERITIES, head);

  const stated = head.match(/\bcondition\b\s*(?:is|:)?\s*([^.,;]+)/i);
  const condition = (stated && firstMatch(CONDITIONS, stated[1])) || firstMatch(CONDITIONS, head);

  return { id: findId(head, vocabulary), condition, severity, note };
}

export const FIELDS = ["id", "condition", "severity", "note"];
export const isComplete = (record) => Boolean(record.id && record.condition && record.severity);
export const emptyRecord = () => ({ id: "", condition: "", severity: "", note: "" });
