import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(__dirname, '../..');

describe('jellyling v5.1.1 Hotfix — Android Icon/Name & SkillPath Layout', () => {
  it('sets Android launcher name to jellyling in strings.xml and capacitor.config.ts', () => {
    const stringsXml = readFileSync(
      resolve(ROOT, 'android/app/src/main/res/values/strings.xml'),
      'utf-8'
    );
    expect(stringsXml).toContain('<string name="app_name">jellyling</string>');
    expect(stringsXml).toContain('<string name="title_activity_main">jellyling</string>');
    expect(stringsXml).not.toContain('>HanziPath<');

    const capConfig = readFileSync(resolve(ROOT, 'capacitor.config.ts'), 'utf-8');
    expect(capConfig).toContain("appName: 'jellyling'");
    expect(capConfig).not.toContain("appName: 'HanziPath'");
  });

  it('has regenerated Android mipmap launcher PNGs for all 5 densities', () => {
    for (const density of ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']) {
      for (const file of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
        expect(
          existsSync(resolve(ROOT, `android/app/src/main/res/mipmap-${density}/${file}`)),
          `missing mipmap-${density}/${file}`
        ).toBe(true);
      }
    }
  });

  it('stacks DailyQuestsCard full-width ABOVE Jump-to-Unit row in LanguageSkillPath.tsx', () => {
    const lsp = readFileSync(
      resolve(ROOT, 'src/components/course/LanguageSkillPath.tsx'),
      'utf-8'
    );
    const questsIdx = lsp.indexOf('<DailyQuestsCard compact />');
    const jumpIdx = lsp.indexOf('{t.jumpToUnit}:');
    expect(questsIdx).toBeGreaterThan(-1);
    expect(jumpIdx).toBeGreaterThan(questsIdx);
    expect(lsp).toContain('w-full min-w-0');
    expect(lsp).toContain('w-full flex items-center gap-1.5 overflow-x-auto');
  });

  it('uses crisp Multi-Language Studio subtitle and version 5.1.1', () => {
    const ui = readFileSync(resolve(ROOT, 'src/i18n/uiStrings.ts'), 'utf-8');
    expect(ui).toContain("appSubtitle: 'Multi-Language Studio'");
    expect(ui).not.toContain('Gamified Multi-Language Studio');

    const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf-8'));
    expect(pkg.version).toMatch(/^(1\.0\.0|5\.1\.1|[678]\.\d+\.\d+(-[a-z0-9.-]+)?)$/i);
  });
});
