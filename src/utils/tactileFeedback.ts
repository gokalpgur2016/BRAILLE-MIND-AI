import type { DotNumber } from '../types/braille';

// Distinct musical pitches per dot (left column: lower triad, right column: higher triad)
const DOT_FREQUENCIES: Record<DotNumber, number> = {
  1: 329.63, // E4 (Sol üst)
  2: 392.0,  // G4 (Sol orta)
  3: 440.0,  // A4 (Sol alt)
  4: 523.25, // C5 (Sağ üst)
  5: 587.33, // D5 (Sağ orta)
  6: 659.25, // E5 (Sağ alt)
};

// Distinct vibration durations/patterns per dot (ms)
const DOT_VIBRATION_PATTERNS: Record<DotNumber, number | number[]> = {
  1: 25,
  2: [20, 25, 20],
  3: 55,
  4: 35,
  5: [30, 25, 30],
  6: [25, 20, 25, 20, 25],
};

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playDotFeedback(
  dot: DotNumber,
  active: boolean,
  audioEnabled: boolean,
  hapticEnabled: boolean
): void {
  if (hapticEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(active ? DOT_VIBRATION_PATTERNS[dot] : 15);
    } catch {
      // Vibration blocked or unsupported
    }
  }

  if (!audioEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = DOT_FREQUENCIES[dot];
    osc.type = active ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(active ? baseFreq : baseFreq * 0.72, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(active ? 0.14 : 0.07, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  } catch {
    // Ignore Web Audio failures
  }
}

export function playResultFeedback(
  success: boolean,
  audioEnabled: boolean,
  hapticEnabled: boolean
): void {
  if (hapticEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(success ? [35, 30, 55] : [80, 40, 80]);
    } catch {
      // Ignore
    }
  }

  if (!audioEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes = success ? [523.25, 659.25, 783.99] : [261.63, 220.0];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.08;
      osc.type = success ? 'sine' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(success ? 0.11 : 0.06, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.15);
    });
  } catch {
    // Ignore
  }
}
