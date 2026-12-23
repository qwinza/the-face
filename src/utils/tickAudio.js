/**
 * Pure Web Audio API sound synthesizer for countdown ticking & UI feedback.
 * Zero external audio files required.
 */

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  return audioCtx;
}

/**
 * Call inside a user gesture (e.g., clicking "Mulai Film") to unlock Web Audio.
 */
export function unlockAudioContext() {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

/**
 * Play a subtle, tense thriller clock tick.
 * @param {object} options
 * @param {boolean} options.urgent - Higher pitch + double accent in final 3s
 * @param {boolean} options.muted - Skip playback if player is muted
 */
export function playCountdownTick({ urgent = false, muted = false } = {}) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;

  // 1. Crisp mechanical clock click (filtered sine/triangle impulse)
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = urgent ? 'triangle' : 'sine';
  osc.frequency.setValueAtTime(urgent ? 1280 : 940, now);
  osc.frequency.exponentialRampToValueAtTime(urgent ? 420 : 280, now + 0.045);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(urgent ? 1500 : 1050, now);
  filter.Q.setValueAtTime(3.2, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(urgent ? 0.16 : 0.095, now + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.075);

  // 2. Subtle sub-heartbeat thump during urgent final seconds
  if (urgent) {
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();

    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(92, now);
    subOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    subOsc.connect(subGain);
    subGain.connect(ctx.destination);

    subOsc.start(now);
    subOsc.stop(now + 0.18);
  }
}

/**
 * Play a subtle low confirmation pulse when the user selects a branch.
 */
export function playChoiceConfirm({ muted = false } = {}) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(68, now + 0.18);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.13, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.24);
}

