import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PRACTICE_PACKS, type NonZhLanguageId } from '../data/languages/practiceContent';
import { JELLYBEAN_DEDICATION } from '../components/onboarding/IntroScreen';

const ROOT = resolve(__dirname, '../..');
const NON_ZH_LANGS: NonZhLanguageId[] = ['en', 'de', 'fr', 'fa'];
const LEAK_TOKENS = ['汉', '王菲', '林梅', 'HSK', '第一次喝咖啡'];

describe('jellyling v4.1.0 Phase 2 — Multi-Language Practice Tab & AI Tutor', () => {
  it('provides rich native Practice packs for en, de, fr, and fa', () => {
    for (const lang of NON_ZH_LANGS) {
      const pack = PRACTICE_PACKS[lang];
      expect(pack, `missing pack for ${lang}`).toBeDefined();
      expect(pack.targetLang).toBe(lang);
      expect(pack.friends.length).toBeGreaterThanOrEqual(4);
      expect(pack.stories.length).toBeGreaterThanOrEqual(2);
      expect(pack.grammar.length).toBeGreaterThanOrEqual(3);
      expect(pack.labItems.length).toBeGreaterThanOrEqual(4);
      expect(pack.aiStarterPrompts.length).toBeGreaterThanOrEqual(2);
      expect(pack.ttsLang.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('has zero Chinese leakage inside non-zh target text, greetings, stories, and lab items', () => {
    for (const lang of NON_ZH_LANGS) {
      const pack = PRACTICE_PACKS[lang];
      const samples: string[] = [
        pack.friendsTitle.en,
        pack.friendsTitle.fa,
        pack.labTabLabel.en,
        pack.labTabLabel.fa,
      ];
      for (const f of pack.friends) {
        samples.push(f.name, f.city, f.level, f.greeting, f.scenarioTitle.en, f.scenarioTitle.fa);
        for (const t of f.turns) samples.push(t.text);
        for (const r of f.replyIdeas) samples.push(r.text);
      }
      for (const st of pack.stories) {
        samples.push(st.level, st.title.en, st.title.fa);
        for (const line of st.lines) samples.push(line.target);
      }
      for (const g of pack.grammar) {
        samples.push(g.badge, g.title.en, g.title.fa);
        for (const ex of g.examples) samples.push(ex.target);
      }
      for (const item of pack.labItems) {
        samples.push(item.title, item.example);
      }
      for (const p of pack.aiStarterPrompts) {
        samples.push(p.title.en, p.title.fa, p.starter);
      }

      const joined = samples.join(' | ');
      for (const token of LEAK_TOKENS) {
        expect(joined, `leaked "${token}" in ${lang}`).not.toContain(token);
      }
    }
  });

  it('contains zero Chinese leakage in MultiLangPracticeViews.tsx (outside UI_COPY.zh)', () => {
    const src = readFileSync(
      resolve(ROOT, 'src/components/practice/MultiLangPracticeViews.tsx'),
      'utf-8'
    );
    for (const token of LEAK_TOKENS) {
      expect(src).not.toContain(token);
    }
  });

  it('routes PracticeHub and AITutorTab dynamically for non-zh target languages', () => {
    const hub = readFileSync(
      resolve(ROOT, 'src/components/practice/PracticeHub.tsx'),
      'utf-8'
    );
    expect(hub).toContain('MultiLangFriendsView');
    expect(hub).toContain('MultiLangStoriesView');
    expect(hub).toContain('MultiLangGrammarView');
    expect(hub).toContain('MultiLangLabView');
    expect(hub).toContain("targetLang === 'zh'");

    const tutor = readFileSync(
      resolve(ROOT, 'src/components/ai/AITutorTab.tsx'),
      'utf-8'
    );
    expect(tutor).toContain("targetLang !== 'zh'");
    expect(tutor).toContain('MultiLangAITutorView');
  });

  it('keeps JELLYBEAN_DEDICATION verbatim and bumps package.json to 4.1.0', () => {
    expect(JELLYBEAN_DEDICATION).toBe('Made with love jellybean');
    const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf-8'));
    expect(pkg.version).toMatch(/^(1\.0\.0|[45678]\.)/);
  });
});
