import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { getDeepCourseForPair } from '../data/languages/deepCurriculum';

const root = resolve(__dirname, '../..');
const readText = (rel: string) => readFileSync(resolve(root, rel), 'utf8');

describe('jellyling v1.0.1 fixes — dynamic speech errors, Pinyin MC options, writing access & retry skip', () => {
  it('uses dynamic language-aware speech error messages with zero hardcoded "No Mandarin" strings', () => {
    const speech = readText('src/services/speechService.ts');
    expect(speech).toContain('getSpeechLanguageMeta');
    expect(speech).toContain('pickBestTranscriptForLang');
    expect(speech).toContain('French (France)');
    expect(speech).toContain('German (Germany)');
    expect(speech).toContain('Persian (Iran)');
    expect(speech).not.toContain("'No Mandarin speech detected.");
    expect(speech).not.toContain("'Mandarin (zh-CN) speech pack is missing");
    expect(speech).not.toContain("'Mandarin (zh-CN) recognition is not supported");
  });

  it('shows Pinyin on all Chinese MC options and includes pronunciation cues in expanded explanations', () => {
    const glp = readText('src/components/course/GamifiedLessonPlayer.tsx');
    expect(glp).toContain('getOptionPinyin(opt)');
    expect(glp).toContain('vocabByTarget');

    const zhCourse = getDeepCourseForPair('en', 'zh');
    const firstUnit = zhCourse.units[0];
    const expanded = firstUnit.lessons[0].exercises.filter((e) => e.id.includes('-v8-'));
    expect(expanded.length).toBeGreaterThan(0);
    // Expanded Chinese explanations include parenthetical Pinyin cue
    expect(expanded.some((e) => /\([^)]+\)/.test(e.explanation ?? ''))).toBe(true);
  });

  it('exposes Hanzi stroke-order writing from both LanguageSkillPath and GamifiedLessonPlayer', () => {
    const path = readText('src/components/course/LanguageSkillPath.tsx');
    expect(path).toContain("setActiveTab('characters')");
    expect(path).toContain('Write Hanzi');

    const glp = readText('src/components/course/GamifiedLessonPlayer.tsx');
    expect(glp).toContain('HanziWriteModal');
    expect(glp).toContain('openStrokePractice');
    expect(glp).toContain('Stroke Order');
  });

  it('provides localized "Got it — Next" button to skip forced mistake-retry rounds', () => {
    const glp = readText('src/components/course/GamifiedLessonPlayer.tsx');
    expect(glp).toContain('finishLessonNow');
    expect(glp).toContain('Got it — Next');
    expect(glp).toContain('یاد گرفتم، بریم بعدی');
    expect(glp).toContain('懂了，下一课');
  });
});
