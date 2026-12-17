// Public-domain carol, with a celesta voice and broken-chord accompaniment.
const verse = "G..FE.D.C.D.E.C.DEF.DE.DC.B.C...";
const tune =
  verse +
  verse +
  "D..EF.D.E..FG.D.EFGAX.A.G.F.E.D." +
  "G..FE.D.C.D.E.C.A.A.G.F.E.D.C...";
const notes: Record<string, number> = {
  C: 523,
  D: 587,
  E: 659,
  F: 698,
  G: 784,
  A: 880,
  B: 494,
  X: 988,
};
export class Score {
  ctx = new AudioContext();
  timer = 0;
  voice(
    hz: number,
    duration: number,
    volume: number,
    delay = 0,
    end = hz,
    wave: OscillatorType = "sine",
  ) {
    const a = this.ctx,
      t = a.currentTime + delay,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = wave;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(end, t + duration);
    g.gain.setValueAtTime(0.00001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.00001, t + duration);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + duration + 0.01);
  }
  bell(h: number, d = 0) {
    this.voice(h, 1.75, 0.062, d);
    this.voice(h * 2.006, 0.85, 0.017, d);
    this.voice(h * 3.99, 0.26, 0.007, d);
  }
  play(stage: number) {
    clearInterval(this.timer);
    void this.ctx.resume().catch(() => {});

    if (stage === 2)
      [392, 523, 659, 784, 1046, 1318, 1568].forEach((n, i) =>
        this.bell(n, i * 0.115),
      );
    if (stage === 1) return;
    let i = 0,
      next = this.ctx.currentTime + (stage === 2 ? 1.7 : 0);
    const tick = () => {
      while (next < this.ctx.currentTime + 0.14) {
        let d = Math.max(0, next - this.ctx.currentTime),
          h = notes[tune[i]];
        if (h) this.bell(h, d);
        const root = [131, 131, 196, 131, 175, 196, 131, 131][
          Math.floor(i / 4) % 8
        ];
        if (i % 2 === 0) this.voice(root * (i % 4 ? 1.5 : 1), 1.7, 0.041, d);
        next += 0.196;
        i = (i + 1) % tune.length;
      }
    };
    tick();
    this.timer = window.setInterval(tick, 70);
  }
  ignite() {
    this.voice(205, 0.42, 0.19, 0, 36, "triangle");
    for (let i = 0; i < 9; i++) {
      const d = 0.15 + i * 0.21 - i * i * 0.009;
      this.voice(440 + i * 69, 0.09, 0.05, d, 120, "triangle");
    }
    this.voice(55, 2.25, 0.11, 0.12, 730, "triangle");
    this.voice(82, 2, 0.08, 0.25, 1095);
    [392, 523, 659, 784, 1046, 1568].forEach((n, i) =>
      this.bell(n, 1.15 + i * 0.076),
    );
    this.voice(156, 1.1, 0.18, 1.72, 28, "triangle");
  }
  stop() {
    clearInterval(this.timer);
    this.ctx.close();
  }
  cue(seconds: number, previous: number) {
    const at = (s: number) => seconds >= s && previous < s;
    for (let s of [0, 1.55, 5, 7, 11, 14, 18, 21, 24, 27, 31])
      if (at(s)) this.voice(215, 0.85, 0.16, 0, 38, "triangle");
    for (let i = 0; i < 10; i++)
      if (at(5 + i * 0.2)) this.voice(810 + i * 75, 0.13, 0.055, 0, 300);
    for (let s of [7, 14, 24])
      if (at(s)) this.voice(65, 2.9, 0.072, 0, 860, "triangle");
    for (let s of [11, 11.7, 12.4, 13.1])
      if (at(s)) this.voice(1690, 0.52, 0.045, 0, 145);
    if (seconds < 27 && Math.floor(seconds * 4) !== Math.floor(previous * 4)) {
      const n = Math.floor(seconds * 4);
      const h = [147, 220, 294, 349, 440, 349, 294, 220][n % 8];
      this.voice(h, 0.47, 0.045, 0, h, "triangle");
      if (n % 4 === 0) this.voice(73, 0.8, 0.09);
      if (n % 3 === 0) this.voice(h * 4, 0.41, 0.019);
    }
    for (let s of [27, 28, 29])
      if (at(s)) {
        this.voice(76, 1, 0.16);
        this.bell(523 + (s - 27) * 130);
      }
    if (at(30)) this.voice(95, 1.8, 0.13, 0, 1460, "triangle");
  }
}
