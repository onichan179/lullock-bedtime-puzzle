// Soft sound, made by the browser itself — no audio files, no network.
// A low pad hums underneath, a segment's lock rings a quiet chime, and the
// breathing cue is a slow swell. Everything starts only after the player
// touches the game, and it all gets quieter as the scene dims.

import { DIM } from './config.js';

let ctx = null;
let master = null;
let padOsc = [];
let muted = false;
let started = false;

/** Create the audio graph on the first gesture. Safe to call twice. */
export function ensureAudio() {
  if (started) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);
    // Two low sines, slightly detuned, breathing slowly on their own.
    const freqs = [110, 164.81, 220];
    padOsc = freqs.map((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'triangle' : 'sine';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.04 : 0.09;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07 + i * 0.03;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.03;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      osc.connect(g);
      g.connect(master);
      osc.start();
      lfo.start();
      return osc;
    });
    master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2.5);
    started = true;
    return true;
  } catch {
    return false;
  }
}

/** The pad's loudness follows the wind-down: 1 at the start, DIM.volume at rest. */
export function setCalm(progress01) {
  if (!ctx || !master) return;
  const target = muted ? 0 : 0.5 * (1 - (1 - DIM.volume) * progress01);
  try {
    master.gain.linearRampToValueAtTime(target, ctx.currentTime + 1.2);
  } catch {
    // Audio already gone; the game plays on silently.
  }
}

/** A quiet two-note chime when a segment locks home. */
export function playChime() {
  if (!ctx || !master || muted) return;
  try {
    [523.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      const t0 = ctx.currentTime + i * 0.18;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.12, t0 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
      osc.connect(g);
      g.connect(master);
      osc.start(t0);
      osc.stop(t0 + 1.7);
    });
  } catch {
    // Silence is fine; the lock still shows.
  }
}

/** A slow swell that follows one breath in or out. */
export function playBreathSwell(inhale) {
  if (!ctx || !master || muted) return;
  try {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(inhale ? 196 : 246.9, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(inhale ? 246.9 : 196, ctx.currentTime + (inhale ? 4 : 6));
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 1.5);
    g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + (inhale ? 4 : 6));
    osc.connect(g);
    g.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + (inhale ? 4.2 : 6.2));
  } catch {
    // Silence is fine.
  }
}

/** Toggle the sound on and off; returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  if (ctx && master) {
    try {
      master.gain.linearRampToValueAtTime(muted ? 0 : 0.5, ctx.currentTime + 0.4);
    } catch {
      // Ignore.
    }
  }
  return muted;
}

export function isMuted() {
  return muted;
}
