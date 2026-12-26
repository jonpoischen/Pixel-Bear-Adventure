/* All sound is synthesised with Web Audio: chip-style effects and an original
 * looping tune for pulse lead, pulse arpeggio, triangle bass and noise drums. */
(function (root) {
  'use strict';
  const PBA = root.PBA;

  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const freq = (n) => {
    const m = /^([A-G])(#?)(\d)$/.exec(n);
    return 440 * Math.pow(2, (SEMI[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12);
  };

  // Each song: bars of 8 eighths written as note:length, plus one chord per bar.
  const SONGS = {
    woods: { bpm: 138, chords: 'C Am F G C Am G C F G Em Am Dm G C G', lead: [ // "Honey for Peppermint"
      'E5:1 G5:1 C6:2 B5:1 G5:1 E5:2', 'A5:1 C6:1 E5:2 D5:1 E5:1 C5:2', 'F5:1 A5:1 C6:2 A5:1 G5:1 F5:2', 'G5:3 D5:1 E5:1 F5:1 G5:2',
      'E5:1 G5:1 C6:2 D6:1 C6:1 G5:2', 'A5:1 G5:1 E5:2 C5:1 D5:1 E5:2', 'F5:1 E5:1 D5:2 G5:1 F5:1 D5:2', 'C5:3 G4:1 C5:2 -:2',
      'A5:2 F5:1 A5:1 C6:3 A5:1', 'B5:2 G5:1 B5:1 D6:3 B5:1', 'G5:2 E5:1 G5:1 B5:2 G5:2', 'A5:1 B5:1 C6:2 A5:2 E5:2',
      'F5:2 D5:1 F5:1 A5:2 F5:2', 'G5:1 A5:1 B5:2 D6:2 B5:2', 'C6:2 G5:1 E5:1 C5:2 E5:2', 'D5:1 E5:1 F5:1 G5:1 A5:1 B5:1 -:2'] },
    map: { bpm: 112, chords: 'C F Dm G C F G C', lead: [
      'C5:1 E5:1 G5:1 E5:1 A5:2 G5:2', 'F5:1 E5:1 D5:1 E5:1 C5:4', 'D5:1 F5:1 A5:1 F5:1 B5:2 A5:2', 'G5:4 -:2 G4:2',
      'E5:1 G5:1 C6:2 A5:1 C6:1 G5:2', 'F5:1 A5:1 G5:2 E5:1 D5:1 C5:2', 'D5:2 E5:1 F5:1 G5:2 B4:2', 'C5:4 -:4'] },
    beach: { bpm: 126, chords: 'C F C G C F G C', lead: [
      'G5:3 E5:3 C5:2', 'D5:1 E5:1 F5:1 A5:3 G5:2', 'E5:3 C5:3 G4:2', 'D5:2 F5:1 E5:1 D5:4',
      'G5:3 E5:3 C6:2', 'B5:1 A5:1 G5:1 A5:3 F5:2', 'E5:2 G5:1 E5:1 D5:2 B4:2', 'C5:4 E5:1 G5:1 C6:2'] },
    dusk: { bpm: 106, chords: 'Am F Dm E C F E Am', lead: [
      'A4:2 C5:1 E5:1 A5:3 G5:1', 'F5:2 E5:1 D5:1 E5:4', 'D5:2 F5:1 A5:1 G5:2 F5:2', 'E5:6 B4:2',
      'C5:2 E5:1 G5:1 B5:3 A5:1', 'F5:2 A5:1 C6:1 B5:2 A5:2', 'G#5:2 E5:1 B4:1 D5:2 C5:2', 'A4:6 -:2'] },
    cave: { bpm: 94, soft: true, chords: 'Em Em C D Em Am C B', lead: [
      'E5:2 -:2 B4:2 -:2', 'G5:2 -:1 F#5:1 E5:4', 'C5:2 -:2 E5:2 -:2', 'D5:2 F#5:2 A5:4',
      'E5:2 -:2 B5:2 -:2', 'A5:2 G5:1 F#5:1 G5:4', 'C6:2 B5:2 G5:2 E5:2', 'F#5:4 D#5:4'] },
    snow: { bpm: 120, chords: 'G C D G G Am D G', lead: [
      'D6:1 B5:1 G5:2 A5:1 B5:1 D5:2', 'E5:1 G5:1 C6:2 B5:1 A5:1 G5:2', 'A5:1 F#5:1 D5:2 E5:1 F#5:1 A5:2', 'B5:4 G5:2 D5:2',
      'D6:1 B5:1 G5:2 E6:1 D6:1 B5:2', 'C6:1 A5:1 E5:2 G5:1 A5:1 C6:2', 'B5:2 A5:1 G5:1 F#5:2 A5:2', 'G5:4 -:4'] },
    desert: { bpm: 118, chords: 'E F E Am E F Dm E', lead: [
      'E5:2 F5:1 G#5:1 A5:2 G#5:1 F5:1', 'F5:1 E5:1 F5:1 A5:1 G#5:2 F5:2', 'E5:1 F5:1 E5:1 D5:1 E5:4', 'C5:2 B4:1 C5:1 D5:1 C5:1 B4:1 A4:1',
      'B5:2 A5:1 G#5:1 A5:1 G#5:1 F5:1 E5:1', 'A5:3 G#5:1 F5:2 E5:2', 'F5:1 E5:1 D5:1 C5:1 D5:2 F5:2', 'E5:4 -:2 B4:2'] },
    castle: { bpm: 124, chords: 'Am E Am Dm F E Dm E', lead: [
      'A4:1 C5:1 E5:1 C5:1 A5:2 E5:2', 'G#5:1 E5:1 B4:1 E5:1 G#5:2 -:2', 'A5:1 G#5:1 A5:1 E5:1 C5:2 A4:2', 'D5:1 F5:1 A5:1 F5:1 D6:2 -:2',
      'C6:2 A5:1 F5:1 C6:1 B5:1 A5:2', 'B5:1 G#5:1 E5:1 G#5:1 B5:2 E5:2', 'F5:1 E5:1 D5:1 F5:1 A5:1 G#5:1 A5:1 F5:1', 'E5:3 D#5:1 E5:2 -:2'] },
    space: { bpm: 104, chords: 'C D Em Em F G Am G', lead: [
      'G5:3 C6:1 B5:2 G5:2', 'A5:3 D6:1 F#5:4', 'G5:1 B5:1 E6:3 D6:1 B5:2', 'B5:2 -:2 E5:1 G5:1 B5:2',
      'C6:3 A5:1 F5:2 A5:2', 'D6:3 B5:1 G5:2 B5:2', 'E6:2 D6:1 C6:1 B5:2 A5:2', 'B5:4 -:2 D5:2'] },
    boss: { bpm: 160, chords: 'Am Am Am E F E Dm Am', lead: [
      'A4:1 A4:1 C5:1 A4:1 D5:1 A4:1 D#5:2', 'E5:1 E5:1 D#5:1 D5:1 C5:2 B4:2', 'A4:1 A4:1 C5:1 A4:1 E5:1 A4:1 F5:2', 'E5:1 G5:1 F5:1 E5:1 D5:2 G#4:2',
      'F5:2 A5:1 F5:1 C6:2 A5:2', 'E5:2 G#5:1 E5:1 B5:2 G#5:2', 'A5:1 G5:1 F5:1 E5:1 D5:1 C5:1 B4:1 G#4:1', 'A4:4 E5:2 G#4:2'] },
  };
  const VOICING = {
    C: ['C3', 'G3', 'C4', 'E4', 'G4'], Am: ['A2', 'E3', 'A3', 'C4', 'E4'], F: ['F2', 'C3', 'A3', 'C4', 'F4'], G: ['G2', 'D3', 'B3', 'D4', 'G4'],
    Em: ['E2', 'B2', 'G3', 'B3', 'E4'], Dm: ['D3', 'A3', 'A3', 'D4', 'F4'], E: ['E2', 'B2', 'G#3', 'B3', 'E4'], D: ['D3', 'A3', 'F#3', 'A3', 'D4'], B: ['B2', 'F#3', 'A3', 'B3', 'D#4'],
  };
  /** Turn the written bars into [frequency, length] by eighth-note index. */
  function compile(song) {
    if (song.notes) return song;
    song.notes = []; song.bars = song.chords.split(' ');
    song.lead.forEach((bar, b) => {
      let at = b * 8;
      for (const tok of bar.split(' ')) { const [n, l] = tok.split(':'); if (n !== '-') song.notes[at] = [freq(n), +l]; at += +l; }
    });
    return song;
  }

  class Sound {
    constructor() {
      this.ctx = null;
      this.settings = { music: 6, sfx: 8, muted: false }; // volumes 0-10
      try { Object.assign(this.settings, JSON.parse(localStorage.getItem('pba-sound') || '{}')); } catch (e) { /* storage may be blocked */ }
      this.duck = 1;
      this.playing = false;
    }
    /** Browsers only allow audio after a key press or click. */
    unlock() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const c = (this.ctx = new AC());
        this.master = c.createDynamicsCompressor();
        this.master.connect(c.destination);
        this.musicBus = c.createGain(); this.musicBus.connect(this.master);
        this.sfxBus = c.createGain(); this.sfxBus.connect(this.master);
        this.pulse = [0.25, 0.125].map((duty) => {
          const n = 24, re = new Float32Array(n), im = new Float32Array(n);
          for (let i = 1; i < n; i++) { re[i] = Math.sin(2 * Math.PI * i * duty) / (i * Math.PI); im[i] = (1 - Math.cos(2 * Math.PI * i * duty)) / (i * Math.PI); }
          return c.createPeriodicWave(re, im);
        });
        const len = c.sampleRate, buf = c.createBuffer(1, len, len), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        this.noise = buf;
        this.apply();
      }
      if (this.ctx.state !== 'running') this.ctx.resume(); // 'suspended', or 'interrupted' after a phone call
      if (this.wantMusic && !this.playing) this.startMusic(this.wantMusic);
      if (this.rainAt && !this.rain) this.setRain(this.rainAt);
    }
    apply() {
      try { localStorage.setItem('pba-sound', JSON.stringify(this.settings)); } catch (e) { /* storage may be blocked */ }
      if (!this.ctx) return;
      const s = this.settings, on = s.muted ? 0 : 1, now = this.ctx.currentTime;
      this.musicBus.gain.setTargetAtTime(on * Math.pow(s.music / 10, 1.5) * 0.5 * this.duck, now, 0.04);
      this.sfxBus.gain.setTargetAtTime(on * Math.pow(s.sfx / 10, 1.5) * 0.8, now, 0.02);
    }
    setDuck(v) { if (v !== this.duck) { this.duck = v; this.apply(); } }
    toggleMute() { this.settings.muted = !this.settings.muted; this.apply(); }

    tone(bus, { type = 'square', f, f2, at = 0, len = 0.1, vol = 0.2, attack = 0.004, when }) {
      const c = this.ctx, t = when !== undefined ? when : c.currentTime + at, o = c.createOscillator(), g = c.createGain();
      if (typeof type === 'number') o.setPeriodicWave(this.pulse[type]); else o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0008, t + len);
      o.connect(g).connect(bus);
      o.start(t); o.stop(t + len + 0.02);
    }
    hiss(bus, { at = 0, len = 0.1, vol = 0.2, type = 'highpass', f = 2000, when }) {
      const c = this.ctx, t = when !== undefined ? when : c.currentTime + at;
      const n = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain();
      n.buffer = this.noise; q.type = type; q.frequency.value = f;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0008, t + len);
      n.connect(q).connect(g).connect(bus);
      n.start(t, Math.random() * 0.8); n.stop(t + len + 0.02);
    }

    play(name) {
      if (!this.ctx || this.settings.muted) return;
      const b = this.sfxBus, T = (o) => this.tone(b, o), N = (o) => this.hiss(b, o);
      const seq = (notes, step, o) => notes.forEach((n, i) => T(Object.assign({ f: freq(n), at: i * step }, o)));
      switch (name) {
        case 'grab': T({ type: 'sine', f: 180, f2: 620, len: 0.24, vol: 0.26 }); T({ type: 'triangle', f: 270, f2: 930, at: 0.04, len: 0.22, vol: 0.12 }); break;
        case 'fling': T({ type: 'sine', f: 700, f2: 140, len: 0.2, vol: 0.28 }); N({ len: 0.14, vol: 0.14, type: 'bandpass', f: 1500 }); break;
        case 'forceMiss': T({ type: 'sine', f: 240, f2: 170, len: 0.1, vol: 0.14 }); break;
        case 'turned': T({ type: 1, f: 500, f2: 1500, len: 0.12, vol: 0.18 }); T({ type: 'sine', f: 900, f2: 300, at: 0.05, len: 0.14, vol: 0.16 }); break;
        case 'knock': N({ len: 0.1, vol: 0.24, type: 'lowpass', f: 1400 }); T({ type: 'square', f: 300, f2: 70, len: 0.16, vol: 0.2 }); T({ type: 0, f: 700, f2: 1300, at: 0.06, len: 0.1, vol: 0.12 }); break;
        case 'thump': N({ len: 0.09, vol: 0.2, type: 'lowpass', f: 420 }); T({ type: 'sine', f: 120, f2: 50, len: 0.12, vol: 0.3 }); break;
        case 'charge': T({ type: 'sine', f: 160, f2: 760, len: 0.7, vol: 0.12 }); T({ type: 'triangle', f: 80, f2: 380, len: 0.7, vol: 0.08 }); break;
        case 'charged': T({ type: 'square', f: 990, len: 0.05, vol: 0.09 }); T({ type: 'square', f: 1480, at: 0.05, len: 0.1, vol: 0.09 }); break;
        case 'hurl': T({ type: 'sawtooth', f: 900, f2: 90, len: 0.3, vol: 0.2 }); N({ len: 0.26, vol: 0.24, type: 'bandpass', f: 1100 }); break;
        case 'rune': T({ type: 'sine', f: 520, len: 0.3, vol: 0.18 }); T({ type: 'sine', f: 780, at: 0.08, len: 0.4, vol: 0.14 }); break;
        case 'bull': T({ type: 'square', f: 660, len: 0.07, vol: 0.14 }); T({ type: 'square', f: 880, at: 0.07, len: 0.07, vol: 0.14 }); T({ type: 'square', f: 1320, at: 0.14, len: 0.16, vol: 0.14 }); break;
        case 'smash': N({ len: 0.5, vol: 0.34, type: 'lowpass', f: 900 }); T({ type: 'sine', f: 120, f2: 40, len: 0.4, vol: 0.34 }); break;
        case 'plug': T({ type: 'triangle', f: 440, len: 0.1, vol: 0.2 }); T({ type: 'triangle', f: 660, at: 0.09, len: 0.1, vol: 0.2 }); T({ type: 'triangle', f: 880, at: 0.18, len: 0.28, vol: 0.2 }); break;
        case 'plate': T({ type: 'square', f: 200, len: 0.05, vol: 0.14 }); T({ type: 'square', f: 400, at: 0.06, len: 0.08, vol: 0.14 }); break;
        case 'door': N({ len: 0.4, vol: 0.12, type: 'bandpass', f: 500 }); T({ type: 'sawtooth', f: 70, f2: 160, len: 0.38, vol: 0.1 }); break;
        case 'zap': N({ len: 0.18, vol: 0.18, f: 3000 }); T({ type: 'sawtooth', f: 1400, f2: 120, len: 0.16, vol: 0.12 }); break;
        case 'alarm': for (let i = 0; i < 4; i++) { T({ type: 0, f: 620, at: i * 0.5, len: 0.22, vol: 0.11 }); T({ type: 0, f: 460, at: i * 0.5 + 0.25, len: 0.22, vol: 0.11 }); } break;
        case 'jump': T({ type: 0, f: 260, f2: 560, len: 0.14, vol: 0.2 }); break;
        case 'doubleJump': T({ type: 1, f: 420, f2: 900, len: 0.16, vol: 0.2 }); N({ len: 0.09, vol: 0.05, f: 3500 }); break;
        case 'land': N({ len: 0.06, vol: 0.12, type: 'lowpass', f: 700 }); break;
        case 'step': N({ len: 0.025, vol: 0.035, type: 'bandpass', f: 1400 }); break;
        case 'stomp': T({ type: 'square', f: 340, f2: 90, len: 0.13, vol: 0.2 }); T({ type: 0, f: 520, f2: 1050, at: 0.05, len: 0.12, vol: 0.16 }); N({ len: 0.08, vol: 0.18, type: 'lowpass', f: 1600 }); break;
        case 'letter0': case 'letter1': case 'letter2': case 'letter3': case 'letter4': { // the word climbs a scale
          const n = ['C6', 'D6', 'E6', 'G6', 'A6'][+name[6]];
          T({ type: 0, f: freq(n), len: 0.09, vol: 0.16 }); T({ type: 0, f: freq(n) * 1.5, at: 0.07, len: 0.22, vol: 0.16 }); T({ type: 'triangle', f: freq(n) / 2, len: 0.2, vol: 0.2 }); break;
        }
        case 'pixel': seq(['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'A6', 'C7'], 0.08, { type: 0, len: 0.24, vol: 0.17 }); seq(['C4', 'G4', 'C5'], 0.16, { type: 'triangle', len: 0.3, vol: 0.28 }); break;
        case 'barrel': T({ type: 'triangle', f: 190, f2: 110, len: 0.12, vol: 0.34 }); N({ len: 0.06, vol: 0.12, type: 'lowpass', f: 900 }); break;
        case 'blast': N({ len: 0.26, vol: 0.32, type: 'lowpass', f: 1100 }); T({ type: 'sine', f: 190, f2: 42, len: 0.24, vol: 0.5 }); T({ type: 1, f: 300, f2: 900, at: 0.03, len: 0.22, vol: 0.1 }); break;
        case 'portal': T({ type: 'sine', f: 300, f2: 1300, len: 0.2, vol: 0.22 }); T({ type: 1, f: 450, f2: 1950, len: 0.2, vol: 0.07 }); break;
        case 'portalOut': T({ type: 'sine', f: 1300, f2: 420, at: 0.08, len: 0.2, vol: 0.18 }); break;
        case 'board': T({ type: 'triangle', f: 140, f2: 260, len: 0.22, vol: 0.34 }); N({ len: 0.2, vol: 0.07, type: 'bandpass', f: 700 }); break;
        case 'rumble': N({ len: 0.9, vol: 0.34, type: 'lowpass', f: 220 }); for (let i = 0; i < 5; i++) T({ type: 'sine', f: 62 - i * 3, at: i * 0.15, len: 0.16, vol: 0.4 }); break;
        case 'slam': T({ type: 'sine', f: 120, f2: 40, len: 0.14, vol: 0.4 }); N({ len: 0.09, vol: 0.16, type: 'lowpass', f: 700 }); break;
        case 'crack': for (let i = 0; i < 4; i++) { N({ at: i * 0.13, len: 0.05, vol: 0.2, f: 3000 }); T({ type: 'square', f: 1500 - i * 160, at: i * 0.13, len: 0.03, vol: 0.09 }); } break;
        case 'shatter': N({ len: 0.4, vol: 0.28, f: 3200 }); seq(['E7', 'C7', 'G6', 'D7', 'A6', 'E6'], 0.05, { type: 'sine', len: 0.22, vol: 0.14 }); break;
        case 'ufo': for (let i = 0; i < 9; i++) T({ type: 'sine', f: i & 1 ? 620 : 430, f2: i & 1 ? 430 : 620, at: i * 0.2, len: 0.21, vol: 0.2, attack: 0.02 }); break;
        case 'thunder': N({ len: 1.9, vol: 0.4, type: 'lowpass', f: 190 }); N({ at: 0.1, len: 0.5, vol: 0.2, type: 'lowpass', f: 700 }); for (let i = 0; i < 5; i++) T({ type: 'sine', f: 58 - i * 5, at: i * 0.22, len: 0.3, vol: 0.26 }); break;
        case 'sad': seq(['E5', 'C5', 'A4', 'E4'], 0.24, { type: 0, len: 0.34, vol: 0.16 }); seq(['A2', 'F2'], 0.5, { type: 'triangle', len: 0.6, vol: 0.3 }); break;
        case 'hurt': T({ type: 'sawtooth', f: 420, f2: 110, len: 0.24, vol: 0.2 }); N({ len: 0.1, vol: 0.14, type: 'lowpass', f: 1200 }); break;
        case 'die': seq(['E5', 'D#5', 'D5', 'A4', 'E4'], 0.1, { type: 0, len: 0.18, vol: 0.19 }); break;
        case 'checkpoint': seq(['C5', 'E5', 'G5', 'C6', 'G5', 'C6'], 0.07, { type: 0, len: 0.2, vol: 0.18 }); break;
        case 'win':
          seq(['C5', 'E5', 'G5', 'C6', 'A5', 'C6', 'E6', 'D6', 'E6', 'G6'], 0.13, { type: 0, len: 0.3, vol: 0.18 });
          seq(['C3', 'C3', 'F3', 'F3', 'G3', 'C4'], 0.215, { type: 'triangle', len: 0.3, vol: 0.32 }); break;
        case 'heart': seq(['E5', 'A5', 'C6'], 0.07, { type: 0, len: 0.18, vol: 0.17 }); break;
        case 'spring': T({ type: 0, f: 180, f2: 900, len: 0.22, vol: 0.2 }); T({ type: 'triangle', f: 240, f2: 1200, at: 0.03, len: 0.2, vol: 0.2 }); break;
        case 'splash': N({ len: 0.22, vol: 0.13, type: 'bandpass', f: 900 }); break;
        case 'stroke': T({ type: 'sine', f: 240, f2: 480, len: 0.12, vol: 0.2 }); N({ len: 0.1, vol: 0.05, type: 'lowpass', f: 900 }); break;
        case 'crumble': N({ len: 0.3, vol: 0.14, type: 'lowpass', f: 500 }); break;
        case 'shoot': T({ type: 0, f: 500, f2: 300, len: 0.08, vol: 0.09 }); break;
        case 'splat': N({ len: 0.07, vol: 0.1, type: 'bandpass', f: 1100 }); break;
        case 'flutter': for (let i = 0; i < 4; i++) N({ at: i * 0.05, len: 0.03, vol: 0.07, f: 2500 }); break;
        case 'clang': T({ type: 'square', f: 880, len: 0.09, vol: 0.12 }); T({ type: 'square', f: 1310, len: 0.13, vol: 0.09 }); break;
        case 'quake': T({ type: 'sine', f: 110, f2: 36, len: 0.32, vol: 0.5 }); N({ len: 0.24, vol: 0.2, type: 'lowpass', f: 380 }); break;
        case 'bossHit': T({ type: 'sawtooth', f: 520, f2: 80, len: 0.26, vol: 0.22 }); T({ type: 0, f: 700, f2: 1500, at: 0.08, len: 0.18, vol: 0.16 }); N({ len: 0.16, vol: 0.2, type: 'lowpass', f: 1500 }); break;
        case 'bossDie': for (let i = 0; i < 7; i++) { T({ type: 'square', f: 420 - i * 45, f2: 60, at: i * 0.16, len: 0.16, vol: 0.18 }); N({ at: i * 0.16, len: 0.14, vol: 0.16, type: 'lowpass', f: 1300 }); } break;
        case 'unlock': seq(['G5', 'B5', 'D6', 'G6'], 0.09, { type: 0, len: 0.2, vol: 0.15 }); break;
        case 'move': T({ type: 1, f: 660, len: 0.04, vol: 0.1 }); break;
        case 'select': T({ type: 0, f: 660, len: 0.06, vol: 0.14 }); T({ type: 0, f: 990, at: 0.05, len: 0.11, vol: 0.14 }); break;
      }
    }

    /** Start a song by name; asking for the one already playing does nothing. */
    startMusic(name = 'woods') {
      if (this.playing && this.wantMusic === name) return;
      this.stopMusic();
      this.wantMusic = name;
      if (!this.ctx) return;
      this.playing = true;
      this.song = compile(SONGS[name] || SONGS.woods);
      this.step = 0;
      this.nextAt = this.ctx.currentTime + 0.08;
      this.timer = setInterval(() => this.schedule(), 40);
    }
    /** A soft bed of rain under the music, while it lasts. */
    setRain(level) {
      this.rainAt = level;
      if (!this.ctx) return;
      const c = this.ctx;
      if (!this.rain && level) {
        const src = c.createBufferSource(), f = c.createBiquadFilter(); src.buffer = this.noise; src.loop = true; src.loopEnd = this.noise.duration;
        f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.35;
        this.rain = c.createGain(); this.rain.gain.value = 0;
        src.connect(f); f.connect(this.rain); this.rain.connect(this.sfxBus); src.start();
      }
      if (this.rain) this.rain.gain.setTargetAtTime(level * 0.11, c.currentTime, 0.5);
    }
    stopMusic() { this.wantMusic = null; this.playing = false; clearInterval(this.timer); }
    schedule() {
      const song = this.song, E = 60 / song.bpm / 2, total = song.bars.length * 8, b = this.musicBus;
      // After a throttled background tab, skip ahead rather than catching up.
      if (this.nextAt < this.ctx.currentTime - 0.2) this.nextAt = this.ctx.currentTime + 0.05;
      while (this.nextAt < this.ctx.currentTime + 0.16) {
        const i = this.step % total, pass = Math.floor(this.step / total);
        const t = this.nextAt, eighth = i % 8, v = VOICING[song.bars[i >> 3]], lead = song.notes[i];
        if (lead) {
          this.tone(b, { type: song.soft ? 'triangle' : 0, f: lead[0], when: t, len: lead[1] * E * (song.soft ? 1.7 : 0.95) + 0.05, vol: song.soft ? 0.34 : 0.2 });
          if (pass & 1) this.tone(b, { type: 1, f: lead[0] / 2, when: t, len: lead[1] * E * 0.9, vol: 0.07 });
        }
        if (eighth % 2 === 0) this.tone(b, { type: 'triangle', f: freq(v[eighth === 4 ? 1 : 0]), when: t, len: E * 1.7, vol: 0.42 });
        this.tone(b, { type: 1, f: freq(v[2 + [0, 1, 2, 1][i % 4]]), when: t, len: E * 0.8, vol: song.soft ? 0.05 : 0.075 });
        if (!song.soft) {
          if (eighth === 0 || eighth === 4) this.tone(b, { type: 'sine', f: 130, f2: 45, when: t, len: 0.1, vol: 0.4 });
          if (eighth === 2 || eighth === 6) this.hiss(b, { when: t, len: 0.09, vol: 0.1, f: 1800 });
          this.hiss(b, { when: t, len: 0.03, vol: eighth & 1 ? 0.05 : 0.03, f: 7000 });
        }
        this.step++;
        this.nextAt += E;
      }
    }
  }
  PBA.Sound = Sound;
})(window);
