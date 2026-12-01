// Builds the Deepgram connection address. Everything about "which model, which settings" lives here.
export const DEFAULT_BASE = "wss://api.deepgram.com";

// Flux decides for itself when a person has finished a turn. These two settings control how patient it is.
//   eot_threshold: how sure Flux must be that the turn is over (0.5 to 1.0). Higher waits longer, and cuts in less.
//   eot_timeout_ms: end the turn after this much silence, whatever the model thinks (500 to 60000).
// Tuned on the sample clip, which has 1.2 second pauses inside some records. At 0.8 Flux ended those records at the pause.
// At 0.9, Flux waits for the silence timeout instead, so a 1.2 second pause is safe and a finished record ends about 1.5 to 2 seconds
// after the last word. Background noise can make the timeout slower, because Flux has to be sure the noise is not speech.
export const FLUX_SETTINGS = { eot_threshold: "0.9", eot_timeout_ms: "1500" };

// keyterms is a list of words or phrases Deepgram should listen harder for. Each one is its own keyterm= setting.
export function buildUrl({ engine = "nova3", base = DEFAULT_BASE, keyterms = [], flux = FLUX_SETTINGS } = {}) {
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
      ...flux,
    });
    for (const term of keyterms) params.append("keyterm", term);
    return `${base}/v2/listen?${params}`;
  }
  throw new Error(`Unknown engine: ${engine}`);
}
