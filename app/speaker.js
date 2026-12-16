// Both Live APIs stream little-endian mono PCM16 at 24 kHz. Keep a single
// monotonic schedule, clearing it immediately on interruption or Stop.
class ReplyAudio {
  constructor(create = () => new AudioContext({ sampleRate: 24000 })) {
    this.create = create;
    this.nodes = new Set();
    this.next = 0;
  }
  play(encoded) {
    if (
      typeof encoded !== "string" ||
      !encoded.length ||
      encoded.length > 2000000
    )
      return;
    const bytes = atob(encoded);
    if (!bytes.length || bytes.length % 2) return;
    const ctx = (this.ctx ??= this.create());
    if (ctx.state === "suspended") ctx.resume().catch(() => this.stop());
    if (this.next - ctx.currentTime > 60)
      throw Error("Voice playback queue is full.");
    const buffer = ctx.createBuffer(1, bytes.length / 2, 24000);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const raw = bytes.charCodeAt(2 * i) | (bytes.charCodeAt(2 * i + 1) << 8);
      samples[i] = ((raw << 16) >> 16) / 32768;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    this.nodes.add(source);
    source.onended = () => {
      this.nodes.delete(source);
      source.disconnect();
      this.change?.(this.nodes.size > 0);
    };
    const start = Math.max(this.next, ctx.currentTime + 0.025);
    source.start(start);
    this.next = start + buffer.duration;
    this.change?.(true);
  }
  stop() {
    for (const n of this.nodes) {
      n.onended = null;
      n.stop();
      n.disconnect();
    }
    this.nodes.clear();
    this.next = 0;
    this.change?.(false);
  }
}
if (typeof module !== "undefined") module.exports = ReplyAudio;
