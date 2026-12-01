// Keeps the words on screen. "Final" words are settled. "Interim" words are Deepgram's current guess and may change.
export function emptyTranscript() {
  return { finals: [], interim: "" };
}

export function applyNova(state, message) {
  if (message.type !== "Results") return state;
  const text = message.channel?.alternatives?.[0]?.transcript ?? "";
  if (message.is_final) {
    return text ? { finals: [...state.finals, text], interim: "" } : { ...state, interim: "" };
  }
  return { ...state, interim: text };
}

// Everything heard so far, as one piece of text.
export function fullText(state) {
  return [...state.finals, state.interim].filter(Boolean).join(" ");
}
