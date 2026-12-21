import type { ActiveLanguageId, UILanguageId } from '../../../types/app';
import type { CourseExercise, CourseUnit, CourseVocab } from '../types';

type L = Record<UILanguageId, string>;

function pick(lang: UILanguageId, text: L): string {
  return text[lang] ?? text.en;
}

const TONE_MARKS: Record<string, 1 | 2 | 3 | 4> = {
  ā: 1, ē: 1, ī: 1, ō: 1, ū: 1, ǖ: 1,
  á: 2, é: 2, í: 2, ó: 2, ú: 2, ǘ: 2,
  ǎ: 3, ě: 3, ǐ: 3, ǒ: 3, ǔ: 3, ǚ: 3,
  à: 4, è: 4, ì: 4, ò: 4, ù: 4, ǜ: 4,
};

function detectFirstTone(translit?: string): 1 | 2 | 3 | 4 | 5 {
  if (!translit) return 5;
  for (const ch of translit.toLowerCase()) {
    if (TONE_MARKS[ch]) return TONE_MARKS[ch];
  }
  return 5;
}

function cleanTokens(sentence: string): string[] {
  return sentence
    .replace(/[.,!?;:؟،。！？；：«»"“”„']/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function buildDistractors(targetNative: string, pool: CourseVocab[], fallback: string[]): string[] {
  const out: string[] = [];
  for (const v of pool) {
    if (v.native && v.native !== targetNative && !out.includes(v.native)) {
      out.push(v.native);
    }
    if (out.length === 3) break;
  }
  for (const f of fallback) {
    if (f !== targetNative && !out.includes(f)) {
      out.push(f);
    }
    if (out.length === 3) break;
  }
  return out;
}

function makeFallbackMeanings(lang: UILanguageId): string[] {
  return [
    pick(lang, { fa: 'امروز', en: 'today', zh: '今天' }),
    pick(lang, { fa: 'دوست', en: 'friend', zh: '朋友' }),
    pick(lang, { fa: 'خانه', en: 'home', zh: '家' }),
    pick(lang, { fa: 'کتاب', en: 'book', zh: '书' }),
  ];
}

function stripLeadingArticle(target: string, article?: string): string {
  if (!article) return target;
  const re = new RegExp(`^${article}\\s+`, 'i');
  return target.replace(re, '').trim();
}

/**
 * Deterministically enriches every lesson in a course pack with varied,
 * non-duplicate reinforcement exercises derived directly from the lesson's
 * own vocabulary, examples, articles (DE/FR), and tones (ZH).
 */
export function boostCourseUnits(
  units: CourseUnit[],
  nativeLang: UILanguageId,
  targetLang: ActiveLanguageId,
  minPerLesson: number
): CourseUnit[] {
  const globalVocab: CourseVocab[] = units.flatMap((u) => u.lessons.flatMap((l) => l.vocab));
  const fallbackMeanings = makeFallbackMeanings(nativeLang);

  return units.map((unit) => ({
    ...unit,
    lessons: unit.lessons.map((lesson) => {
      const existing = lesson.exercises;
      if (existing.length >= minPerLesson) return lesson;

      const added: CourseExercise[] = [];
      const prefix = `${nativeLang}-${targetLang}-${lesson.id}`;
      const existingTypes = new Set(existing.map((e) => e.type));
      const pool = [...lesson.vocab, ...globalVocab];
      const v0 = lesson.vocab[0];
      const v1 = lesson.vocab[1] ?? v0;
      const v2 = lesson.vocab[2] ?? v0;

      const nextId = (tag: string) => `${prefix}-bx-${tag}-${added.length + 1}`;
      const pushIfNeeded = (ex: CourseExercise) => {
        if (existing.length + added.length < minPerLesson) {
          added.push(ex);
        }
      };

      // 1. Warm-up flashcard exposure (prioritize a vocab item not yet featured)
      if (v0) {
        const cardItem = lesson.vocab.length > 1 ? v1 : v0;
        pushIfNeeded({
          id: nextId('flash'),
          type: 'flashcard',
          prompt: pick(nativeLang, {
            fa: 'مرور سریع لغت کلیدی',
            en: 'Key Vocabulary Warm-Up',
            zh: '核心词汇预热',
          }),
          targetText: cardItem.target,
          transliteration: cardItem.transliteration,
          audioText: cardItem.audioText ?? cardItem.target,
          options: [cardItem.native],
          exampleTarget: cardItem.exampleTarget,
          exampleTranslit: cardItem.exampleTranslit,
          exampleNative: cardItem.exampleNative,
          mnemonic: cardItem.mnemonic,
          article: cardItem.article,
          strokeChar: cardItem.hanziChars?.[0],
        });
      }

      // 2. Language-specific drill (DE/FR article-trainer or ZH tone-trainer)
      if ((targetLang === 'de' || targetLang === 'fr') && lesson.vocab.some((v) => v.article)) {
        const artItem = lesson.vocab.find((v) => v.article)!;
        const noun = stripLeadingArticle(artItem.target, artItem.article);
        const options = targetLang === 'de' ? ['der', 'die', 'das'] : ['le', 'la', 'les'];
        const correct = options.includes(artItem.article!) ? artItem.article! : options[0];
        pushIfNeeded({
          id: nextId('art'),
          type: 'article-trainer',
          prompt: pick(nativeLang, {
            fa: `آرتیکل درست «${noun}» (${artItem.native}) کدام است؟`,
            en: `Pick the article for "${noun}" (${artItem.native})`,
            zh: `选择 “${noun}”（${artItem.native}）的冠词`,
          }),
          targetText: `___ ${noun}`,
          audioText: artItem.audioText ?? artItem.target,
          articleOptions: options,
          correctArticle: correct,
          explanation: pick(nativeLang, {
            fa: `شکل درست: «${correct} ${noun}» (${artItem.native}).`,
            en: `Correct form: "${correct} ${noun}" (${artItem.native}).`,
            zh: `正确形式：“${correct} ${noun}”（${artItem.native}）。`,
          }),
        });
      } else if (targetLang === 'zh' && v0?.transliteration) {
        const toneItem = lesson.vocab.find((v) => detectFirstTone(v.transliteration) !== 5) ?? v0;
        const tone = detectFirstTone(toneItem.transliteration);
        const syllable = toneItem.transliteration?.split(/\s+/)[0] ?? toneItem.target;
        pushIfNeeded({
          id: nextId('tone'),
          type: 'tone-trainer',
          prompt: pick(nativeLang, {
            fa: `گوش دهید: تون هجای اول «${toneItem.target}» چیست؟`,
            en: `Listen: what is the first tone of "${toneItem.target}"?`,
            zh: `听音判断 “${toneItem.target}” 首字声调`,
          }),
          targetText: toneItem.target,
          syllable,
          audioText: toneItem.audioText ?? toneItem.target,
          correctTone: tone,
          explanation: pick(nativeLang, {
            fa: `تلفظ: ${toneItem.target} (${toneItem.transliteration}) — «${toneItem.native}».`,
            en: `Pronunciation: ${toneItem.target} (${toneItem.transliteration}) — "${toneItem.native}".`,
            zh: `发音：${toneItem.target}（${toneItem.transliteration}）——“${toneItem.native}”。`,
          }),
        });
      }

      // 3. Listening comprehension with slow audio support
      if (v0) {
        const listenItem = lesson.vocab.length > 2 ? v2 : v0;
        const distractors = buildDistractors(listenItem.native, pool, fallbackMeanings);
        const options = [distractors[0], listenItem.native, distractors[1], distractors[2]];
        pushIfNeeded({
          id: nextId('listen'),
          type: 'listening',
          prompt: pick(nativeLang, {
            fa: 'گوش دهید (عادی یا آهسته ۰.۷×) و معنی درست را بزنید',
            en: 'Listen (normal or 0.7× slow) and pick the meaning',
            zh: '听音频（正常或 0.7× 慢速）并选择正确释义',
          }),
          audioText: listenItem.audioText ?? listenItem.target,
          targetText: listenItem.target,
          transliteration: listenItem.transliteration,
          options,
          correctIndex: 1,
          explanation: pick(nativeLang, {
            fa: `«${listenItem.target}» یعنی «${listenItem.native}».`,
            en: `"${listenItem.target}" means "${listenItem.native}".`,
            zh: `“${listenItem.target}” 的意思是“${listenItem.native}”。`,
          }),
        });
      }

      // 4. Active recall multiple-choice using a distinct vocab item
      if (v0) {
        const mcItem = v0;
        const distractors = buildDistractors(mcItem.native, pool, fallbackMeanings);
        const options = [mcItem.native, distractors[0], distractors[1], distractors[2]];
        pushIfNeeded({
          id: nextId('mc'),
          type: 'multiple-choice',
          prompt: pick(nativeLang, {
            fa: `معنای «${mcItem.target}» چیست؟`,
            en: `What does "${mcItem.target}" mean?`,
            zh: `“${mcItem.target}” 是什么意思？`,
          }),
          targetText: mcItem.target,
          transliteration: mcItem.transliteration,
          audioText: mcItem.audioText ?? mcItem.target,
          options,
          correctIndex: 0,
          explanation: pick(nativeLang, {
            fa: `${mcItem.target} ← ${mcItem.native}. مثال: ${mcItem.exampleTarget}`,
            en: `${mcItem.target} → ${mcItem.native}. Example: ${mcItem.exampleTarget}`,
            zh: `${mcItem.target} → ${mcItem.native}。例句：${mcItem.exampleTarget}`,
          }),
        });
      }

      // 5. Pair-match game with up to 4 lesson/unit pairs
      if (lesson.vocab.length >= 2) {
        const pairPool: CourseVocab[] = [...lesson.vocab];
        for (const g of globalVocab) {
          if (pairPool.length >= 4) break;
          if (!pairPool.some((p) => p.target === g.target)) {
            pairPool.push(g);
          }
        }
        pushIfNeeded({
          id: nextId('match'),
          type: 'pair-match',
          prompt: pick(nativeLang, {
            fa: 'جفت‌های این درس را سریع به هم وصل کنید',
            en: 'Match the key pairs from this lesson',
            zh: '快速匹配本课核心词组',
          }),
          pairs: pairPool.slice(0, 4).map((p, idx) => ({
            id: `bp${idx + 1}`,
            target: p.target,
            translit: p.transliteration,
            native: p.native,
            audioText: p.audioText ?? p.target,
          })),
        });
      }

      // 6. Word-bank sentence builder from exampleTarget (for space-delimited languages)
      if (targetLang !== 'zh' && v0?.exampleTarget) {
        const tokens = cleanTokens(v0.exampleTarget);
        if (tokens.length >= 3 && tokens.length <= 8) {
          const reversed = [...tokens].reverse();
          const distractor = v1 && !tokens.includes(v1.target.split(/\s+/)[0]) ? v1.target.split(/\s+/)[0] : undefined;
          const wordBank = distractor ? [...reversed, distractor] : reversed;
          pushIfNeeded({
            id: nextId('wb'),
            type: 'word-bank',
            prompt: pick(nativeLang, {
              fa: `جمله را مرتب کنید: «${v0.exampleNative}»`,
              en: `Build the sentence: "${v0.exampleNative}"`,
              zh: `组句：“${v0.exampleNative}”`,
            }),
            targetText: tokens.join(' '),
            audioText: v0.exampleTarget,
            wordBank,
            answerTokens: tokens,
            hint: pick(nativeLang, {
              fa: `شروع جمله با «${tokens[0]}» است.`,
              en: `Starts with "${tokens[0]}".`,
              zh: `句子以 “${tokens[0]}” 开头。`,
            }),
          });
        }
      }

      // 7. Speaking pronunciation practice
      if (v0 && (!existingTypes.has('speaking') || existing.length + added.length < minPerLesson)) {
        const speakText = v0.exampleTarget || v0.target;
        pushIfNeeded({
          id: nextId('speak'),
          type: 'speaking',
          prompt: pick(nativeLang, {
            fa: `با صدای بلند تکرار کنید: «${speakText}»`,
            en: `Say aloud: "${speakText}"`,
            zh: `大声跟读：“${speakText}”`,
          }),
          targetText: speakText,
          expectedSpeech: speakText,
          audioText: speakText,
          transliteration: v0.exampleTranslit ?? v0.transliteration,
        });
      }

      // 8. Second listening/recall drill if still below minPerLesson (e.g., zh 8/lesson)
      if (v1) {
        const uniqueTargetDistractors: string[] = [];
        for (const p of pool) {
          if (p.target !== v1.target && !uniqueTargetDistractors.includes(p.target)) {
            uniqueTargetDistractors.push(p.target);
          }
          if (uniqueTargetDistractors.length === 3) break;
        }
        const useTargetOpts = uniqueTargetDistractors.length === 3;
        const distractors = buildDistractors(v1.native, pool, fallbackMeanings);
        const options = useTargetOpts
          ? [v1.target, ...uniqueTargetDistractors]
          : [distractors[0], distractors[1], v1.native, distractors[2]];
        pushIfNeeded({
          id: nextId('mc2'),
          type: 'multiple-choice',
          prompt: pick(nativeLang, {
            fa: `کدام عبارت به معنای «${v1.native}» است؟`,
            en: `Which phrase means "${v1.native}"?`,
            zh: `哪个表达的意思是“${v1.native}”？`,
          }),
          targetText: v1.target,
          transliteration: v1.transliteration,
          audioText: v1.audioText ?? v1.target,
          options,
          correctIndex: useTargetOpts ? 0 : 2,
          explanation: pick(nativeLang, {
            fa: `پاسخ درست: ${v1.target}${v1.transliteration ? ` (${v1.transliteration})` : ''} = «${v1.native}».`,
            en: `Correct answer: ${v1.target}${v1.transliteration ? ` (${v1.transliteration})` : ''} = "${v1.native}".`,
            zh: `正确答案：${v1.target}${v1.transliteration ? `（${v1.transliteration}）` : ''} = “${v1.native}”。`,
          }),
        });
      }

      // 9. Third extra recall using v2 if still below target (e.g., dense Mandarin lessons)
      if (v2 && existing.length + added.length < minPerLesson) {
        const distractors = buildDistractors(v2.native, pool, fallbackMeanings);
        pushIfNeeded({
          id: nextId('listen2'),
          type: 'listening',
          prompt: pick(nativeLang, {
            fa: 'مرور شنیداری سریع: معنی جمله یا کلمه چیست؟',
            en: 'Quick Listening Check: pick the meaning',
            zh: '快速听力巩固：选择正确含义',
          }),
          audioText: v2.audioText ?? v2.target,
          targetText: v2.target,
          transliteration: v2.transliteration,
          options: [distractors[0], distractors[1], distractors[2], v2.native],
          correctIndex: 3,
          explanation: pick(nativeLang, {
            fa: `«${v2.target}» = «${v2.native}».`,
            en: `"${v2.target}" = "${v2.native}".`,
            zh: `“${v2.target}” = “${v2.native}”。`,
          }),
        });
      }

      // 10. Extra speaking/pronunciation drill on v1 for dense courses (e.g. zh 9/lesson)
      if (v1 && existing.length + added.length < minPerLesson) {
        pushIfNeeded({
          id: nextId('speak2'),
          type: 'speaking',
          prompt: pick(nativeLang, {
            fa: `مرور تلفظ: «${v1.target}» را بگویید`,
            en: `Pronunciation check: say "${v1.target}"`,
            zh: `发音巩固：请读出 “${v1.target}”`,
          }),
          targetText: v1.target,
          expectedSpeech: v1.target,
          audioText: v1.audioText ?? v1.target,
          transliteration: v1.transliteration,
        });
      }

      // 11. Extra flashcard review on v2 if lesson still needs reinforcement
      if (v2 && existing.length + added.length < minPerLesson) {
        pushIfNeeded({
          id: nextId('flash2'),
          type: 'flashcard',
          prompt: pick(nativeLang, {
            fa: 'مرور تکمیلی لغت',
            en: 'Bonus Vocabulary Card',
            zh: '附加词汇巩固',
          }),
          targetText: v2.target,
          transliteration: v2.transliteration,
          audioText: v2.audioText ?? v2.target,
          options: [v2.native],
          exampleTarget: v2.exampleTarget,
          exampleTranslit: v2.exampleTranslit,
          exampleNative: v2.exampleNative,
          mnemonic: v2.mnemonic,
          strokeChar: v2.hanziChars?.[0],
        });
      }

      return {
        ...lesson,
        xpReward: Math.max(lesson.xpReward, 30),
        estimatedMinutes: Math.max(lesson.estimatedMinutes, 4),
        exercises: [...existing, ...added],
      };
    }),
  }));
}
