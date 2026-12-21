import type { CourseVocab, UnitTeachingGuide } from '../data/languages/types';
import type { UILanguageId } from '../types/app';

export type AudioLessonSection =
  | 'grammar'
  | 'pronunciation'
  | 'mistake'
  | 'culture'
  | `vocab-${number}`
  | `example-${number}`;

export interface AudioLessonStep {
  id: string;
  section: AudioLessonSection;
  text: string;
  lang: string;
  role: 'native' | 'target';
}

export function resolveNativeTtsLang(nativeLang: UILanguageId): string {
  if (nativeLang === 'fa') return 'fa-IR';
  if (nativeLang === 'zh') return 'zh-CN';
  return 'en-US';
}

const LEAD_INS: Record<
  UILanguageId,
  {
    grammar: string;
    pronunciation: string;
    mistake: string;
    culture: string;
    meaningPrefix: string;
  }
> = {
  fa: {
    grammar: 'نکته گرامری:',
    pronunciation: 'نکته تلفظ:',
    mistake: 'اشتباه رایج که باید مراقبش باشید:',
    culture: 'نکته کاربردی و فرهنگی:',
    meaningPrefix: 'یعنی:',
  },
  en: {
    grammar: 'Grammar rule:',
    pronunciation: 'Pronunciation tip:',
    mistake: 'Common mistake to avoid:',
    culture: 'Usage and culture tip:',
    meaningPrefix: 'means:',
  },
  zh: {
    grammar: '语法要点：',
    pronunciation: '发音提示：',
    mistake: '常见误区提醒：',
    culture: '实用与文化提示：',
    meaningPrefix: '意思是：',
  },
};

export function buildAudioLessonScript(params: {
  guide: UnitTeachingGuide;
  vocab: CourseVocab[];
  nativeLang: UILanguageId;
  targetTtsLang: string;
}): AudioLessonStep[] {
  const { guide, vocab, nativeLang, targetTtsLang } = params;
  const nativeTts = resolveNativeTtsLang(nativeLang);
  const lead = LEAD_INS[nativeLang];
  const steps: AudioLessonStep[] = [];

  if (guide.grammarRule?.trim()) {
    steps.push({
      id: 'step-grammar',
      section: 'grammar',
      text: `${lead.grammar} ${guide.grammarRule}`,
      lang: nativeTts,
      role: 'native',
    });
  }

  if (guide.pronunciationTip?.trim()) {
    steps.push({
      id: 'step-pronunciation',
      section: 'pronunciation',
      text: `${lead.pronunciation} ${guide.pronunciationTip}`,
      lang: nativeTts,
      role: 'native',
    });
  }

  if (guide.commonMistake?.trim()) {
    steps.push({
      id: 'step-mistake',
      section: 'mistake',
      text: `${lead.mistake} ${guide.commonMistake}`,
      lang: nativeTts,
      role: 'native',
    });
  }

  if (guide.culturalNote?.trim()) {
    steps.push({
      id: 'step-culture',
      section: 'culture',
      text: `${lead.culture} ${guide.culturalNote}`,
      lang: nativeTts,
      role: 'native',
    });
  }

  vocab.slice(0, 6).forEach((v, idx) => {
    steps.push({
      id: `step-vocab-t-${idx}`,
      section: `vocab-${idx}`,
      text: v.audioText ?? v.target,
      lang: targetTtsLang,
      role: 'target',
    });
    steps.push({
      id: `step-vocab-n-${idx}`,
      section: `vocab-${idx}`,
      text: `${lead.meaningPrefix} ${v.native}`,
      lang: nativeTts,
      role: 'native',
    });
  });

  guide.examples.slice(0, 3).forEach((ex, idx) => {
    steps.push({
      id: `step-example-t-${idx}`,
      section: `example-${idx}`,
      text: ex.target,
      lang: targetTtsLang,
      role: 'target',
    });
    steps.push({
      id: `step-example-n-${idx}`,
      section: `example-${idx}`,
      text: ex.meaning,
      lang: nativeTts,
      role: 'native',
    });
  });

  return steps;
}
