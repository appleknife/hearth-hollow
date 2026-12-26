// ---------- A tiny all-synthesised music box & sound garden (no external files) ----------
class CozyAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.timer = null;
    this.step = 0;
    this.muted = false;
    this.volume = 0.72;
  }
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.52;
      this.musicBus.connect(this.master);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.7;
      this.sfxBus.connect(this.master);
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      this.timer = setInterval(() => this.musicStep(), 470);
    } catch (_) { this.ctx = null; }
  }
  setMuted(m) {
    this.muted = !!m;
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.08);
  }
  tone(freq, at, dur, opt = {}) {
    if (!this.ctx) return;
    try {
      const o = this.ctx.createOscillator();
      const gn = this.ctx.createGain();
      o.type = opt.type || 'sine';
      o.frequency.setValueAtTime(freq, at);
      if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, at + dur);
      if (opt.detune) o.detune.value = opt.detune;
      const peak = opt.gain == null ? 0.08 : opt.gain;
      gn.gain.setValueAtTime(0.0001, at);
      gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + (opt.attack || 0.012));
      gn.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      if (opt.pan != null && this.ctx.createStereoPanner) {
        const p = this.ctx.createStereoPanner();
        p.pan.setValueAtTime(opt.pan, at);
        o.connect(gn); gn.connect(p); p.connect(opt.bus || this.musicBus);
      } else {
        o.connect(gn); gn.connect(opt.bus || this.musicBus);
      }
      o.start(at); o.stop(at + dur + 0.04);
    } catch (_) {}
  }
  bell(freq, at, gain = 0.065, dur = 0.9, bus = null, pan = 0.08) {
    const b = bus || this.sfxBus;
    this.tone(freq, at, dur, { type: 'sine', gain, bus: b, pan, attack: 0.006 });
    this.tone(freq * 2.01, at, dur * 0.65, { type: 'sine', gain: gain * 0.31, bus: b, pan, attack: 0.006 });
    this.tone(freq * 3.02, at, dur * 0.4, { type: 'triangle', gain: gain * 0.12, bus: b, pan, attack: 0.006 });
  }
  noise(dur = 0.13, gain = 0.055, cutoff = 1800, at = null) {
    if (!this.ctx) return;
    try {
      const t = at == null ? this.ctx.currentTime : at;
      if (!this._noise) {
        const buf = this.ctx.createBuffer(1, Math.max(1, Math.floor(this.ctx.sampleRate * 0.2)), this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        this._noise = buf;
      }
      const s = this.ctx.createBufferSource(); s.buffer = this._noise;
      const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = cutoff; f.Q.value = 0.7;
      const gn = this.ctx.createGain();
      gn.gain.setValueAtTime(gain, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f); f.connect(gn); gn.connect(this.sfxBus);
      s.start(t); s.stop(t + dur + 0.02);
    } catch (_) {}
  }
  musicStep() {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;
    const t = this.ctx.currentTime + 0.03;
    // Slow celesta-like waltz, D major colours, never louder than the shopbell.
    const chords = [
      { bass: 146.83, tones: [293.66, 369.99, 440, 587.33, 659.25] },   // Dmaj colour
      { bass: 123.47, tones: [246.94, 369.99, 440, 587.33, 739.99] },    // Bm7 colour
      { bass: 98.00,  tones: [246.94, 293.66, 369.99, 493.88, 587.33] }, // Gmaj colour
      { bass: 110.00, tones: [293.66, 369.99, 440, 493.88, 659.25] }     // A colours
    ];
    const bar = Math.floor(this.step / 8) % chords.length;
    const pos = this.step % 8;
    const ch = chords[bar];
    if (pos === 0) {
      this.tone(ch.bass, t, 2.4, { type: 'triangle', gain: 0.032, bus: this.musicBus, attack: 0.09 });
      this.tone(ch.bass * 2, t + 0.04, 1.95, { type: 'sine', gain: 0.014, bus: this.musicBus, attack: 0.12 });
    }
    const patterns = [0, 2, 4, 3, 2, 4, 5, 2];
    const pat = patterns[(bar * 3 + 1) % patterns.length];
    if (pos === 1 || pos === 3 || pos === 4 || pos === 6) {
      const n = ch.tones[pat];
      this.bell(n, t, 0.034, 0.75 + (pos % 3 === 0 ? 0.18 : 0), this.musicBus, (this.step % 3 - 1) * 0.28);
    }
    if ((pos === 2 && bar % 2 === 0) || pos === 5 || (pos === 7 && bar === 2)) {
      const n = ch.tones[(pat + pos + bar) % ch.tones.length];
      this.tone(n * 2, t + 0.024, 0.45, { type: 'sine', gain: 0.019, bus: this.musicBus, pan: 0.25 });
    }
    if (pos === 6) {
      const n = ch.tones[(pat + 2) % ch.tones.length];
      this.bell(n * 2, t + 0.08, 0.014, 0.55, this.musicBus, -0.3);
    }
    this.step++;
  }
  // ---- named sound effects ----
  doorBell() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; this.bell(1174.66, t, 0.06, 0.85, null, -0.12); this.bell(1479.98, t + 0.11, 0.045, 0.95, null, 0.15); }
  coin(up = 0) { if (!this.ctx) return; const t = this.ctx.currentTime + 0.005; const base = 1318.5 * (1 + (Math.random() - 0.5) * 0.06) * Math.pow(1.06, up || 0); this.bell(base, t, 0.052, 0.24, null, 0.2); this.bell(base * 1.335, t + 0.065, 0.049, 0.32, null, 0.12); }
  happy() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; [659.25, 783.99, 987.77, 1174.66, 1318.5].forEach((f, i) => this.bell(f, t + i * 0.064, 0.057 - i * 0.004, 0.55 + i * 0.06, null, (i % 2 ? 0.18 : -0.1))); }
  delight() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; [783.99, 987.77, 1174.66, 1479.98, 1760, 1975.53].forEach((f, i) => this.bell(f, t + i * 0.052, 0.06, 0.65, null, (i % 3 - 1) * 0.2)); if (this.ctx.createOscillator) this.tone(1568, t + 0.02, 1.1, { type: 'sine', gain: 0.028, bus: this.sfxBus, attack: 0.05, pan: 0.15 }); }
  paper() { if (!this.ctx) return; const t = this.ctx.currentTime; this.noise(0.12, 0.07, 2100, t); this.noise(0.08, 0.045, 3200, t + 0.06); this.tone(220, t, 0.16, { type: 'triangle', gain: 0.04, bus: this.sfxBus }); }
  bellClose() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; this.bell(880, t, 0.06, 1.3, null, 0); this.bell(659.25, t + 0.22, 0.055, 1.5, null, 0); this.bell(523.25, t + 0.52, 0.034, 1.7, null, 0.05); }
  upgrade() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; [369.99, 440, 587.33, 739.99, 880].forEach((f, i) => { this.bell(f, t + i * 0.09, 0.062, 1.2, null, 0); this.tone(f / 2, t + i * 0.09, 0.8, { type: 'triangle', gain: 0.032, bus: this.sfxBus }); }); }
  purr() { if (!this.ctx) return; try { const t = this.ctx.currentTime; const o = this.ctx.createOscillator(); const gn = this.ctx.createGain(); const f = this.ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(34, t); o.frequency.linearRampToValueAtTime(39, t + 0.22); o.frequency.linearRampToValueAtTime(32, t + 0.5); f.type = 'lowpass'; f.frequency.value = 190; gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.09, t + 0.05); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.52); o.connect(f); f.connect(gn); gn.connect(this.sfxBus); o.start(t); o.stop(t + 0.56); this.tone(620, t + 0.06, 0.36, { type: 'sine', gain: 0.028, to: 700, bus: this.sfxBus, pan: -0.12 }); } catch (_) {} }
  meow() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; this.tone(720, t, 0.2, { type: 'triangle', gain: 0.042, to: 970, bus: this.sfxBus, attack: 0.02 }); this.tone(970, t + 0.15, 0.28, { type: 'sine', gain: 0.03, to: 660, bus: this.sfxBus, attack: 0.02 }); }
  storyChime() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; [587.33, 739.99, 880, 1174.66].forEach((f, i) => this.bell(f, t + i * 0.13, 0.047, 1.7, null, -0.1 + i * 0.08)); }
  morning() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; [659.25, 880, 1174.66, 1318.5].forEach((f, i) => this.tone(f, t + i * 0.085, 0.5, { type: 'sine', gain: 0.045, bus: this.sfxBus, attack: 0.015 })); }
  parcel() { if (!this.ctx) return; this.paper(); const t = this.ctx.currentTime + 0.08; [987.77, 1318.51, 1567.98, 1975.53].forEach((f, i) => this.bell(f, t + i * 0.07, 0.05, 0.9, null, 0)); }
  softNo() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; this.tone(392, t, 0.15, { type: 'triangle', gain: 0.035, to: 329, bus: this.sfxBus }); this.tone(330, t + 0.1, 0.22, { type: 'sine', gain: 0.024, to: 294, bus: this.sfxBus }); }
  click() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.005; this.tone(520, t, 0.055, { type: 'triangle', gain: 0.034, bus: this.sfxBus, to: 420 }); }
  bargainYes() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; [783.99, 987.77, 1318.51].forEach((f, i) => this.bell(f, t + i * 0.07, 0.052, 0.5, null, -0.08)); this.coin(1); }
  sparkle() { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; [1760, 2349, 2637].forEach((f, i) => this.tone(f, t + i * 0.06, 0.3, { type: 'sine', gain: 0.024, bus: this.sfxBus })); }
}

