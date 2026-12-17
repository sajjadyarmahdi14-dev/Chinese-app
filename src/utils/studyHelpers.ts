import type { DictionaryEntry, SRSCard } from '../types/app';
import { compareMandarinTranscript } from '../services/speechService';

export interface ClozeExercise {
  maskedHanzi: string;
  fullHanzi: string;
  pinyinHint: string;
  englishHint: string;
  options: string[];
}

export interface ShadowingEvaluation {
  accuracy: number;
  spoken: string;
  charMatches: { char: string; matched: boolean }[];
}

function stripPunctuation(text: string): string {
  return text.replace(/[\s，。！？、；：“”‘’（）().,!?—…\-]/g, '');
}

export function buildClozeExercise(
  card: SRSCard,
  deckPool: SRSCard[],
  dictEntries: DictionaryEntry[]
): ClozeExercise {
  const target = card.hanzi.trim();

  // Prefer the card's own example sentence if it contains target
  let fullHanzi = '';
  let pinyinHint = '';
  let englishHint = '';

  if (card.exampleHanzi && card.exampleHanzi.includes(target) && card.exampleHanzi.length > target.length) {
    fullHanzi = card.exampleHanzi;
    pinyinHint = card.examplePinyin ?? '';
    englishHint = card.exampleEnglish ?? card.english;
  } else {
    const foundDict = dictEntries.find(
      (d) =>
        d.hanzi === target &&
        d.examples.some((ex) => ex.hanzi.includes(target) && ex.hanzi.length > target.length)
    );
    const matchingEx = foundDict?.examples.find(
      (ex) => ex.hanzi.includes(target) && ex.hanzi.length > target.length
    );
    if (matchingEx) {
      fullHanzi = matchingEx.hanzi;
      pinyinHint = matchingEx.pinyin;
      englishHint = matchingEx.english;
    } else {
      // Check any dictionary example that happens to include the word cleanly
      const anyMatch = dictEntries.find((d) =>
        d.examples.some((ex) => ex.hanzi.includes(target) && ex.hanzi.length > target.length + 1)
      );
      const ex2 = anyMatch?.examples.find(
        (ex) => ex.hanzi.includes(target) && ex.hanzi.length > target.length + 1
      );
      if (ex2) {
        fullHanzi = ex2.hanzi;
        pinyinHint = ex2.pinyin;
        englishHint = ex2.english;
      }
    }
  }

  if (!fullHanzi) {
    // Fallback clean pattern so every card remains playable in Cloze mode
    fullHanzi = `请用“${target}”造一个句子。`;
    pinyinHint = `Qǐng yòng “${card.pinyin}” zào yí gè jùzi.`;
    englishHint = `Target meaning: "${card.english}" — pick the matching Hanzi.`;
  }

  const maskedHanzi = fullHanzi.replace(target, ' ______ ');

  const distractorPool = [
    ...deckPool.map((c) => c.hanzi.trim()),
    ...dictEntries.slice(0, 120).map((d) => d.hanzi.trim()),
  ].filter((h) => h && h !== target && h.length <= Math.max(4, target.length + 1));

  const uniqueDistractors = Array.from(new Set(distractorPool))
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  const options = [target, ...uniqueDistractors].sort(() => Math.random() - 0.5);

  return {
    maskedHanzi,
    fullHanzi,
    pinyinHint,
    englishHint,
    options,
  };
}

export function evaluateShadowing(
  targetHanzi: string,
  spokenTranscript: string
): ShadowingEvaluation {
  const exactMatched = compareMandarinTranscript(spokenTranscript, targetHanzi);
  const targetChars = Array.from(stripPunctuation(targetHanzi));
  const spokenChars = Array.from(stripPunctuation(spokenTranscript));

  // Longest Common Subsequence for accurate per-character alignment
  const m = targetChars.length;
  const n = spokenChars.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array<number>(n + 1).fill(0)
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (targetChars[i - 1] === spokenChars[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const matchedPositions = new Set<number>();
  let i = m;
  let j = n;
  while (i > 0 && j > 0) {
    if (targetChars[i - 1] === spokenChars[j - 1]) {
      matchedPositions.add(i - 1);
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  const lcsCount = dp[m][n];
  const accuracy = exactMatched
    ? 100
    : m === 0
      ? 0
      : Math.min(100, Math.round((lcsCount / Math.max(m, n)) * 100));

  let charCursor = 0;
  const charMatches = Array.from(targetHanzi)
    .filter((ch) => !/[\s，。！？、；：“”‘’（）().,!?—…\-]/.test(ch))
    .map((char) => {
      const idx = charCursor++;
      return {
        char,
        matched: exactMatched || matchedPositions.has(idx),
      };
    });

  return {
    accuracy,
    spoken: spokenTranscript,
    charMatches,
  };
}
