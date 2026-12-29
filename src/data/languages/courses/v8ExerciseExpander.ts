import type { ActiveLanguageId, UILanguageId } from '../../../types/app';
import type { CourseExercise } from '../types';

export interface ExpanderVocabItem {
  target: string;
  translit?: string;
  meaning: Record<UILanguageId, string>;
  exampleTarget: string;
  exampleTranslit?: string;
  exampleNative: Record<UILanguageId, string>;
  tone?: 1 | 2 | 3 | 4 | 5;
  syllable?: string;
  article?: 'der' | 'die' | 'das' | 'le' | 'la' | 'les' | 'un' | 'une';
}

export interface ExpanderUnitSeed {
  id: string;
  title: Record<UILanguageId, string>;
  grammarRule: Record<UILanguageId, string>;
  pronunciationTip: Record<UILanguageId, string>;
  vocab: ExpanderVocabItem[];
}

function makeExplanation(
  nativeLang: UILanguageId,
  target: string,
  meaning: string,
  note: string,
  translit?: string
): string {
  const display = translit ? `${target} (${translit})` : target;
  if (nativeLang === 'fa') {
    return `«${display}» یعنی «${meaning}». ${note}`;
  }
  if (nativeLang === 'zh') {
    return `“${display}” 的意思是“${meaning}”。${note}`;
  }
  return `"${display}" means "${meaning}". ${note}`;
}

function rotateOptions<T>(items: T[], shift: number): T[] {
  const n = items.length;
  if (n === 0) return items;
  const s = ((shift % n) + n) % n;
  return items.map((_, i) => items[(i + s) % n]);
}

function buildClozePrompt(sentence: string, word: string): string {
  const cleanWord = word.trim();
  if (!cleanWord) return `${sentence} (___)`;
  if (sentence.includes(cleanWord)) {
    return sentence.replace(cleanWord, '___');
  }
  const stripped = cleanWord.replace(/^(der|die|das|le|la|les|l’|l'|un|une)\s+/i, '').trim();
  if (stripped && sentence.toLowerCase().includes(stripped.toLowerCase())) {
    const idx = sentence.toLowerCase().indexOf(stripped.toLowerCase());
    return `${sentence.slice(0, idx)}___${sentence.slice(idx + stripped.length)}`;
  }
  return `${sentence} → ___`;
}

function tokenizeSentence(targetLang: ActiveLanguageId, text: string): string[] {
  const cleaned =
    targetLang === 'zh'
      ? Array.from(text.replace(/[！？。，、.!?,]/g, '')).filter((c) => c.trim())
      : text.replace(/[!?.,;:«»"“”]/g, '').split(/\s+/).filter(Boolean);
  return cleaned.slice(0, 6);
}

/**
 * Deterministically expands each stage's base exercises (8 or 10) to **4×** (32 or 40)
 * using genuinely varied pedagogical drills derived from the unit's real vocab,
 * example sentences, grammar rules, and pronunciation tips.
 *
 * Baseline v7.0.0: 100 units × 1,200 stages × (11×8 + 10 = 98/unit) = 9,800 exercises.
 * v8.0.0 (4×):     100 units × 1,200 stages × (11×32 + 40 = 392/unit) = 39,200 exercises.
 */
export function expandStageExercises4x(
  unitSeed: ExpanderUnitSeed,
  stageIdx: number,
  targetLang: ActiveLanguageId,
  nativeLang: UILanguageId,
  baseExercises: CourseExercise[]
): CourseExercise[] {
  const vocab = unitSeed.vocab;
  const n = vocab.length;
  if (n < 4) return baseExercises;

  const targetCount = baseExercises.length * 4;
  const out: CourseExercise[] = [...baseExercises];
  const prefix = `${unitSeed.id}-s${stageIdx + 1}-v8`;
  const rule = unitSeed.grammarRule[nativeLang];
  const pronTip = unitSeed.pronunciationTip[nativeLang];

  const t = {
    reverseMc:
      nativeLang === 'fa'
        ? 'معادل درست این عبارت را انتخاب کنید'
        : nativeLang === 'zh'
        ? '请选择对应的外语表达'
        : 'Choose the matching phrase',
    slowListen:
      nativeLang === 'fa'
        ? 'بشنوید (۰.۷× آهسته) و معنی را انتخاب کنید'
        : nativeLang === 'zh'
        ? '慢速听音（0.7×）并选择意思'
        : 'Slow Listening (0.7×) — pick the meaning',
    cloze:
      nativeLang === 'fa'
        ? 'جای خالی را در جمله کامل کنید'
        : nativeLang === 'zh'
        ? '在句子中填入正确的词'
        : 'Fill in the blank',
    contrastMc:
      nativeLang === 'fa'
        ? 'کدام گزینه با این جمله و مفهوم هماهنگ است؟'
        : nativeLang === 'zh'
        ? '哪个词最符合该语境？'
        : 'Pick the word that matches this context',
    wordBank:
      nativeLang === 'fa'
        ? 'جمله را با کلمه‌ها بسازید'
        : nativeLang === 'zh'
        ? '用词块拼出句子'
        : 'Build the sentence from the word bank',
    pairMatch:
      nativeLang === 'fa'
        ? 'مرور سریع: جفت‌ها را وصل کنید'
        : nativeLang === 'zh'
        ? '快速配对巩固'
        : 'Rapid recall: match the pairs',
    flashReview:
      nativeLang === 'fa'
        ? 'مرور واژه و جمله نمونه با صدا'
        : nativeLang === 'zh'
        ? '复习词汇与例句发音'
        : 'Review word & example sentence with audio',
    speak:
      nativeLang === 'fa'
        ? 'تلفظ را با صدای بلند تکرار کنید'
        : nativeLang === 'zh'
        ? '跟读这句话练习发音'
        : 'Shadow & speak this phrase aloud',
    listenFast:
      nativeLang === 'fa'
        ? 'درک شنیداری (۱.۰×): معنی چیست؟'
        : nativeLang === 'zh'
        ? '正常语速听音（1.0×）：请选择意思'
        : 'Listening (1.0×): what did you hear?',
    tonePrompt:
      nativeLang === 'fa'
        ? 'آهنگ درست هجا را مشخص کنید'
        : nativeLang === 'zh'
        ? '判断该音节的正确声调'
        : 'Identify the correct tone',
    articlePrompt: (bare: string) =>
      nativeLang === 'fa'
        ? `حرف تعریف درست برای «${bare}» چیست؟`
        : nativeLang === 'zh'
        ? `选择“${bare}”的正确冠词`
        : `Select the correct article for "${bare}"`,
  };

  let slot = 0;
  const pickVocab = (offset: number) => vocab[(stageIdx + slot + offset) % n];

  const makeTargetMc = (idSuffix: string, idx: number, prompt: string, waveNote: string): CourseExercise => {
    const v = vocab[idx % n];
    const distractors = vocab.filter((_, i) => i !== idx % n).slice(0, 3);
    const rotated = rotateOptions([v, ...distractors], idx + stageIdx + slot);
    return {
      id: `${prefix}-${idSuffix}`,
      type: 'multiple-choice',
      prompt,
      targetText: v.meaning[nativeLang],
      audioText: v.target,
      options: rotated.map((item) => item.target),
      correctIndex: rotated.findIndex((item) => item.target === v.target),
      explanation: makeExplanation(nativeLang, v.target, v.meaning[nativeLang], waveNote, v.translit),
    };
  };

  const makeMeaningMc = (idSuffix: string, idx: number, prompt: string, waveNote: string): CourseExercise => {
    const v = vocab[idx % n];
    const distractors = vocab.filter((_, i) => i !== idx % n).slice(0, 3);
    const rotated = rotateOptions([v, ...distractors], idx + stageIdx * 2 + slot);
    return {
      id: `${prefix}-${idSuffix}`,
      type: 'multiple-choice',
      prompt,
      targetText: v.target,
      transliteration: v.translit,
      audioText: v.target,
      options: rotated.map((item) => item.meaning[nativeLang]),
      correctIndex: rotated.findIndex((item) => item.target === v.target),
      explanation: makeExplanation(nativeLang, v.target, v.meaning[nativeLang], waveNote, v.translit),
    };
  };

  while (out.length < targetCount) {
    const wave = Math.floor(slot / baseExercises.length) + 2; // 2, 3, 4
    const stepInWave = slot % baseExercises.length;
    const vIdx = (stageIdx + slot * 2 + wave) % n;
    const v = vocab[vIdx];
    const idBase = `w${wave}-${stepInWave + 1}`;

    switch (slot % 10) {
      case 0: // Reverse Translation MC
        out.push(makeTargetMc(`${idBase}-rev`, vIdx, t.reverseMc, rule));
        break;
      case 1: { // Slow Listening (0.7×)
        const distractors = vocab.filter((_, i) => i !== vIdx).slice(0, 3);
        const rotated = rotateOptions([v, ...distractors], vIdx + wave + slot);
        out.push({
          id: `${prefix}-${idBase}-sli`,
          type: 'listening',
          prompt: t.slowListen,
          audioText: v.target,
          options: rotated.map((item) => item.meaning[nativeLang]),
          correctIndex: rotated.findIndex((item) => item.target === v.target),
          explanation: makeExplanation(nativeLang, v.target, v.meaning[nativeLang], pronTip, v.translit),
        });
        break;
      }
      case 2: { // Cloze / Fill-in-Blank Context
        const clozeLine = buildClozePrompt(v.exampleTarget, v.target);
        const distractors = vocab.filter((_, i) => i !== vIdx).slice(0, 3);
        const rotated = rotateOptions([v, ...distractors], vIdx + stageIdx + wave);
        out.push({
          id: `${prefix}-${idBase}-clz`,
          type: 'multiple-choice',
          prompt: `${t.cloze}: ${v.exampleNative[nativeLang]}`,
          targetText: clozeLine,
          transliteration: v.exampleTranslit,
          audioText: v.exampleTarget,
          options: rotated.map((item) => item.target),
          correctIndex: rotated.findIndex((item) => item.target === v.target),
          explanation: makeExplanation(nativeLang, v.exampleTarget, v.exampleNative[nativeLang], rule, v.exampleTranslit),
        });
        break;
      }
      case 3: { // Word-Bank Sentence Build
        const tokens = tokenizeSentence(targetLang, v.exampleTarget);
        const extra = pickVocab(2).target.split(/\s+/)[0] || '';
        const bank = [...tokens, ...(extra && !tokens.includes(extra) ? [extra] : [])];
        out.push({
          id: `${prefix}-${idBase}-wb`,
          type: 'word-bank',
          prompt: `${t.wordBank}: "${v.exampleNative[nativeLang]}"`,
          targetText: v.exampleTarget,
          transliteration: v.exampleTranslit,
          audioText: v.exampleTarget,
          wordBank: bank,
          answerTokens: tokens,
          hint: v.exampleNative[nativeLang],
          explanation: makeExplanation(nativeLang, v.exampleTarget, v.exampleNative[nativeLang], rule, v.exampleTranslit),
        });
        break;
      }
      case 4: { // Pair-Match Sprint
        const slice = [0, 1, 2, 3].map((j) => vocab[(vIdx + j) % n]);
        out.push({
          id: `${prefix}-${idBase}-pm`,
          type: 'pair-match',
          prompt: t.pairMatch,
          pairs: slice.map((item, j) => ({
            id: `${prefix}-${idBase}-p${j}`,
            target: item.target,
            translit: item.translit,
            native: item.meaning[nativeLang],
            audioText: item.target,
          })),
          explanation: `${unitSeed.title[nativeLang]} — ${rule}`,
        });
        break;
      }
      case 5: { // Listening (1.0×)
        const distractors = vocab.filter((_, i) => i !== vIdx).slice(0, 3);
        const rotated = rotateOptions([v, ...distractors], vIdx + slot + 1);
        out.push({
          id: `${prefix}-${idBase}-li`,
          type: 'listening',
          prompt: t.listenFast,
          audioText: v.target,
          options: rotated.map((item) => item.meaning[nativeLang]),
          correctIndex: rotated.findIndex((item) => item.target === v.target),
          explanation: makeExplanation(nativeLang, v.target, v.meaning[nativeLang], pronTip, v.translit),
        });
        break;
      }
      case 6: // Speaking Check
        out.push({
          id: `${prefix}-${idBase}-sp`,
          type: 'speaking',
          prompt: t.speak,
          targetText: wave >= 3 ? v.exampleTarget : v.target,
          transliteration: wave >= 3 ? v.exampleTranslit : v.translit,
          audioText: wave >= 3 ? v.exampleTarget : v.target,
          expectedSpeech: wave >= 3 ? v.exampleTarget : v.target,
          explanation: makeExplanation(
            nativeLang,
            wave >= 3 ? v.exampleTarget : v.target,
            wave >= 3 ? v.exampleNative[nativeLang] : v.meaning[nativeLang],
            pronTip
          ),
        });
        break;
      case 7: // Tone / Article / Context Grammar Focus
        if (targetLang === 'zh' && v.tone && v.syllable) {
          out.push({
            id: `${prefix}-${idBase}-tn`,
            type: 'tone-trainer',
            prompt: t.tonePrompt,
            targetText: v.target,
            syllable: v.syllable,
            audioText: v.target,
            correctTone: v.tone,
            explanation: makeExplanation(nativeLang, v.target, v.meaning[nativeLang], pronTip, v.translit),
          });
        } else if ((targetLang === 'de' || targetLang === 'fr') && v.article) {
          const bare = v.target.replace(/^(der|die|das|le|la|les|l’|l'|un|une)\s*/i, '');
          out.push({
            id: `${prefix}-${idBase}-ar`,
            type: 'article-trainer',
            prompt: t.articlePrompt(bare),
            targetText: bare,
            audioText: v.target,
            articleOptions: targetLang === 'de' ? ['der', 'die', 'das'] : ['le', 'la', 'les'],
            correctArticle: v.article,
            explanation: makeExplanation(nativeLang, v.target, v.meaning[nativeLang], rule, v.translit),
          });
        } else {
          out.push(makeMeaningMc(`${idBase}-ctx`, vIdx, t.contrastMc, rule));
        }
        break;
      case 8: // Contrast Flashcard Review
        out.push({
          id: `${prefix}-${idBase}-fc`,
          type: 'flashcard',
          prompt: t.flashReview,
          targetText: v.target,
          transliteration: v.translit,
          audioText: v.target,
          exampleTarget: v.exampleTarget,
          exampleTranslit: v.exampleTranslit,
          exampleNative: v.exampleNative[nativeLang],
          article: v.article,
          explanation: makeExplanation(nativeLang, v.target, v.meaning[nativeLang], rule, v.translit),
        });
        break;
      default: // Mastery Meaning MC
        out.push(makeMeaningMc(`${idBase}-mc`, vIdx, t.contrastMc, rule));
        break;
    }

    slot += 1;
  }

  return out;
}
