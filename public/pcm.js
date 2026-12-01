// Turns microphone audio into what Deepgram wants: 16,000 samples per second, 16-bit, in 80 ms chunks.
// Browsers record at 44,100 or 48,000 samples per second, so we average groups of samples on the way down.

export function toInt16(sample) {
  const clamped = Math.max(-1, Math.min(1, sample));
  return Math.round(clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff);
}

export class Downsampler {
  constructor(inputRate, outputRate = 16000, chunkMs = 80) {
    this.ratio = inputRate / outputRate;
    this.chunkSamples = Math.round((outputRate * chunkMs) / 1000); // 1280 for 80 ms at 16 kHz
    this.input = new Float32Array(0);
    this.position = 0;
    this.pending = [];
  }

  // Give it a block of mic audio (floats between -1 and 1). It returns zero or more finished chunks.
  push(block) {
    const merged = new Float32Array(this.input.length + block.length);
    merged.set(this.input);
    merged.set(block, this.input.length);
    this.input = merged;

    while (this.position + this.ratio <= this.input.length) {
      const start = Math.floor(this.position);
      const end = Math.max(start + 1, Math.floor(this.position + this.ratio));
      let sum = 0;
      for (let i = start; i < end; i++) sum += this.input[i];
      this.pending.push(toInt16(sum / (end - start)));
      this.position += this.ratio;
    }
    const used = Math.floor(this.position);
    this.input = this.input.slice(used);
    this.position -= used;

    const chunks = [];
    while (this.pending.length >= this.chunkSamples) {
      chunks.push(Int16Array.from(this.pending.splice(0, this.chunkSamples)));
    }
    return chunks;
  }
}
