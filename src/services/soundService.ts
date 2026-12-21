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

function playTone(
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  startOffsetSec = 0,
  type: OscillatorType = 'sine',
  peakGain = 0.12
): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Gracefully ignore browser audio policy restrictions
  }
}

/** Soft, tactile wooden tap when selecting tiles or path nodes */
export function playTapSound(): void {
  playTone(460, 620, 0.045, 0, 'triangle', 0.07);
}

/** Subtle gentle pop when opening the microphone */
export function playMicStartSound(): void {
  playTone(440, 660, 0.075, 0, 'sine', 0.08);
  playTone(660, 880, 0.09, 0.055, 'sine', 0.07);
}

/** Crisp, bright double-sparkle for bonus XP earned */
export function playXpSparkleSound(): void {
  playTone(880, 1046.5, 0.08, 0, 'sine', 0.09);
  playTone(1318.5, 1567.98, 0.15, 0.06, 'triangle', 0.08);
}

/** Soft flip chime for flashcards or revealing hints */
export function playFlipSound(): void {
  playTone(380, 520, 0.06, 0, 'triangle', 0.055);
}

/** Cheerful rising two-note ding on a correct answer */
export function playCorrectSound(combo = 1): void {
  const boost = Math.min(4, Math.max(0, combo - 1)) * 28;
  playTone(523.25 + boost, 523.25 + boost, 0.09, 0, 'sine', 0.13);
  playTone(659.25 + boost, 698.46 + boost, 0.18, 0.075, 'triangle', 0.14);
}

/** Gentle, encouraging muted boop on mistake */
export function playMistakeSound(): void {
  playTone(290, 210, 0.18, 0, 'triangle', 0.11);
  playTone(220, 175, 0.16, 0.09, 'sine', 0.08);
}

/** Sparkling streak chime when reaching COMBO x3 / x5 */
export function playComboSound(combo = 3): void {
  const root = combo >= 5 ? 659.25 : 587.33;
  playTone(root, root, 0.08, 0, 'triangle', 0.12);
  playTone(root * 1.25, root * 1.25, 0.09, 0.07, 'triangle', 0.12);
  playTone(root * 1.5, root * 1.5, 0.22, 0.14, 'sine', 0.14);
}

/** Shimmering reward sparkle on opening a Milestone Treasure Chest */
export function playChestSound(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone(freq, freq, idx === notes.length - 1 ? 0.28 : 0.09, idx * 0.07, 'triangle', 0.13);
  });
}

/** Joyful four-note major arpeggio fanfare when finishing a lesson */
export function playLessonCompleteSound(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, idx) => {
    playTone(
      freq,
      freq * 1.01,
      idx === notes.length - 1 ? 0.42 : 0.1,
      idx * 0.085,
      idx % 2 === 0 ? 'sine' : 'triangle',
      0.13
    );
  });
}


/** Crisp rising pop when matching a pair in Tap-the-Pair */
export function playPairMatchSound(combo = 1): void {
  const boost = Math.min(5, Math.max(0, combo - 1)) * 35;
  playTone(580 + boost, 820 + boost, 0.085, 0, 'sine', 0.11);
  playTone(880 + boost, 1046.5 + boost, 0.11, 0.05, 'triangle', 0.08);
}

/** Soft low buzz for an incorrect match or wrong answer */
export function playWrongBuzzSound(): void {
  playTone(195, 145, 0.16, 0, 'sawtooth', 0.06);
  playTone(160, 125, 0.14, 0.07, 'triangle', 0.06);
}
