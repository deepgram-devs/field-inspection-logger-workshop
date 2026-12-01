// Plays a recorded clip into the same place the microphone sends its audio.
// The audio goes out in 80 ms chunks (1280 samples, 2560 bytes), one chunk every 80 ms, like a person talking in real time.

export const CHUNK_MS = 80;

// Cuts samples into 80 ms chunks and adds silence at the end so the last turn has time to finish.
export function toChunks(samples, { sampleRate = 16000, chunkMs = CHUNK_MS, trailingSilenceMs = 2000 } = {}) {
  const per = Math.round((sampleRate * chunkMs) / 1000);
  const total = samples.length + Math.round((sampleRate * trailingSilenceMs) / 1000);
  const chunks = [];
  for (let start = 0; start < total; start += per) {
    const chunk = new Int16Array(per); // starts as silence
    chunk.set(samples.subarray(start, Math.min(start + per, samples.length)));
    chunks.push(chunk);
  }
  return chunks;
}

const realClock = {
  now: () => performance.now(),
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};

// Calls onChunk for every chunk at real-time pace. Each chunk has a due time (start + n * 80 ms),
// so a slow timer in one step does not push all the later chunks back.
// Resolves with true when the clip finished, or false if signal.aborted stopped it.
export async function playClip(samples, onChunk, { clock = realClock, signal, onProgress, ...options } = {}) {
  const chunks = toChunks(samples, options);
  const chunkMs = options.chunkMs ?? CHUNK_MS;
  const begin = clock.now();
  for (let i = 0; i < chunks.length; i++) {
    const wait = begin + i * chunkMs - clock.now();
    if (wait > 0) await clock.sleep(wait);
    if (signal?.aborted) return false;
    onChunk(chunks[i]);
    onProgress?.((i + 1) / chunks.length);
  }
  return true;
}
