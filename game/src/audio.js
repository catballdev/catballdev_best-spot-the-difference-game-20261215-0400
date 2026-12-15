/**
 * Procedural WebAudio synthesizer for Twin Lanterns.
 * Zero external sound files: warm pentatonic chimes, woodblock miss tone,
 * wind-chime hint cue, and stage-clear fanfare.
 */

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (!this.muted) this.unlock();
    return this.muted;
  }

  playTone(freq, duration, type = 'sine', gainPeak = 0.14, delay = 0) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playFound(streak = 1) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const base = scale[Math.min(Math.max(streak - 1, 0), scale.length - 2)];
    this.playTone(base, 0.28, 'triangle', 0.16, 0);
    this.playTone(base * 1.25, 0.34, 'sine', 0.13, 0.07);
    this.playTone(base * 1.5, 0.42, 'sine', 0.09, 0.13);
  }

  playMiss() {
    this.playTone(175, 0.16, 'sawtooth', 0.11, 0);
    this.playTone(132, 0.22, 'triangle', 0.13, 0.06);
  }

  playHint() {
    this.playTone(783.99, 0.24, 'sine', 0.1, 0);
    this.playTone(987.77, 0.28, 'sine', 0.09, 0.08);
    this.playTone(1174.66, 0.36, 'triangle', 0.08, 0.16);
  }

  playStageClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.42, idx % 2 === 0 ? 'triangle' : 'sine', 0.14, idx * 0.09);
    });
  }

  playTimeUp() {
    this.playTone(329.63, 0.25, 'triangle', 0.12, 0);
    this.playTone(261.63, 0.32, 'triangle', 0.12, 0.16);
    this.playTone(220.0, 0.45, 'sine', 0.12, 0.34);
  }

  playClick() {
    this.playTone(440, 0.06, 'sine', 0.06, 0);
  }
}
