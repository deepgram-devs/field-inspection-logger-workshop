// Reads and writes WAV files. A WAV file is a short header followed by the audio samples.
// The header is not always 44 bytes (some tools add extra chunks), so we walk the chunks to find "fmt " and "data".

const text = (view, offset, length) => String.fromCharCode(...new Uint8Array(view.buffer, view.byteOffset + offset, length));

// Returns { sampleRate, channels, samples } where samples is an Int16Array.
// Only 16-bit PCM is accepted, which is what the rest of the app sends to Deepgram.
export function parseWav(input) {
  const bytes = input instanceof ArrayBuffer ? new Uint8Array(input) : input;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 12 || text(view, 0, 4) !== "RIFF" || text(view, 8, 4) !== "WAVE") {
    throw new Error("This is not a WAV file.");
  }
  let format = null;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const id = text(view, offset, 4);
    const declared = view.getUint32(offset + 4, true);
    const start = offset + 8;
    if (id === "fmt ") {
      format = {
        audioFormat: view.getUint16(start, true),
        channels: view.getUint16(start + 2, true),
        sampleRate: view.getUint32(start + 4, true),
        bitsPerSample: view.getUint16(start + 14, true),
      };
    } else if (id === "data") {
      if (!format) throw new Error("The WAV file has no fmt chunk before its data.");
      if (format.bitsPerSample !== 16 || ![1, 0xfffe].includes(format.audioFormat)) {
        throw new Error("Only 16-bit PCM WAV files are supported.");
      }
      // Streaming tools write a placeholder size. When the size runs past the end of the file, use the rest of the file.
      const size = Math.min(declared, bytes.length - start);
      const samples = new Int16Array(Math.floor(size / 2));
      for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(start + i * 2, true);
      return { sampleRate: format.sampleRate, channels: format.channels, samples };
    }
    offset = start + declared + (declared % 2); // chunks are padded to an even length
  }
  throw new Error("The WAV file has no data chunk.");
}

// Builds a mono 16-bit WAV file with a plain 44-byte header.
export function encodeWav(samples, sampleRate = 16000) {
  const out = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(out.buffer);
  const put = (offset, s) => [...s].forEach((c, i) => (out[offset + i] = c.charCodeAt(0)));
  put(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  put(8, "WAVE");
  put(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  put(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((s, i) => view.setInt16(44 + i * 2, s, true));
  return out;
}
