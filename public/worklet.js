// Runs on the audio thread. It copies each block of mic audio and hands it to the page.
class MicTap extends AudioWorkletProcessor {
  process(inputs) {
    const channel = inputs[0][0];
    if (channel) this.port.postMessage(channel.slice());
    return true;
  }
}
registerProcessor("mic-tap", MicTap);
