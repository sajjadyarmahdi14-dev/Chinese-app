import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(__dirname, '../..');
const readText = (rel: string) => readFileSync(resolve(root, rel), 'utf8');

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...walkFiles(full));
    } else if (/\.(ts|tsx|js|jsx|html|css|json)$/.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

describe('jellyling v1.0.0 OFFICIAL — Lion & Sun flag, Profile isolation & clean versioning', () => {
  it('sets package.json and package-lock.json version to 1.0.0', () => {
    const pkg = JSON.parse(readText('package.json'));
    const lock = JSON.parse(readText('package-lock.json'));
    expect(pkg.version).toBe('1.0.0');
    expect(lock.version).toBe('1.0.0');
  });

  it('provides custom Lion & Sun SVG flag for Persian (fa) and removes ALL raw 🇮🇷 emojis from src/', () => {
    const flagComp = readText('src/components/common/LanguageFlag.tsx');
    expect(flagComp).toContain('#239f40');
    expect(flagComp).toContain('#da0000');
    expect(flagComp).toContain('Lion & Sun');
    expect(flagComp).toContain('شیر و خورشید');

    const files = [...walkFiles(resolve(root, 'src')), resolve(root, 'index.html')];
    for (const f of files) {
      if (f.includes('v100_final_isolation.test.ts')) continue;
      const content = readFileSync(f, 'utf8');
      expect(content.includes('🇮🇷'), `Found raw IR emoji in ${f}`).toBe(false);
    }

    for (const consumer of [
      'src/components/profile/ProfileTab.tsx',
      'src/components/layout/TopHeader.tsx',
      'src/components/onboarding/OnboardingModal.tsx',
      'src/components/profile/VoiceStudioCard.tsx',
      'src/components/course/LanguageSkillPath.tsx',
    ]) {
      expect(readText(consumer)).toContain('LanguageFlag');
    }
  });

  it('isolates ProfileTab.tsx and AIProviderSettings.tsx from Chinese-only leakage for non-zh courses', () => {
    const profile = readText('src/components/profile/ProfileTab.tsx');
    expect(profile).toContain('CEFR A1–C2');
    expect(profile).toContain('Vocab / SRS');
    expect(profile).toContain('Pronunciation Hints');
    expect(profile).toContain("targetLang === 'zh' && (");
    expect(profile).toContain('Offline-first multi-language learning studio');

    expect(profile).not.toContain('English-to-Mandarin');
    expect(profile).not.toContain('unlocked Hanzi');
    expect(profile).not.toContain('Crisp web Mandarin audio stream');
    expect(profile).not.toContain('Mandarin Audio Engine Preference');
    expect(profile).not.toContain('v7.0.0');

    const aiSettings = readText('src/components/ai/AIProviderSettings.tsx');
    expect(aiSettings).not.toContain('Pinyin Lab, Hanzi Writer');
    expect(aiSettings).toContain('Practice Hub, Voice Studio');
  });

  it('uses v1.0.0 consistently across visible UI labels', () => {
    expect(readText('src/components/profile/ProfileTab.tsx')).toContain('jellyling v1.0.0');
    expect(readText('src/components/onboarding/OnboardingModal.tsx')).toContain('jellyling v1.0.0');
    expect(readText('src/components/onboarding/IntroScreen.tsx')).toContain('jellyling v1.0.0');
    expect(readText('index.html')).toContain('jellyling v1.0.0');
  });
});
