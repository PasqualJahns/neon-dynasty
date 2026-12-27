import { bgmChords, bgmStepDurationMs } from './bgmConfig.js';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmPlaying = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.masterGain = null;
  }

  init() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.05);
    }
  }

  startBGM() {
    this.init();
    if (!this.ctx || this.bgmPlaying) return;

    this.bgmPlaying = true;
    this.bgmStep = 0;

    const chords = bgmChords;

    const stepDurationMs = bgmStepDurationMs;

    const scheduleStep = () => {
      if (!this.bgmPlaying || !this.ctx) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }

      const now = this.ctx.currentTime;
      const chordIndex = Math.floor(this.bgmStep / 8) % chords.length;
      const stepInChord = this.bgmStep % 8;
      const currentChord = chords[chordIndex];

      // 1. Tiefer analoger Synth-Bass (pulsierender Achtel-Groove)
      const bassOsc = this.ctx.createOscillator();
      const bassFilter = this.ctx.createBiquadFilter();
      const bassGain = this.ctx.createGain();

      bassOsc.type = 'sawtooth';
      const octaveShift = stepInChord % 2 === 1 ? 2 : 1;
      bassOsc.frequency.setValueAtTime(currentChord.bass * octaveShift, now);

      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(160, now);
      bassFilter.frequency.exponentialRampToValueAtTime(340, now + 0.08);
      bassFilter.frequency.exponentialRampToValueAtTime(130, now + 0.30);

      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(0.075, now + 0.03);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.31);

      bassOsc.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(this.masterGain);

      bassOsc.start(now);
      bassOsc.stop(now + 0.32);

      // 2. Atmosphärisches Blade-Runner-Noir-Pad zu Beginn jedes Taktes
      if (stepInChord === 0) {
        currentChord.pad.forEach((freq, i) => {
          const padOsc = this.ctx.createOscillator();
          const padFilter = this.ctx.createBiquadFilter();
          const padGain = this.ctx.createGain();

          padOsc.type = i % 2 === 0 ? 'sawtooth' : 'triangle';
          padOsc.frequency.setValueAtTime(freq, now);
          padOsc.detune.setValueAtTime((i - 1.5) * 6, now); // Leichte analoge Schwebung

          padFilter.type = 'lowpass';
          padFilter.frequency.setValueAtTime(420, now);
          padFilter.frequency.linearRampToValueAtTime(760, now + 1.3);
          padFilter.frequency.linearRampToValueAtTime(380, now + 2.65);

          padGain.gain.setValueAtTime(0.001, now);
          padGain.gain.linearRampToValueAtTime(0.024, now + 0.75);
          padGain.gain.exponentialRampToValueAtTime(0.0008, now + 2.7);

          padOsc.connect(padFilter);
          padFilter.connect(padGain);
          padGain.connect(this.masterGain);

          padOsc.start(now);
          padOsc.stop(now + 2.75);
        });
      }

      // 3. Schimmerndes Synthwave-Arpeggio (dezente High-Tech-Melodie)
      if (stepInChord % 2 === 0 || stepInChord === 5) {
        const arpNote = currentChord.arp[(this.bgmStep + chordIndex) % currentChord.arp.length];
        const arpOsc = this.ctx.createOscillator();
        const arpFilter = this.ctx.createBiquadFilter();
        const arpGain = this.ctx.createGain();

        arpOsc.type = 'sine';
        arpOsc.frequency.setValueAtTime(arpNote, now);

        arpFilter.type = 'bandpass';
        arpFilter.frequency.setValueAtTime(arpNote * 1.5, now);

        arpGain.gain.setValueAtTime(0.001, now);
        arpGain.gain.linearRampToValueAtTime(0.032, now + 0.04);
        arpGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);

        arpOsc.connect(arpFilter);
        arpFilter.connect(arpGain);
        arpGain.connect(this.masterGain);

        arpOsc.start(now);
        arpOsc.stop(now + 0.58);
      }

      this.bgmStep += 1;
    };

    scheduleStep();
    this.bgmTimer = setInterval(scheduleStep, stepDurationMs);
  }

  stopBGM() {
    this.bgmPlaying = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  toggleBGM() {
    if (this.bgmPlaying) {
      this.stopBGM();
      return false;
    } else {
      this.startBGM();
      return true;
    }
  }

  playClick() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.045);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.055);
  }

  playTrade(type = 'buy') {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const freqs = type === 'buy' ? [523.25, 659.25] : [659.25, 880];

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      const start = now + idx * 0.06;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(start);
      osc.stop(start + 0.15);
    });
  }

  playWarp() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(75, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.35);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.75);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(1800, now + 0.35);
    filter.frequency.exponentialRampToValueAtTime(180, now + 0.75);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.8);
  }

  playAlarm() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    [0, 0.22].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      const start = now + offset;
      osc.frequency.setValueAtTime(640, start);
      osc.frequency.linearRampToValueAtTime(420, start + 0.18);

      gain.gain.setValueAtTime(0.09, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.19);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  playError() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.18);

    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  playSuccess() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      const start = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(start);
      osc.stop(start + 0.24);
    });
  }
}

export const sound = new SoundEngine();
