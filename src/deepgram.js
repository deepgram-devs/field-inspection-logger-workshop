// Builds the Deepgram connection address. Everything about "which model, which settings" lives here.
export const DEFAULT_BASE = "wss://api.deepgram.com";

// Flux decides for itself when a person has finished a turn. These two settings control how patient it is.
//   eot_threshold: how sure Flux must be that the turn is over (0.5 to 1.0). Higher waits longer, and cuts in less.
//   eot_timeout_ms: end the turn after this much silence, whatever the model thinks (500 to 60000).
export const FLUX_SETTINGS = { eot_threshold: "0.8", eot_timeout_ms: "3000" };

// keyterms is a list of words or phrases Deepgram should listen harder for. Each one is its own keyterm= setting.
export function buildUrl({ engine = "nova3", base = DEFAULT_BASE, keyterms = [] } = {}) {
  if (engine === "nova3") {
    const params = new URLSearchParams({
      model: "nova-3",
      encoding: "linear16",
      sample_rate: "16000",
      channels: "1",
      interim_results: "true",
      smart_format: "true",
    });
    for (const term of keyterms) params.append("keyterm", term);
    return `${base}/v1/listen?${params}`;
  }
  if (engine === "flux") {
    // Flux lives at /v2/listen and uses its own model names. There is no language or smart_format setting.
    const params = new URLSearchParams({
      model: "flux-general-en",
      encoding: "linear16",
      sample_rate: "16000",
      ...FLUX_SETTINGS,
    });
    for (const term of keyterms) params.append("keyterm", term);
    return `${base}/v2/listen?${params}`;
  }
  throw new Error(`Unknown engine: ${engine}`);
}
