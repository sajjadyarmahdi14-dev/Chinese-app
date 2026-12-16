import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const CEDICT_URL =
  'https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz';
const CACHE_DIR = path.resolve(process.cwd(), '.cache');
const RAW_GZ_PATH = path.join(CACHE_DIR, 'cedict_1_0_ts_utf-8_mdbg.txt.gz');
const OUT_DIR = path.resolve(process.cwd(), 'public/dict');
const OUT_PATH = path.join(OUT_DIR, 'cedict-compact.json');
const UNITS_DIR = path.resolve(process.cwd(), 'src/data/curriculum/units');

// Tone placement & numbered-to-tone-mark Pinyin converter (handles u:/v -> ü cleanly)
const TONE_MARKS = {
  a: ['a', 'ā', 'á', 'ǎ', 'à', 'a'],
  e: ['e', 'ē', 'é', 'ě', 'è', 'e'],
  i: ['i', 'ī', 'í', 'ǐ', 'ì', 'i'],
  o: ['o', 'ō', 'ó', 'ǒ', 'ò', 'o'],
  u: ['u', 'ū', 'ú', 'ǔ', 'ù', 'u'],
  v: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ', 'ü'],
  ü: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ', 'ü'],
};

function convertSyllable(rawSyl) {
  const syl = rawSyl.trim();
  const match = syl.match(/^([A-Za-züÜ:·,'-]+?)([1-5])$/);
  if (!match) {
    return syl.replace(/u:/g, 'ü').replace(/U:/g, 'Ü');
  }

  let base = match[1].replace(/u:/gi, (m) => (m[0] === 'U' ? 'Ü' : 'ü'));
  // CEDICT uses "v" for ü in some entries like lv4 / nv3
  base = base.replace(/v/g, 'ü').replace(/V/g, 'Ü');
  const tone = Number(match[2]);
  if (tone < 1 || tone > 5 || tone === 5) {
    return base;
  }

  const lower = base.toLowerCase();
  let markIdx = -1;
  if (lower.includes('a')) {
    markIdx = lower.indexOf('a');
  } else if (lower.includes('e')) {
    markIdx = lower.indexOf('e');
  } else if (lower.includes('ou')) {
    markIdx = lower.indexOf('o');
  } else {
    for (let i = lower.length - 1; i >= 0; i--) {
      if ('iouü'.includes(lower[i])) {
        markIdx = i;
        break;
      }
    }
  }

  if (markIdx < 0) return base;
  const ch = lower[markIdx];
  const table = TONE_MARKS[ch];
  if (!table) return base;

  const isUpper = base[markIdx] !== lower[markIdx];
  let accented = table[tone];
  if (isUpper) accented = accented.toUpperCase();
  return `${base.slice(0, markIdx)}${accented}${base.slice(markIdx + 1)}`;
}

function cedictPinyinToToneMarks(rawPinyin) {
  return rawPinyin
    .split(/\s+/)
    .filter(Boolean)
    .map(convertSyllable)
    .join(' ');
}

function stripPinyinForSearch(rawPinyin) {
  return rawPinyin
    .toLowerCase()
    .replace(/u:/g, 'u')
    .replace(/v/g, 'u')
    .replace(/[üǖǘǚǜ]/g, 'u')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
}

function loadCurriculumHskMap() {
  const hskMap = new Map();
  if (!fs.existsSync(UNITS_DIR)) return hskMap;

  const files = fs
    .readdirSync(UNITS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(UNITS_DIR, file), 'utf8'));
    const hsk = Number(raw.hskLevel || 1);
    for (const lesson of raw.lessons || []) {
      for (const vocab of lesson.vocabulary || []) {
        const w = String(vocab.hanzi || '').trim();
        if (w && (!hskMap.has(w) || hskMap.get(w) > hsk)) {
          hskMap.set(w, hsk);
        }
      }
      for (const ch of lesson.characters || []) {
        const c = String(ch.char || '').trim();
        if (c && (!hskMap.has(c) || hskMap.get(c) > hsk)) {
          hskMap.set(c, hsk);
        }
      }
    }
  }
  return hskMap;
}

function formatInlinePinyinBrackets(def) {
  return def.replace(/\[([^\]]+)\]/g, (_, inner) => {
    const converted = cedictPinyinToToneMarks(inner.trim());
    return converted ? ` (${converted})` : '';
  });
}

function isLowUtilityDef(d) {
  return /^(old |erhua |see |variant of |same as |surname\s|used in (?:names|place|personal)|Taiwan pr\.|abbr\. for )/i.test(
    d.trim()
  );
}

function scoreEntryForRetention(item) {
  const defsJoined = item.defs.join('; ');
  const isVariant = item.defs.every((d) => isLowUtilityDef(d));
  const hasUsefulPrimary = item.defs.length > 0 && !isLowUtilityDef(item.defs[0]);
  const isSurnameOnly =
    item.defs.length === 1 && /^surname\s+/i.test(item.defs[0]);
  const isPureProperNoun = /^[A-Z]/.test(item.p) && !item.hsk;
  const hasClassifier = defsJoined.includes('CL:');

  let score = 0;
  if (item.hsk) score += 2000 - item.hsk * 100;
  if (!isVariant) score += 500;
  if (hasUsefulPrimary) score += 450;
  if (!isSurnameOnly) score += 450;
  if (!isPureProperNoun) score += 300;
  if (hasClassifier) score += 120;
  if (item.s.length === 1) score += 280;
  else if (item.s.length === 2) score += 240;
  else if (item.s.length === 3) score += 150;
  else if (item.s.length === 4) score += 110;
  else score -= item.s.length * 15;

  score += Math.min(item.defs.length, 6) * 25;
  return score;
}

async function ensureRawCedictText() {
  if (fs.existsSync(RAW_GZ_PATH) && fs.statSync(RAW_GZ_PATH).size > 500_000) {
    const gzBuf = fs.readFileSync(RAW_GZ_PATH);
    return zlib.gunzipSync(gzBuf).toString('utf8');
  }

  console.log(`[build-dictionary] Downloading CC-CEDICT from ${CEDICT_URL}...`);
  const res = await fetch(CEDICT_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch CC-CEDICT: HTTP ${res.status}`);
  }
  const arrayBuf = await res.arrayBuffer();
  const buf = Buffer.from(arrayBuf);
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(RAW_GZ_PATH, buf);
  console.log(`[build-dictionary] Cached ${(buf.length / 1024 / 1024).toFixed(2)} MB compressed CC-CEDICT.`);
  return zlib.gunzipSync(buf).toString('utf8');
}

function parseCedict(text, hskMap) {
  const bySimplified = new Map();
  const lines = text.split(/\r?\n/);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;

    const m = line.match(/^(\S+)\s+(\S+)\s+\[([^\]]+)\]\s+\/(.+)\/$/);
    if (!m) continue;

    const trad = m[1].trim();
    const simp = m[2].trim();
    const rawPy = m[3].trim();
    const rawDefs = m[4]
      .split('/')
      .map((d) => d.trim())
      .filter(Boolean);

    if (!simp || rawDefs.length === 0) continue;
    // Skip pure punctuation / latin placeholders
    if (!/[\u4e00-\u9fff]/.test(simp)) continue;

    const cleanDefs = [];
    for (const d of rawDefs) {
      if (d.length > 0 && cleanDefs.length < 6) {
        cleanDefs.push(formatInlinePinyinBrackets(d).replace(/\s{2,}/g, ' ').trim());
      }
    }

    const tonePinyin = cedictPinyinToToneMarks(rawPy);
    const pn = stripPinyinForSearch(rawPy);
    const hsk = hskMap.get(simp) ?? 0;

    // Prefer non-surname, lowercase-pinyin primary sense when multiple entries share the same Simplified headword
    const existing = bySimplified.get(simp);
    const cand = {
      s: simp,
      t: trad === simp ? '' : trad,
      p: tonePinyin,
      pn,
      defs: cleanDefs,
      hsk,
    };
    const candScore = scoreEntryForRetention(cand);

    if (!existing) {
      bySimplified.set(simp, { ...cand, _score: candScore });
    } else if (existing.p === cand.p) {
      const merged = [...existing.defs];
      for (const d of cand.defs) {
        if (!merged.includes(d) && merged.length < 6) merged.push(d);
      }
      if (candScore > existing._score) {
        bySimplified.set(simp, { ...cand, defs: merged, _score: candScore });
      } else {
        existing.defs = merged;
      }
    } else if (candScore > existing._score) {
      // Distinct reading (e.g. lǜ 'green' vs lù 'used in names') — higher-utility reading wins!
      bySimplified.set(simp, { ...cand, _score: candScore });
    }
  }

  return Array.from(bySimplified.values());
}

async function main() {
  // Fast exit if force flag isn't passed and output is already built & fresh enough
  const force = process.argv.includes('--force');
  if (!force && fs.existsSync(OUT_PATH) && fs.statSync(OUT_PATH).size > 1_500_000) {
    console.log(`[build-dictionary] Using existing ${path.relative(process.cwd(), OUT_PATH)}`);
    return;
  }

  const hskMap = loadCurriculumHskMap();
  const rawText = await ensureRawCedictText();
  const allSimplified = parseCedict(rawText, hskMap);

  // Sort by utility score so selecting the top N retains 100% of HSK + high-value vocabulary
  // while keeping total JSON comfortably under Workbox precache limit (~4.5 MB max).
  allSimplified.sort((a, b) => b._score - a._score || a.s.length - b.s.length);

  const MAX_ENTRIES = 42000;
  const selected = allSimplified.slice(0, Math.min(MAX_ENTRIES, allSimplified.length));

  // Tuple format: [simplified, traditionalIfDiff, tonePinyin, normalizedPinyinNoTone, definitions[], hskOrZero]
  let tuples = selected.map((item) => [
    item.s,
    item.t,
    item.p,
    item.pn,
    item.defs,
    item.hsk || 0,
  ]);

  let payload = JSON.stringify({ v: 2, count: tuples.length, entries: tuples });
  const MAX_BYTES = 4_600_000; // Keep safely below Workbox 5MB precache cap
  while (Buffer.byteLength(payload, 'utf8') > MAX_BYTES && tuples.length > 30000) {
    tuples = tuples.slice(0, tuples.length - 1500);
    payload = JSON.stringify({ v: 2, count: tuples.length, entries: tuples });
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_PATH, payload, 'utf8');

  const sizeMb = (Buffer.byteLength(payload, 'utf8') / 1024 / 1024).toFixed(2);
  console.log(
    `[build-dictionary] Wrote ${tuples.length} Simplified CC-CEDICT entries to ${path.relative(
      process.cwd(),
      OUT_PATH
    )} (${sizeMb} MB, curriculum HSK tags mapped: ${hskMap.size}).`
  );
}

main().catch((err) => {
  console.error('[build-dictionary] Failed:', err);
  process.exit(1);
});
