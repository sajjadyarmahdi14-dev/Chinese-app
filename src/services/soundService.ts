import { loadSettings } from '../db/storage';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function isSoundEnabled(): boolean {
  try {
    return loadSettings().soundEffectsEnabled !== false;
  } catch {
    return true;
  }
}

/**
 * Rich bell/marimba tone synthesizer with optional harmonic overtone + low-pass warmth
 * so SFX feel joyful, glossy, and Duolingo-grade instead of harsh flat sine beeps.
 */
function playNote(
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  startOffsetSec = 0,
  type: OscillatorType = 'triangle',
  peakGain = 0.14,
  harmonicGain = 0
): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(type === 'sawtooth' ? 950 : 3800, now);

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.03);

    // Optional bright bell overtone (2x frequency)
    if (harmonicGain > 0) {
      const over = ctx.createOscillator();
      const overGain = ctx.createGain();
      over.type = 'sine';
      over.frequency.setValueAtTime(freqStart * 2, now);
      if (freqEnd !== freqStart) {
        over.frequency.exponentialRampToValueAtTime(Math.max(80, freqEnd * 2), now + durationSec * 0.7);
      }
      overGain.gain.setValueAtTime(0.0001, now);
      overGain.gain.linearRampToValueAtTime(harmonicGain, now + 0.008);
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 0.65);
      over.connect(overGain);
      overGain.connect(ctx.destination);
      over.start(now);
      over.stop(now + durationSec * 0.75);
    }
  } catch {
    // Gracefully ignore browser audio policy restrictions
  }
}

/** Crisp woody bubble pop when tapping tiles, buttons, or path nodes */
export function playPopSound(): void {
  playNote(380, 690, 0.055, 0, 'sine', 0.085, 0.025);
}

/** Soft, tactile tap alias */
export function playTapSound(): void {
  playPopSound();
}

/** Subtle gentle pop when opening the microphone */
export function playMicStartSound(): void {
  playNote(523.25, 659.25, 0.075, 0, 'sine', 0.08, 0.02);
  playNote(659.25, 987.77, 0.11, 0.05, 'triangle', 0.07, 0.02);
}

/** Crisp sparkling double-chime for bonus XP earned */
export function playXpSparkleSound(): void {
  playNote(1046.5, 1174.66, 0.09, 0, 'sine', 0.09, 0.04);
  playNote(1318.5, 1567.98, 0.18, 0.06, 'triangle', 0.08, 0.035);
}

/** Soft flip chime for flashcards or revealing hints */
export function playFlipSound(): void {
  playNote(420, 620, 0.065, 0, 'triangle', 0.06, 0.015);
}

/** Iconic Duolingo-style crisp bright two-note major bell da-DING! */
export function playCorrectSound(combo = 1): void {
  const semitoneBoost = Math.min(6, Math.max(0, combo - 1));
  const mult = Math.pow(2, semitoneBoost / 12);
  // Crisp C6 -> E6/G6 bright bell chime
  playNote(659.25 * mult, 659.25 * mult, 0.12, 0, 'triangle', 0.14, 0.055);
  playNote(987.77 * mult, 1046.5 * mult, 0.28, 0.075, 'sine', 0.16, 0.07);
}

/** Playful muted descending double-thud (Eb3 -> C3) — warm & never harsh */
export function playWrongBuzzSound(): void {
  playNote(155.56, 138.59, 0.14, 0, 'sawtooth', 0.075);
  playNote(130.81, 110.0, 0.2, 0.085, 'triangle', 0.11);
}

/** Alias for gentle mistake feedback */
export function playMistakeSound(): void {
  playWrongBuzzSound();
}

/** Exciting 3-note rising triad sparkle when reaching COMBO x2 / x3 / x5 */
export function playComboSound(combo = 3): void {
  const root = combo >= 5 ? 659.25 : 587.33;
  playNote(root, root, 0.09, 0, 'triangle', 0.13, 0.045);
  playNote(root * 1.25, root * 1.25, 0.11, 0.065, 'triangle', 0.14, 0.05);
  playNote(root * 1.5, root * 2.0, 0.28, 0.13, 'sine', 0.15, 0.065);
}

/** Sparkling rapid ascending pluck when matching a pair in Tap-the-Pair */
export function playPairMatchSound(combo = 1): void {
  const boost = Math.pow(2, Math.min(6, Math.max(0, combo - 1)) / 12);
  playNote(587.33 * boost, 880 * boost, 0.075, 0, 'sine', 0.11, 0.04);
  playNote(880 * boost, 1174.66 * boost, 0.14, 0.045, 'triangle', 0.10, 0.045);
}

/** Shimmering reward sparkle on opening a Milestone Treasure Chest */
export function playChestSound(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, idx) => {
    playNote(freq, freq, idx === notes.length - 1 ? 0.34 : 0.1, idx * 0.065, 'triangle', 0.13, 0.05);
  });
}

/** Joyful triumphant 5-note major fanfare chord arpeggio on Lesson Complete! */
export function playLessonCompleteSound(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, idx) => {
    const isLast = idx === notes.length - 1;
    playNote(
      freq,
      freq,
      isLast ? 0.55 : 0.13,
      idx * 0.08,
      isLast ? 'sine' : 'triangle',
      isLast ? 0.17 : 0.13,
      isLast ? 0.08 : 0.045
    );
  });
  // Warm supporting chord swell on final hit
  playNote(783.99, 783.99, 0.48, 0.32, 'sine', 0.09);
  playNote(1046.5, 1046.5, 0.52, 0.32, 'sine', 0.1);
}
