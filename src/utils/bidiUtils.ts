export type TextDirection = 'ltr' | 'rtl';

/**
 * Returns the natural writing direction of a target or UI language.
 * French, German, English, and Mandarin Chinese are always LTR.
 */
export function getTargetTextDir(lang?: string): TextDirection {
  const clean = (lang ?? '').trim().toLowerCase();
  if (/^(fa|prs|ar|he|ur|ps|ckb)([-_]|$)/.test(clean)) {
    return 'rtl';
  }
  return 'ltr';
}

export interface BidiSegment {
  text: string;
  dir: TextDirection | null;
}

const HAS_LATIN_OR_CJK = /[A-Za-zÀ-ÖØ-öø-ÿ\u4e00-\u9fff\u3040-\u30ff]/;
const HAS_RTL_SCRIPT = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\u0590-\u05ff]/;

/**
 * Splits feedback/explanation strings so quoted target-language phrases
 * (inside «...», "...", or “...”) can be rendered inside `<bdi dir="ltr">`
 * (or `<bdi dir="rtl">`) without punctuation scrambling in RTL UIs.
 */
export function splitBidiSegments(text: string, targetLang?: string): BidiSegment[] {
  if (!text) return [];
  const targetDir = getTargetTextDir(targetLang);
  const pattern = /(«[^»]+»|"[^"]+"|“[^”]+”)/g;
  const parts: BidiSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ text: text.slice(lastIndex, match.index), dir: null });
    }
    const raw = match[0];
    const openQuote = raw[0];
    const closeQuote = raw[raw.length - 1];
    const inner = raw.slice(1, -1);

    const innerHasLtr = HAS_LATIN_OR_CJK.test(inner);
    const innerHasRtl = HAS_RTL_SCRIPT.test(inner);

    let innerDir: TextDirection | null = null;
    if (innerHasLtr && !innerHasRtl) {
      innerDir = 'ltr';
    } else if (innerHasRtl && !innerHasLtr) {
      innerDir = 'rtl';
    } else if (innerHasLtr && targetDir === 'ltr') {
      innerDir = 'ltr';
    }

    if (innerDir) {
      parts.push({ text: openQuote, dir: null });
      parts.push({ text: inner, dir: innerDir });
      parts.push({ text: closeQuote, dir: null });
    } else {
      parts.push({ text: raw, dir: null });
    }
    lastIndex = match.index + raw.length;
  }

  if (lastIndex < text.length) {
    parts.push({ text: text.slice(lastIndex), dir: null });
  }
  return parts;
}
