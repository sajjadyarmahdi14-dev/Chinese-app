import { db } from '../db/storage';
import type { SRSCard, SRSRating } from '../types/app';
import type { LessonData } from '../types/curriculum';

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export function computeNextSM2State(
  card: Pick<SRSCard, 'repetitions' | 'intervalDays' | 'easeFactor' | 'lapses'>,
  rating: SRSRating,
  now = Date.now()
): {
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  dueAt: number;
  lapses: number;
  label: string;
} {
  const qualityMap: Record<SRSRating, number> = {
    1: 1, // Again
    2: 3, // Hard
    3: 4, // Good
    4: 5, // Easy
  };
  const q = qualityMap[rating];

  let easeFactor =
    card.easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;
  easeFactor = Number(easeFactor.toFixed(2));

  if (rating === 1) {
    return {
      repetitions: 0,
      intervalDays: 0,
      easeFactor,
      dueAt: now + 10 * MINUTE_MS,
      lapses: card.lapses + 1,
      label: '10m',
    };
  }

  let intervalDays = 1;
  if (rating === 2) {
    intervalDays =
      card.repetitions === 0 ? 1 : Math.max(1, Math.round(card.intervalDays * 1.2));
  } else if (rating === 3) {
    if (card.repetitions === 0) intervalDays = 1;
    else if (card.repetitions === 1) intervalDays = 6;
    else intervalDays = Math.max(1, Math.round(card.intervalDays * easeFactor));
  } else if (rating === 4) {
    if (card.repetitions === 0) intervalDays = 3;
    else if (card.repetitions === 1) intervalDays = 8;
    else intervalDays = Math.max(2, Math.round(card.intervalDays * easeFactor * 1.3));
  }

  const label =
    intervalDays >= 30
      ? `${Math.round(intervalDays / 30)}mo`
      : `${intervalDays}d`;

  return {
    repetitions: card.repetitions + 1,
    intervalDays,
    easeFactor,
    dueAt: now + intervalDays * DAY_MS,
    lapses: card.lapses,
    label,
  };
}

export async function recordSRSReview(
  card: SRSCard,
  rating: SRSRating
): Promise<SRSCard> {
  const now = Date.now();
  const next = computeNextSM2State(card, rating, now);
  const updated: SRSCard = {
    ...card,
    repetitions: next.repetitions,
    intervalDays: next.intervalDays,
    easeFactor: next.easeFactor,
    dueAt: next.dueAt,
    lapses: next.lapses,
    lastReviewedAt: now,
  };
  await db.srsCards.put(updated);
  return updated;
}

export async function pushLessonToSRS(
  lesson: LessonData,
  missedTerms: string[] = []
): Promise<number> {
  const now = Date.now();
  const missedSet = new Set(missedTerms);
  let addedOrReset = 0;

  await db.transaction('rw', db.srsCards, async () => {
    for (const vocab of lesson.vocabulary) {
      const id = `vocab:${vocab.hanzi}`;
      const existing = await db.srsCards.get(id);
      const wasMissed = missedSet.has(vocab.hanzi);

      if (!existing) {
        await db.srsCards.put({
          id,
          itemType: 'vocab',
          hanzi: vocab.hanzi,
          pinyin: vocab.pinyin,
          english: vocab.english,
          literalBreakdown: vocab.literalBreakdown,
          radicalHint: vocab.radicalHint,
          lessonId: lesson.id,
          repetitions: 0,
          intervalDays: 0,
          easeFactor: 2.5,
          dueAt: now,
          lapses: wasMissed ? 1 : 0,
          createdAt: now,
        });
        addedOrReset++;
      } else if (wasMissed) {
        await db.srsCards.put({
          ...existing,
          repetitions: 0,
          intervalDays: 0,
          dueAt: now,
          lapses: existing.lapses + 1,
        });
        addedOrReset++;
      }
    }

    for (const ch of lesson.characters) {
      const id = `char:${ch.char}`;
      const existing = await db.srsCards.get(id);
      const wasMissed = missedSet.has(ch.char);

      if (!existing) {
        await db.srsCards.put({
          id,
          itemType: 'character',
          hanzi: ch.char,
          pinyin: ch.pinyin,
          english: ch.meaning,
          radicalHint: `${ch.radical} (${ch.radicalMeaning}) — ${ch.mnemonic}`,
          lessonId: lesson.id,
          repetitions: 0,
          intervalDays: 0,
          easeFactor: 2.5,
          dueAt: now,
          lapses: wasMissed ? 1 : 0,
          createdAt: now,
        });
        addedOrReset++;
      } else if (wasMissed) {
        await db.srsCards.put({
          ...existing,
          repetitions: 0,
          intervalDays: 0,
          dueAt: now,
          lapses: existing.lapses + 1,
        });
        addedOrReset++;
      }
    }
  });

  return addedOrReset;
}

export async function getDueSRSCards(): Promise<SRSCard[]> {
  const now = Date.now();
  return db.srsCards.where('dueAt').belowOrEqual(now).sortBy('dueAt');
}

export async function getAllSRSCards(): Promise<SRSCard[]> {
  return db.srsCards.orderBy('dueAt').toArray();
}
