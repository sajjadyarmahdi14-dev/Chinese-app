export interface LessonCheckpoint {
  targetLang: string;
  lessonId: string;
  stepIndex: number;
  isReviewRound: boolean;
  missedExerciseIds: string[];
  correctCount: number;
  answeredTotal: number;
  bonusXp: number;
  combo: number;
  totalSteps: number;
  updatedAt: number;
}

export const LESSON_CHECKPOINTS_KEY = 'hanzipath_lesson_checkpoints_v1';

function makeKey(targetLang: string, lessonId: string): string {
  return `${targetLang.trim().toLowerCase()}::${lessonId.trim()}`;
}

function readAll(): Record<string, LessonCheckpoint> {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(LESSON_CHECKPOINTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(data: Record<string, LessonCheckpoint>): void {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') return;
  try {
    window.localStorage.setItem(LESSON_CHECKPOINTS_KEY, JSON.stringify(data));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function saveLessonCheckpoint(checkpoint: LessonCheckpoint): void {
  if (!checkpoint.targetLang || !checkpoint.lessonId) return;
  if (checkpoint.stepIndex <= 0 && !checkpoint.isReviewRound && checkpoint.missedExerciseIds.length === 0) {
    clearLessonCheckpoint(checkpoint.targetLang, checkpoint.lessonId);
    return;
  }
  const all = readAll();
  all[makeKey(checkpoint.targetLang, checkpoint.lessonId)] = {
    ...checkpoint,
    updatedAt: checkpoint.updatedAt || Date.now(),
  };
  writeAll(all);
}

export function loadLessonCheckpoint(
  targetLang: string,
  lessonId: string
): LessonCheckpoint | null {
  if (!targetLang || !lessonId) return null;
  const all = readAll();
  const entry = all[makeKey(targetLang, lessonId)];
  if (!entry || typeof entry.stepIndex !== 'number' || entry.stepIndex < 0) {
    return null;
  }
  if (entry.stepIndex === 0 && !entry.isReviewRound && (!entry.missedExerciseIds || entry.missedExerciseIds.length === 0)) {
    return null;
  }
  return {
    ...entry,
    missedExerciseIds: Array.isArray(entry.missedExerciseIds) ? entry.missedExerciseIds : [],
  };
}

export function clearLessonCheckpoint(targetLang: string, lessonId: string): void {
  if (!targetLang || !lessonId) return;
  const all = readAll();
  const key = makeKey(targetLang, lessonId);
  if (key in all) {
    delete all[key];
    writeAll(all);
  }
}

export function listLessonCheckpoints(): LessonCheckpoint[] {
  return Object.values(readAll()).sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
}
