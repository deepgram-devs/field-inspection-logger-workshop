// Deepgram accepts up to 100 keyterms and about 500 tokens in total. This keeps the list tidy and shows how much room is left.
export const MAX_TERMS = 100;
export const MAX_TOKENS = 500;

export function parseKeyterms(text) {
  const seen = new Set();
  const terms = [];
  for (const raw of text.split("\n")) {
    const term = raw.trim();
    if (!term || term.startsWith("#") || seen.has(term.toLowerCase())) continue;
    seen.add(term.toLowerCase());
    terms.push(term);
  }
  return terms;
}

// A rough guess, kept on the high side: about one token for every three characters.
export function estimateTokens(terms) {
  return terms.reduce((sum, term) => sum + Math.ceil(term.length / 3), 0);
}

export function checkKeyterms(terms) {
  const tokens = estimateTokens(terms);
  if (terms.length > MAX_TERMS) return { ok: false, tokens, message: `${terms.length} terms is over the limit of ${MAX_TERMS}.` };
  if (tokens > MAX_TOKENS) return { ok: false, tokens, message: `About ${tokens} tokens is over the limit of ${MAX_TOKENS}.` };
  return { ok: true, tokens, message: `${terms.length} ${terms.length === 1 ? "term" : "terms"}, about ${tokens} of ${MAX_TOKENS} tokens.` };
}
