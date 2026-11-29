// Every sound is synthesised with WebAudio: no audio files, nothing fetched.
// The context is created lazily on the first gesture; every call is best-effort
// so the game still runs where audio is unavailable (for example headless).

const MUSIC_BPM = 116;
// One bar of bass notes (Hz, 0 = rest), A minor.
const BASS_LINE = [55, 0, 55, 65.41, 55, 0, 49, 58.27, 55, 0, 55, 65.41, 73.42, 0, 65.41, 58.27];

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.nextNoteTime = 0;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return true;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return false;
      this.ctx = new Ctor();
      // One master gain keeps music and effects balanced together.
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.9;
      this.master.connect(this.ctx.destination);
      return true;
    } catch {
      this.ctx = null;
      return false;
    }
  }

  toneAt(freq, dur, type, vol, at, slideTo) {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, at);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), at + dur);
      gain.gain.setValueAtTime(vol, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
      osc.connect(gain).connect(this.master ?? this.ctx.destination);
      osc.start(at);
      osc.stop(at + dur + 0.02);
    } catch {
      // Sound is best-effort; a failed note never stops the game.
    }
  }

  noiseAt(dur, vol, cutoff, at) {
    if (!this.ctx) return;
    try {
      const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + dur);
      src.connect(filter).connect(gain).connect(this.master ?? this.ctx.destination);
      src.start(at);
    } catch {
      // Sound is best-effort; a failed note never stops the game.
    }
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx) return;
    this.toneAt(freq, dur, type, vol, this.ctx.currentTime, slideTo);
  }

  noise(dur, vol, cutoff) {
    if (!this.ctx) return;
    this.noiseAt(dur, vol, cutoff, this.ctx.currentTime);
  }

  punch() {
    this.noise(0.09, 0.5, 900);
    this.tone(160, 0.1, 'sine', 0.5, 60);
  }

  heavyHit() {
    this.noise(0.16, 0.6, 600);
    this.tone(110, 0.18, 'sine', 0.6, 45);
  }

  blockHit() {
    this.tone(720, 0.07, 'square', 0.18, 420);
    this.noise(0.05, 0.2, 3200);
  }

  swing() {
    this.noise(0.08, 0.15, 1800);
  }

  jump() {
    this.tone(280, 0.16, 'sine', 0.16, 620);
  }

  bell() {
    this.tone(880, 0.5, 'triangle', 0.3);
    this.tone(1318, 0.4, 'triangle', 0.18);
  }

  ko() {
    this.noise(0.5, 0.7, 400);
    this.tone(70, 0.5, 'sine', 0.7, 30);
  }

  select() {
    this.tone(660, 0.08, 'square', 0.15);
    this.tone(990, 0.1, 'square', 0.15);
  }

  startMusic() {
    if (!this.ensure() || this.musicTimer !== null) return;
    this.musicStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;
    const stepDur = 60 / MUSIC_BPM / 2;
    this.musicTimer = window.setInterval(() => this.scheduleMusic(stepDur), 40);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  scheduleMusic(stepDur) {
    if (!this.ctx) return;
    while (this.nextNoteTime < this.ctx.currentTime + 0.12) {
      const step = this.musicStep % 16;
      const at = this.nextNoteTime;
      if (step % 4 === 0) this.toneAt(120, 0.12, 'sine', 0.5, at, 40);
      if (step % 2 === 1) this.noiseAt(0.03, 0.08, 6000, at);
      const bass = BASS_LINE[step];
      if (bass) this.toneAt(bass, stepDur * 1.8, 'triangle', 0.16, at);
      this.musicStep += 1;
      this.nextNoteTime += stepDur;
    }
  }
}
