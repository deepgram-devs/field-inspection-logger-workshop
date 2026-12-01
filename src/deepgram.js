// Builds the Deepgram connection address. Everything about "which model, which settings" lives here.
export const DEFAULT_BASE = "wss://api.deepgram.com";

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
  throw new Error(`Unknown engine: ${engine}`);
}
