// Builds the Deepgram connection address. Everything about "which model, which settings" lives here.
export const DEFAULT_BASE = "wss://api.deepgram.com";

export function buildUrl({ engine = "nova3", base = DEFAULT_BASE } = {}) {
  if (engine === "nova3") {
    const params = new URLSearchParams({
      model: "nova-3",
      encoding: "linear16",
      sample_rate: "16000",
      channels: "1",
      interim_results: "true",
      smart_format: "true",
    });
    return `${base}/v1/listen?${params}`;
  }
  throw new Error(`Unknown engine: ${engine}`);
}
