const TONE_CHAR_MAP: Record<string, [string, string]> = {
  ā: ['a', '1'],
  á: ['a', '2'],
  ǎ: ['a', '3'],
  à: ['a', '4'],
  ē: ['e', '1'],
  é: ['e', '2'],
  ě: ['e', '3'],
  è: ['e', '4'],
  ī: ['i', '1'],
  í: ['i', '2'],
  ǐ: ['i', '3'],
  ì: ['i', '4'],
  ō: ['o', '1'],
  ó: ['o', '2'],
  ǒ: ['o', '3'],
  ò: ['o', '4'],
  ū: ['u', '1'],
  ú: ['u', '2'],
  ǔ: ['u', '3'],
  ù: ['u', '4'],
  ǖ: ['v', '1'],
  ǘ: ['v', '2'],
  ǚ: ['v', '3'],
  ǜ: ['v', '4'],
  ü: ['v', '5'],
  ń: ['n', '2'],
  ň: ['n', '3'],
  ǹ: ['n', '4'],
};

/** Strips diacritics/tone marks cleanly and removes punctuation/spaces for fuzzy pinyin search. */
export function stripPinyinTones(input: string): string {
  return input
    .toLowerCase()
    .replace(/[üǖǘǚǜ]/g, 'u')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/** Converts tone-marked pinyin like "nǐ hǎo" into numbered pinyin like "ni3 hao3" & "ni3hao3". */
export function toNumberedPinyin(input: string): string {
  const words = input
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const converted = words.map((syllable) => {
    let tone = '';
    let plain = '';
    for (const ch of syllable) {
      const mapped = TONE_CHAR_MAP[ch];
      if (mapped) {
        plain += mapped[0];
        if (!tone && mapped[1] !== '5') {
          tone = mapped[1];
        }
      } else {
        const decomposed = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        if (/^[a-z]$/.test(decomposed)) {
          plain += decomposed;
        }
      }
    }
    return tone ? `${plain}${tone}` : plain;
  });

  const spaced = converted.join(' ');
  const compact = converted.join('');
  return spaced === compact ? spaced : `${spaced} ${compact}`;
}

/** Normalizes numbered/marked pinyin user queries so "ni3 hao3" and "nǐ hǎo" both compare cleanly. */
export function normalizeNumberedQuery(input: string): string {
  const trimmed = input.toLowerCase().trim();
  const hasMarks = /[\u0100-\u024f\u0300-\u036f]/.test(trimmed);
  if (hasMarks) {
    const parts = toNumberedPinyin(trimmed).split(/\s+/);
    return parts[parts.length - 1] ?? '';
  }
  return trimmed.replace(/u:/g, 'v').replace(/[^a-z0-9]/g, '');
}

export function extractUniqueHanzi(text: string): string[] {
  const matches = text.match(/[\u4e00-\u9fff]/g);
  return matches ? Array.from(new Set(matches)) : [];
}
