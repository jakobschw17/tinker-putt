// ============================================================================
// TINKER PUTT — Ship-Grade Procedural Nintendo Toybox Audio Engine
// 11 Distinct 3-Voice World Soundtracks + Scale-Aware Musical Toys +
// Dynamic Slow-Mo Ducking + Tactile Foley + Aim Tension Ticks!
// ============================================================================

const DEFAULT_SCALE_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

// Harmonious 8-note musical scale per world so bumpers, drums, chimes &
// interactive diorama props compose melodies in the active world's key!
export const WORLD_SCALES = {
  meadow:    [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1174.66, 1318.51], // C Major pentatonic
  workshop:  [392.00, 440.00, 493.88, 587.33, 659.25, 783.99, 880.00, 987.77],   // G Major pentatonic
  coast:     [523.25, 587.33, 698.46, 783.99, 880.00, 1046.50, 1174.66, 1396.91],// F Major pentatonic
  clockwork: [440.00, 523.25, 587.33, 659.25, 698.46, 880.00, 1046.50, 1174.66], // D Minor baroque
  frost:     [466.16, 523.25, 622.25, 698.46, 783.99, 932.33, 1046.50, 1244.51], // Eb Major crystal
  starlight: [440.00, 523.25, 587.33, 659.25, 783.99, 880.00, 1046.50, 1318.51], // A Minor celesta
  prism:     [523.25, 587.33, 698.46, 783.99, 880.00, 987.77, 1046.50, 1318.51], // F Lydian glass
  sakura:    [587.33, 659.25, 739.99, 880.00, 987.77, 1174.66, 1318.51, 1479.98],// D Major koto pentatonic
  forge:     [440.00, 493.88, 523.25, 587.33, 659.25, 739.99, 880.00, 987.77],   // A Dorian brass hearth
  cloudtop:  [587.33, 659.25, 783.99, 880.00, 987.77, 1174.66, 1318.51, 1567.98],// G Major bright carousel
  grotto:    [493.88, 554.37, 659.25, 739.99, 880.00, 987.77, 1108.73, 1318.51], // F# Minor / A Maj kalimba
};

const WORLD_THEMES = {
  // Morning Meadow: Breezy sunlit marimba waltz (C Major)
  meadow: {
    tempoMs: 225,
    leadType: 'triangle',
    leadGain: 0.044,
    perc: 'shaker',
    harmonyRatio: 0.75,
    melody: [
      523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
      440.00, 0, 523.25, 659.25, 587.33, 0, 392.00, 0,
      523.25, 0, 659.25, 880.00, 783.99, 659.25, 587.33, 523.25,
      659.25, 783.99, 587.33, 659.25, 523.25, 0, 0, 0,
    ],
    bass: [
      130.81, 0, 0, 0, 196.00, 0, 0, 0,
      174.61, 0, 0, 0, 196.00, 0, 0, 0,
      130.81, 0, 0, 0, 164.81, 0, 0, 0,
      146.83, 0, 196.00, 0, 130.81, 0, 0, 0,
    ],
  },
  // Sunlit Workshop: Playful bouncy staccato clockwork pizzicato (G Major)
  workshop: {
    tempoMs: 195,
    leadType: 'square',
    leadGain: 0.022,
    perc: 'tick',
    shimmer: false,
    melody: [
      392.00, 493.88, 587.33, 0, 659.25, 587.33, 493.88, 0,
      523.25, 587.33, 659.25, 0, 587.33, 0, 392.00, 0,
      440.00, 493.88, 523.25, 587.33, 659.25, 0, 783.99, 0,
      659.25, 587.33, 493.88, 440.00, 392.00, 0, 0, 0,
    ],
    bass: [
      196.00, 0, 146.83, 0, 196.00, 0, 146.83, 0,
      130.81, 0, 196.00, 0, 146.83, 0, 196.00, 0,
      220.00, 0, 146.83, 0, 164.81, 0, 196.00, 0,
      130.81, 0, 146.83, 0, 196.00, 0, 0, 0,
    ],
  },
  // Coral Coast: Tropical island steel-drum calypso (F Major)
  coast: {
    tempoMs: 210,
    leadType: 'triangle',
    leadGain: 0.044,
    perc: 'shaker',
    shimmer: true,
    melody: [
      698.46, 0, 880.00, 0, 783.99, 698.46, 0, 587.33,
      523.25, 0, 587.33, 698.46, 0, 523.25, 0, 0,
      698.46, 0, 880.00, 1046.5, 0, 880.00, 783.99, 698.46,
      587.33, 0, 698.46, 523.25, 698.46, 0, 0, 0,
    ],
    bass: [
      174.61, 0, 0, 261.63, 0, 0, 220.00, 0,
      130.81, 0, 0, 196.00, 0, 0, 174.61, 0,
      174.61, 0, 0, 261.63, 0, 0, 233.08, 0,
      196.00, 0, 130.81, 0, 174.61, 0, 0, 0,
    ],
  },
  // Sunset Clockwork: Ticking baroque gearwork motif (D Minor -> F Major)
  clockwork: {
    tempoMs: 205,
    leadType: 'triangle',
    leadGain: 0.044,
    perc: 'tick',
    melody: [
      587.33, 0, 659.25, 698.46, 880.00, 0, 698.46, 659.25,
      587.33, 523.25, 440.00, 0, 523.25, 587.33, 659.25, 0,
      698.46, 0, 880.00, 932.33, 880.00, 698.46, 659.25, 587.33,
      523.25, 659.25, 587.33, 0, 440.00, 0, 0, 0,
    ],
    bass: [
      146.83, 0, 220.00, 0, 146.83, 0, 220.00, 0,
      130.81, 0, 196.00, 0, 174.61, 0, 164.81, 0,
      116.54, 0, 174.61, 0, 130.81, 0, 196.00, 0,
      164.81, 0, 220.00, 0, 146.83, 0, 0, 0,
    ],
  },
  // Frost Peak: Winter glockenspiel & icy crystal chimes (Eb Major)
  frost: {
    tempoMs: 245,
    leadType: 'sine',
    leadGain: 0.05,
    shimmer: true,
    melody: [
      622.25, 0, 783.99, 932.33, 0, 1244.5, 932.33, 0,
      830.61, 0, 783.99, 622.25, 0, 587.33, 0, 0,
      622.25, 783.99, 932.33, 0, 1046.5, 932.33, 783.99, 622.25,
      587.33, 0, 698.46, 783.99, 622.25, 0, 0, 0,
    ],
    bass: [
      155.56, 0, 0, 0, 233.08, 0, 0, 0,
      207.65, 0, 0, 0, 155.56, 0, 0, 0,
      130.81, 0, 0, 0, 207.65, 0, 0, 0,
      174.61, 0, 233.08, 0, 155.56, 0, 0, 0,
    ],
  },
  // Starlight Summit: Cosmic celesta & floating harp arpeggios (A Minor / C Major)
  starlight: {
    tempoMs: 255,
    leadType: 'sine',
    leadGain: 0.048,
    shimmer: true,
    melody: [
      659.25, 783.99, 1046.5, 0, 987.77, 783.99, 659.25, 0,
      587.33, 659.25, 880.00, 0, 783.99, 0, 523.25, 0,
      659.25, 880.00, 1046.5, 1318.5, 0, 1046.5, 987.77, 783.99,
      659.25, 0, 587.33, 0, 523.25, 0, 0, 0,
    ],
    bass: [
      220.00, 0, 0, 0, 164.81, 0, 0, 0,
      174.61, 0, 0, 0, 196.00, 0, 0, 0,
      130.81, 0, 0, 0, 174.61, 0, 0, 0,
      146.83, 0, 196.00, 0, 220.00, 0, 0, 0,
    ],
  },
  // Crystal Conservatory (World 5): Shimmering Lydian glass-harp chords (F Lydian!)
  prism: {
    tempoMs: 235,
    leadType: 'sine',
    leadGain: 0.048,
    shimmer: true,
    melody: [
      698.46, 0, 880.00, 987.77, 1046.5, 0, 987.77, 880.00,
      783.99, 0, 987.77, 1318.5, 0, 1046.5, 0, 0,
      698.46, 880.00, 987.77, 1318.5, 1396.9, 0, 1318.5, 987.77,
      880.00, 783.99, 698.46, 0, 880.00, 0, 0, 0,
    ],
    bass: [
      174.61, 0, 0, 0, 261.63, 0, 0, 0,
      196.00, 0, 0, 0, 246.94, 0, 0, 0,
      174.61, 0, 0, 0, 220.00, 0, 0, 0,
      196.00, 0, 261.63, 0, 174.61, 0, 0, 0,
    ],
  },
  // World 6 — Blossom Teahouse: Plucked koto pentatonic (D Major) + bamboo shishi-odoshi clack!
  sakura: {
    tempoMs: 230,
    leadType: 'triangle',
    leadGain: 0.046,
    pluck: true,
    perc: 'bamboo',
    harmony: [
      293.66, 0, 0, 440.00, 0, 0, 369.99, 0,
      329.63, 0, 0, 440.00, 0, 0, 293.66, 0,
      293.66, 0, 0, 493.88, 0, 0, 440.00, 0,
      369.99, 0, 329.63, 0, 293.66, 0, 0, 0,
    ],
    melody: [
      587.33, 0, 739.99, 880.00, 987.77, 0, 880.00, 739.99,
      659.25, 0, 739.99, 880.00, 0, 587.33, 0, 0,
      739.99, 880.00, 1174.66, 0, 987.77, 880.00, 739.99, 659.25,
      739.99, 0, 659.25, 587.33, 587.33, 0, 0, 0,
    ],
    bass: [
      146.83, 0, 0, 0, 220.00, 0, 0, 0,
      164.81, 0, 0, 0, 220.00, 0, 0, 0,
      146.83, 0, 0, 0, 246.94, 0, 0, 0,
      164.81, 0, 220.00, 0, 146.83, 0, 0, 0,
    ],
  },
  // World 7 — Copper Foundry: Syncopated warm glockenspiel + muted brass anvil march (A Dorian)
  forge: {
    tempoMs: 195,
    leadType: 'triangle',
    leadGain: 0.044,
    perc: 'anvil',
    harmony: [
      0, 329.63, 0, 0, 0, 369.99, 0, 0,
      0, 329.63, 0, 0, 0, 293.66, 0, 0,
      0, 329.63, 0, 0, 0, 392.00, 0, 0,
      0, 369.99, 0, 329.63, 0, 0, 0, 0,
    ],
    melody: [
      440.00, 0, 523.25, 587.33, 659.25, 0, 587.33, 523.25,
      493.88, 0, 587.33, 659.25, 440.00, 0, 0, 0,
      659.25, 0, 739.99, 880.00, 739.99, 659.25, 587.33, 523.25,
      587.33, 659.25, 493.88, 0, 440.00, 0, 0, 0,
    ],
    bass: [
      110.00, 0, 164.81, 0, 146.83, 0, 164.81, 0,
      123.47, 0, 164.81, 0, 110.00, 0, 146.83, 0,
      110.00, 0, 185.00, 0, 146.83, 0, 196.00, 0,
      146.83, 0, 164.81, 0, 110.00, 0, 0, 0,
    ],
  },
  // World 8 — Cloudtop Carousel: Sparkling 3/4 sky music-box celesta waltz (G Major)
  cloudtop: {
    tempoMs: 205,
    leadType: 'sine',
    leadGain: 0.048,
    shimmer: true,
    perc: 'tick',
    harmony: [
      0, 392.00, 493.88, 0, 440.00, 523.25,
      0, 392.00, 493.88, 0, 369.99, 440.00,
      0, 392.00, 493.88, 0, 440.00, 523.25,
      0, 493.88, 587.33, 0, 392.00, 0,
    ],
    melody: [
      783.99, 0, 987.77, 1174.66, 0, 987.77,
      880.00, 987.77, 783.99, 659.25, 0, 587.33,
      783.99, 0, 987.77, 1318.51, 0, 1174.66,
      987.77, 880.00, 783.99, 783.99, 0, 0,
    ],
    bass: [
      196.00, 0, 0, 146.83, 0, 0,
      164.81, 0, 0, 146.83, 0, 0,
      196.00, 0, 0, 130.81, 0, 0,
      146.83, 0, 0, 196.00, 0, 0,
    ],
  },
  // World 9 — Glowshroom Grotto: Resonant wooden kalimba + bioluminescent cavern echo!
  grotto: {
    tempoMs: 235,
    leadType: 'sine',
    leadGain: 0.05,
    shimmer: true,
    perc: 'droplet',
    harmony: [
      329.63, 0, 0, 0, 369.99, 0, 0, 0,
      293.66, 0, 0, 0, 329.63, 0, 0, 0,
      369.99, 0, 0, 0, 440.00, 0, 0, 0,
      329.63, 0, 0, 0, 293.66, 0, 0, 0,
    ],
    melody: [
      554.37, 659.25, 0, 880.00, 739.99, 0, 659.25, 0,
      493.88, 554.37, 0, 739.99, 659.25, 0, 0, 0,
      739.99, 880.00, 0, 1108.73, 987.77, 880.00, 739.99, 659.25,
      554.37, 0, 659.25, 739.99, 554.37, 0, 0, 0,
    ],
    bass: [
      185.00, 0, 0, 0, 146.83, 0, 0, 0,
      164.81, 0, 0, 0, 185.00, 0, 0, 0,
      146.83, 0, 0, 0, 220.00, 0, 0, 0,
      164.81, 0, 146.83, 0, 185.00, 0, 0, 0,
    ],
  },
};

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicBus = null;
    this.sfxEnabled = true;
    this.musicEnabled = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.worldTheme = 'meadow';
    this.slowMoSwellCooldown = 0;
    this.slowMoDuck = 0;
    this.aimTickCooldown = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 1.0;
      this.musicBus.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  getScale(themeKey = this.worldTheme) {
    return WORLD_SCALES[themeKey] || DEFAULT_SCALE_HZ;
  }

  setSfxEnabled(on) {
    this.sfxEnabled = on;
  }

  setSlowMoDuck(amount01) {
    const clamped = Math.max(0, Math.min(1, amount01 || 0));
    this.slowMoDuck = clamped;
    if (this.musicBus && this.ctx) {
      const targetGain = 1 - clamped * 0.65;
      try {
        this.musicBus.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.08);
      } catch {
        this.musicBus.gain.value = targetGain;
      }
    }
  }

  setWorldTheme(themeKey) {
    const key = WORLD_THEMES[themeKey] ? themeKey : 'meadow';
    if (this.worldTheme === key) return;
    this.worldTheme = key;
    if (this.musicEnabled) {
      this.stopMusicLoop();
      this.musicStep = 0;
      this.startMusicLoop();
    }
  }

  setMusicEnabled(on) {
    this.musicEnabled = on;
    if (on) {
      this.ensureContext();
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  startMusicLoop() {
    if (this.musicTimer) return;
    const cfg = WORLD_THEMES[this.worldTheme] || WORLD_THEMES.meadow;
    this.musicTimer = setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const curCfg = WORLD_THEMES[this.worldTheme] || WORLD_THEMES.meadow;
      const len = curCfg.melody.length;
      const idx = this.musicStep % len;
      this.musicStep++;
      const m = curCfg.melody[idx];
      const b = curCfg.bass[idx];
      const h = curCfg.harmony ? curCfg.harmony[idx] : 0;

      if (m) {
        const dur = curCfg.pluck ? 0.19 : 0.27;
        this.playTone(m, curCfg.leadGain || 0.044, dur, curCfg.leadType || 'triangle', 0, true);
        if (curCfg.shimmer) {
          this.playTone(m * 2, 0.011, 0.34, 'sine', 0.012, true);
        } else if (curCfg.pluck) {
          this.playTone(m * 1.5, 0.01, 0.12, 'sine', 0.005, true);
        }
      }
      if (h) {
        this.playTone(h, 0.018, 0.28, 'sine', 0.008, true);
      }
      if (b) {
        this.playTone(b, 0.038, 0.36, 'sine', 0, true);
      }

      // World-specific gentle toybox percussion pulse
      if (curCfg.perc === 'tick' && idx % 2 === 1) {
        this.playTone(idx % 4 === 1 ? 1480 : 1180, 0.009, 0.025, 'triangle', 0, true);
      } else if (curCfg.perc === 'shaker' && idx % 2 === 1) {
        this.playNoiseBurst(0.03, 0.014, 3400, true);
      } else if (curCfg.perc === 'bamboo' && (idx === 7 || idx === 23)) {
        // Shishi-odoshi hollow bamboo water-clapper!
        this.playTone(420, 0.028, 0.055, 'triangle', 0, true);
        this.playTone(690, 0.016, 0.045, 'sine', 0.006, true);
      } else if (curCfg.perc === 'anvil' && idx % 8 === 4) {
        // Warm muted brass foundry chime tap
        this.playTone(880, 0.016, 0.09, 'triangle', 0, true);
        this.playTone(1318.5, 0.009, 0.07, 'sine', 0.005, true);
      } else if (curCfg.perc === 'droplet' && (idx === 14 || idx === 30)) {
        // Bioluminescent cavern water droplet echo
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, t);
        osc.frequency.exponentialRampToValueAtTime(1320, t + 0.09);
        g.gain.setValueAtTime(0.018, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        osc.connect(g);
        g.connect(this.musicBus || this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.15);
      }
    }, cfg.tempoMs || 225);
  }

  stopMusicLoop() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  playTone(freq, gainAmt = 0.14, dur = 0.22, type = 'triangle', delay = 0, toMusicBus = false) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gainAmt, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(toMusicBus && this.musicBus ? this.musicBus : ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  playNoiseBurst(dur = 0.14, gainAmt = 0.16, filterFreq = 900, toMusicBus = false) {
    const ctx = this.ctx;
    if (!ctx) return;
    const len = Math.max(16, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = filterFreq;
    const g = ctx.createGain();
    g.gain.value = gainAmt;
    src.connect(filt);
    filt.connect(g);
    g.connect(toMusicBus && this.musicBus ? this.musicBus : ctx.destination);
    src.start();
  }

  // Tactile elastic slingshot stretch tick as player crosses 25/50/75/100% power!
  playAimTick(step = 1) {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    if (now - this.aimTickCooldown < 55) return;
    this.aimTickCooldown = now;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const pitches = [320, 410, 520, 660];
    const hz = pitches[Math.max(0, Math.min(3, step - 1))];
    this.playTone(hz, 0.045, 0.038, 'triangle', 0);
  }

  playPutt(power01, mode = 'putt') {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (mode === 'chip') { this.playChip(power01); return; }
    if (mode === 'heavy') { this.playHeavyLaunch(power01); return; }
    if (mode === 'sticky') { this.playStickyLaunch(power01); return; }

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const base = 185 + power01 * 125;
    osc.frequency.setValueAtTime(base * 1.5, t);
    osc.frequency.exponentialRampToValueAtTime(base * 0.65, t + 0.065);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.16 + power01 * 0.12, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  playChip(power01) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(550 + power01 * 190, t + 0.11);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playHeavyLaunch(power01) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(135 + power01 * 35, 0.24, 0.18, 'sawtooth', 0);
    this.playTone(290, 0.14, 0.12, 'triangle', 0.01);
    this.playNoiseBurst(0.08, 0.14, 650);
  }

  playStickyLaunch(power01) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(380 + power01 * 90, t + 0.07);
    osc.frequency.exponentialRampToValueAtTime(190, t + 0.13);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  playStick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(460, t);
    osc.frequency.exponentialRampToValueAtTime(140, t + 0.09);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  // --- NEW: Bounce Drums, Floating Lilypads & Glowshroom Caps! ---
  playDrumBounce(skipCount = 1, kind = 'drum', targetLayer = 0) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const scale = this.getScale();
    const noteHz = scale[Math.min(scale.length - 1, Math.max(0, (skipCount || 1) - 1))];

    if (kind === 'lily') {
      // Buoyant water-skipping lotus boing + crystal droplet sparkle!
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240 + skipCount * 45, t);
      osc.frequency.exponentialRampToValueAtTime(noteHz, t + 0.09);
      g.gain.setValueAtTime(0.2, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.19);
      this.playTone(noteHz * 1.5, 0.075, 0.16, 'sine', 0.02);
    } else {
      // Warm taut Taiko drum / bouncy Glowshroom thump + world-scale chime!
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(170, t);
      osc.frequency.exponentialRampToValueAtTime(84, t + 0.11);
      g.gain.setValueAtTime(0.26, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
      this.playTone(noteHz, 0.14, 0.2, 'sine', 0.015);
    }

    if (targetLayer === 1) {
      // Airy upper-deck lift flourish!
      this.playTone(noteHz * 1.25, 0.1, 0.18, 'sine', 0.045);
      this.playTone(noteHz * 1.5, 0.09, 0.22, 'sine', 0.09);
    }
  }

  playDrumThud() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(108, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.1);
    g.gain.setValueAtTime(0.22, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.13);
    this.playNoiseBurst(0.06, 0.11, 320);
  }

  // --- NEW: Tinker Push-Pucks & Pedestal Recall! ---
  playPuckHit(speed = 200, heavy = false) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = Math.min(0.25, 0.07 + speed / 1200);
    if (heavy) {
      this.playTone(260, vol, 0.14, 'triangle', 0);
      this.playTone(540, vol * 0.65, 0.12, 'sine', 0.01);
      this.playNoiseBurst(0.06, vol * 0.6, 850);
    } else {
      // Crisp beveled-brass billiard clack!
      this.playTone(760, vol * 0.85, 0.075, 'triangle', 0);
      this.playTone(1240, vol * 0.5, 0.09, 'sine', 0.008);
      this.playTone(380, vol * 0.55, 0.06, 'sine', 0);
    }
  }

  playPuckRespawn(reason = 'water') {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scale = this.getScale();
    if (reason === 'recall') {
      // Magnetic brass recall chime!
      this.playTone(scale[0], 0.13, 0.14, 'triangle', 0);
      this.playTone(scale[2], 0.14, 0.16, 'sine', 0.055);
      this.playTone(scale[5], 0.15, 0.24, 'sine', 0.11);
    } else {
      this.playWater();
      this.playTone(scale[3], 0.11, 0.16, 'triangle', 0.14);
    }
  }

  // --- NEW: Musical Chime Locks (Tuned Bronze Bells + Puzzle-Solved Flourish!) ---
  playChimeRing(note = 0, rung = 1, total = 1, complete = false) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scale = this.getScale();
    const idx = Math.max(0, Math.min(scale.length - 1, Number.isFinite(note) ? note : (rung - 1)));
    const hz = scale[idx];
    // Pure bronze bell partials (fundamental + 2x + slightly bright 2.98x bell shimmer)
    this.playTone(hz, 0.2, 0.52, 'sine', 0);
    this.playTone(hz * 2, 0.08, 0.36, 'sine', 0.005);
    this.playTone(hz * 2.98, 0.032, 0.22, 'triangle', 0.008);

    if (complete && total > 0) {
      // Shimmering Nintendo puzzle-unlocked arpeggio!
      [scale[0], scale[2], scale[4], scale[5]].forEach((f, i) => {
        this.playTone(f, 0.14, 0.34, 'sine', 0.08 + i * 0.065);
        this.playTone(f * 2, 0.04, 0.28, 'sine', 0.09 + i * 0.065);
      });
    }
  }

  // --- NEW: Playful Off-Fairway Diorama Prop Taps & Micro-Delights! ---
  playPropTap(propType = 'tree', pitchIdx = 0) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scale = this.getScale();
    const hz = scale[Math.abs(pitchIdx) % scale.length];

    if (propType === 'tree' || propType === 'bush' || propType === 'sakura_tree') {
      this.playNoiseBurst(0.08, 0.07, 2200);
      this.playTone(hz * 0.75, 0.08, 0.14, 'triangle', 0.01);
    } else if (propType === 'lantern' || propType === 'chime_post' || propType === 'torii') {
      this.playTone(hz, 0.12, 0.34, 'sine', 0);
      this.playTone(hz * 2, 0.045, 0.24, 'sine', 0.01);
    } else if (propType === 'anvil') {
      this.playTone(hz, 0.13, 0.22, 'triangle', 0);
      this.playTone(hz * 1.5, 0.06, 0.16, 'sine', 0.01);
    } else if (propType === 'locker') {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(680, t + 0.08);
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.14);
    } else {
      // Flower / frog / mushroom / koi chirp!
      this.playTone(hz, 0.1, 0.14, 'sine', 0);
      this.playTone(hz * 1.25, 0.08, 0.16, 'triangle', 0.045);
    }
  }

  playPhew() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(480, t);
    osc.frequency.exponentialRampToValueAtTime(720, t + 0.11);
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playUnlockFanfare() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((hz, i) => {
      this.playTone(hz, 0.16, i === 4 ? 0.5 : 0.2, 'triangle', i * 0.075);
      this.playTone(hz * 2, 0.05, 0.28, 'sine', i * 0.075 + 0.01);
    });
  }

  playCrateSmash() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playNoiseBurst(0.2, 0.28, 720);
    this.playTone(165, 0.22, 0.14, 'square', 0);
    this.playTone(110, 0.18, 0.18, 'triangle', 0.03);
    this.playTone(260, 0.12, 0.1, 'triangle', 0.05);
  }

  playPrismSplit() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [783.99, 987.77, 1174.66, 1567.98].forEach((hz, i) =>
      this.playTone(hz, 0.15, 0.34, 'sine', i * 0.035)
    );
  }

  playHoldPlate(active) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (active) {
      this.playTone(523.25, 0.16, 0.14, 'triangle', 0);
      this.playTone(783.99, 0.18, 0.24, 'sine', 0.055);
    } else {
      this.playTone(440, 0.12, 0.12, 'triangle', 0);
      this.playTone(329.63, 0.12, 0.16, 'triangle', 0.05);
    }
  }

  playHurryTick(urgent = false) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (urgent) {
      this.playTone(880, 0.16, 0.07, 'triangle', 0);
      this.playTone(1174.66, 0.13, 0.07, 'triangle', 0.08);
    } else {
      this.playTone(660, 0.09, 0.05, 'triangle', 0);
    }
  }

  playSlowMoSwell() {
    if (!this.sfxEnabled) return;
    const now = performance.now();
    if (now - this.slowMoSwellCooldown < 1800) return;
    this.slowMoSwellCooldown = now;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const sc = this.getScale();
    [sc[0], sc[2], sc[3], sc[5]].forEach((hz, i) =>
      this.playTone(hz, 0.055, 0.48, 'sine', i * 0.06)
    );
  }

  playCannonEnter() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(280, 0.16, 0.08, 'triangle', 0);
    this.playTone(420, 0.16, 0.1, 'triangle', 0.06);
  }

  playCannonFire() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.24);
    g.gain.setValueAtTime(0.32, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
    this.playNoiseBurst(0.22, 0.25, 420);
  }

  playCoin() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(987.77, 0.18, 0.1, 'triangle', 0);
    this.playTone(1318.51, 0.2, 0.34, 'triangle', 0.075);
  }

  playPickup() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) =>
      this.playTone(hz, 0.15, 0.14, 'sine', i * 0.05)
    );
  }

  playBallBump(speed = 180) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const vol = Math.min(0.24, 0.08 + speed / 1400);
    this.playTone(680, vol, 0.06, 'triangle', 0);
    this.playTone(340, vol * 0.6, 0.08, 'sine', 0.01);
  }

  playEmote() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(587.33, 0.11, 0.07, 'sine', 0);
    this.playTone(880.0, 0.11, 0.1, 'sine', 0.045);
  }

  playLand(strength = 140, surface = 'turf') {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const vol = Math.min(0.16, 0.04 + (strength / 300) * 0.12);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = surface === 'ice' ? 'triangle' : 'sine';
    const f0 = surface === 'ice' ? 420 : surface === 'sand' ? 110 : 165;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.45, t + 0.06);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.075);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  }

  playWall(speed = 200, material = 'wood') {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const vol = Math.min(0.22, 0.04 + (speed / 550) * 0.18);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = material === 'brass' ? 'triangle' : 'square';
    const f = material === 'brass' ? 540 : material === 'stone' ? 210 : 310;
    const pitch = f + Math.min(180, speed * 0.2);
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, t + 0.045);

    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(material === 'brass' ? 2400 : 1200, t);

    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.055);
    osc.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  playBumper(combo = 1) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const scale = this.getScale();
    const hz = scale[Math.min(scale.length - 1, Math.max(0, combo - 1))];
    this.playTone(hz, 0.22, 0.24, 'triangle', 0);
    this.playTone(hz * 1.5, 0.09, 0.16, 'sine', 0.02);
  }

  playToggle(toColor) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (toColor === 'blue') {
      this.playTone(440, 0.16, 0.12, 'triangle', 0);
      this.playTone(659.25, 0.18, 0.2, 'triangle', 0.055);
    } else {
      this.playTone(587.33, 0.16, 0.12, 'triangle', 0);
      this.playTone(440, 0.18, 0.2, 'triangle', 0.055);
    }
  }

  playGear() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(330, 0.14, 0.08, 'square', 0);
    this.playTone(495, 0.15, 0.12, 'triangle', 0.045);
    this.playTone(660, 0.14, 0.16, 'triangle', 0.09);
  }

  playPipe() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.08);
    osc.frequency.exponentialRampToValueAtTime(760, t + 0.22);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.27);
  }

  playLipOut() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(392, 0.15, 0.07, 'triangle', 0);
    this.playTone(349.23, 0.14, 0.11, 'triangle', 0.06);
  }

  playWater() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, t);
    osc.frequency.exponentialRampToValueAtTime(160, t + 0.09);
    osc.frequency.exponentialRampToValueAtTime(520, t + 0.19);
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  playModeSwitch(mode) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (mode === 'chip') {
      this.playTone(523.25, 0.12, 0.09, 'sine', 0);
      this.playTone(783.99, 0.13, 0.12, 'sine', 0.045);
    } else if (mode === 'sticky') {
      this.playTone(440, 0.12, 0.1, 'triangle', 0);
      this.playTone(554.37, 0.13, 0.12, 'triangle', 0.045);
    } else if (mode === 'heavy') {
      this.playTone(220, 0.16, 0.11, 'square', 0);
      this.playTone(165, 0.14, 0.12, 'triangle', 0.04);
    } else {
      this.playTone(659.25, 0.12, 0.09, 'sine', 0);
      this.playTone(440, 0.13, 0.12, 'sine', 0.045);
    }
  }

  playCupWin(strokes, par) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.playTone(260, 0.16, 0.07, 'triangle', 0);
    this.playTone(340, 0.14, 0.08, 'triangle', 0.05);

    if (strokes === 1) {
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51];
      const delays = [0.12, 0.2, 0.28, 0.36, 0.48, 0.56, 0.66];
      notes.forEach((hz, i) => {
        this.playTone(hz, 0.2, i === notes.length - 1 ? 0.55 : 0.22, 'triangle', delays[i]);
        if (i === notes.length - 1) this.playTone(hz * 1.5, 0.09, 0.5, 'sine', delays[i] + 0.02);
      });
    } else if (strokes < par) {
      [523.25, 659.25, 783.99, 1046.5].forEach((hz, i) =>
        this.playTone(hz, 0.18, i === 3 ? 0.45 : 0.2, 'triangle', 0.14 + i * 0.09)
      );
    } else if (strokes === par) {
      [523.25, 659.25, 783.99].forEach((hz, i) =>
        this.playTone(hz, 0.16, 0.3, 'triangle', 0.14 + i * 0.09)
      );
    } else {
      [440, 523.25, 587.33].forEach((hz, i) =>
        this.playTone(hz, 0.14, 0.26, 'triangle', 0.14 + i * 0.1)
      );
    }
  }
}
