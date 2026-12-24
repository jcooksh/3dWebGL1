// Runs on the audio thread and passes the microphone's sound on in small pieces.
class Tap extends AudioWorkletProcessor {
  constructor() { super(); this.piece = new Float32Array(2048); this.filled = 0; }
  process([input]) {
    const sound = input[0];
    if (!sound) return true;
    for (let from = 0; from < sound.length; ) {
      const take = Math.min(sound.length - from, this.piece.length - this.filled);
      this.piece.set(sound.subarray(from, from + take), this.filled);
      this.filled += take; from += take;
      if (this.filled === this.piece.length) { this.port.postMessage(this.piece, [this.piece.buffer]); this.piece = new Float32Array(2048); this.filled = 0; }
    }
    return true;
  }
}
registerProcessor('tap', Tap);
