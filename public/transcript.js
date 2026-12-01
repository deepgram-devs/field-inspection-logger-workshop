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

// Flux works in turns. A turn is one stretch of speech, and Flux tells us when it ends.
// StartOfTurn, Update and TurnResumed carry the words so far. EndOfTurn means the person has finished.
// Returns the new state, plus the finished words if this message ended a turn.
export function applyFlux(state, message) {
  switch (message.event) {
    case "StartOfTurn":
    case "Update":
    case "TurnResumed":
    case "EagerEndOfTurn":
      return { state: { transcript: message.transcript ?? "" }, ended: null };
    case "EndOfTurn": {
      const text = (message.transcript ?? state.transcript ?? "").trim();
      return { state: { transcript: "" }, ended: text || null };
    }
    default:
      return { state, ended: null };
  }
}
