import React from 'react';

export type VocabStickerKey =
  | 'tea'
  | 'coffee'
  | 'water'
  | 'soup'
  | 'rice'
  | 'bread'
  | 'book'
  | 'house'
  | 'car'
  | 'plane'
  | 'train'
  | 'clock'
  | 'phone'
  | 'heart'
  | 'star'
  | 'sun'
  | 'moon'
  | 'cat'
  | 'dog'
  | 'school'
  | 'music'
  | 'flower'
  | 'gift'
  | 'globe'
  | 'trophy'
  | 'flame'
  | 'bag'
  | 'shirt'
  | 'wave';

export const ALL_STICKER_KEYS: VocabStickerKey[] = [
  'tea', 'coffee', 'water', 'soup', 'rice', 'bread', 'book', 'house',
  'car', 'plane', 'train', 'clock', 'phone', 'heart', 'star', 'sun',
  'moon', 'cat', 'dog', 'school', 'music', 'flower', 'gift', 'globe',
  'trophy', 'flame', 'bag', 'shirt', 'wave',
];

const KEYWORD_MAP: Array<[RegExp, VocabStickerKey]> = [
  [/tea|茶|چای|tee|thé/i, 'tea'],
  [/coffee|咖啡|قهوه|kaffee|café/i, 'coffee'],
  [/water|水|آب|wasser|eau/i, 'water'],
  [/soup|汤|سوپ|suppe|soupe/i, 'soup'],
  [/rice|米饭|برنج|reis|riz/i, 'rice'],
  [/bread|baguette|croissant|面包|نان|brot|pain/i, 'bread'],
  [/book|read|书|کتاب|buch|livre/i, 'book'],
  [/house|home|家|خانه|haus|maison/i, 'house'],
  [/car|taxi|车|تاکسی|auto|voiture/i, 'car'],
  [/plane|airport|flight|飞机|فرودگاه|flug|avion/i, 'plane'],
  [/train|station|火车|ایستگاه|bahnhof|gare/i, 'train'],
  [/clock|time|hour|时间|ساعت|zeit|heure|uhr/i, 'clock'],
  [/phone|call|电话|تلفن|telefon|téléphone/i, 'phone'],
  [/heart|love|爱|عشق|قلب|liebe|amour/i, 'heart'],
  [/star|星|ستاره|stern|étoile/i, 'star'],
  [/sun|morning|day|早|صبح|sonne|matin/i, 'sun'],
  [/moon|night|evening|晚|شب|nacht|soir|nuit/i, 'moon'],
  [/cat|猫|گربه|katze|chat/i, 'cat'],
  [/dog|狗|سگ|hund|chien/i, 'dog'],
  [/school|study|学|مدرسه|schule|école/i, 'school'],
  [/music|song|音乐|موسیقی|musik|musique/i, 'music'],
  [/flower|花|گل|blume|fleur/i, 'flower'],
  [/gift|present|礼|هدیه|geschenk|cadeau/i, 'gift'],
  [/globe|world|travel|世界|سفر|welt|monde/i, 'globe'],
  [/trophy|win|success|成功|موفق|erfolg|succès/i, 'trophy'],
  [/flame|hot|fire|热|داغ|heiß|chaud/i, 'flame'],
  [/bag|shop|market|bazaar|买|بازار|خرید|einkauf|marché/i, 'bag'],
  [/shirt|size|dress|衣服|لباس|kleid|chemise/i, 'shirt'],
  [/hello|hi|hola|bonjour|hallo|سلام|你好|merci|danke|thank|ممنون|谢谢/i, 'wave'],
];

export function matchVocabStickerKey(text?: string): VocabStickerKey | null {
  if (!text) return null;
  for (const [re, key] of KEYWORD_MAP) {
    if (re.test(text)) return key;
  }
  return null;
}

interface VocabStickerProps {
  sticker: VocabStickerKey;
  size?: number;
  className?: string;
}

/** Crisp flat-illustrated Duolingo-style SVG vocabulary stickers */
export const VocabSticker: React.FC<VocabStickerProps> = ({
  sticker,
  size = 56,
  className = '',
}) => {
  const renderArt = () => {
    switch (sticker) {
      case 'tea':
        return (
          <>
            <path d="M12 42 H44 L40 50 H16 Z" fill="#e2e8f0" />
            <path d="M14 22 H40 V35 A10 10 0 0 1 30 45 H24 A10 10 0 0 1 14 35 Z" fill="#ffc800" />
            <path d="M40 25 H45 A4 4 0 0 1 45 34 H40" fill="none" stroke="#ffc800" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="27" y="22" width="2" height="9" fill="#ffffff" />
            <rect x="23" y="29" width="10" height="8" rx="1.5" fill="#58cc02" />
            <path d="M22 15 Q24 11 22 7 M30 15 Q32 11 30 7" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </>
        );
      case 'coffee':
        return (
          <>
            <path d="M15 20 H41 L38 47 A4 4 0 0 1 34 50 H22 A4 4 0 0 1 18 47 Z" fill="#7c4a2d" />
            <path d="M14 20 H42 V25 H14 Z" fill="#d97706" />
            <rect x="13" y="13" width="30" height="7" rx="3" fill="#e2e8f0" />
            <path d="M40 26 H46 A4 4 0 0 1 46 37 H39" fill="none" stroke="#e2e8f0" strokeWidth="4" strokeLinecap="round" />
            <path d="M22 9 Q24 5 22 3 M31 9 Q33 5 31 3" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </>
        );
      case 'water':
        return (
          <>
            <rect x="21" y="7" width="14" height="6" rx="2" fill="#1899d6" />
            <rect x="16" y="13" width="24" height="38" rx="8" fill="#1cb0f6" />
            <rect x="16" y="27" width="24" height="10" fill="#7fd8ff" />
            <rect x="20" y="18" width="4" height="26" rx="2" fill="#ffffff" opacity="0.55" />
          </>
        );
      case 'soup':
        return (
          <>
            <path d="M8 28 H48 A20 18 0 0 1 28 48 A20 18 0 0 1 8 28 Z" fill="#ff9600" />
            <ellipse cx="28" cy="28" rx="20" ry="5" fill="#fde047" />
            <circle cx="22" cy="27" r="3" fill="#58cc02" />
            <circle cx="34" cy="28" r="2.5" fill="#ef4444" />
            <path d="M20 19 Q22 14 20 10 M28 17 Q30 12 28 8 M36 19 Q38 14 36 10" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          </>
        );
      case 'rice':
        return (
          <>
            <ellipse cx="28" cy="26" rx="18" ry="11" fill="#f8fafc" />
            <path d="M8 28 H48 A18 17 0 0 1 30 46 H26 A18 17 0 0 1 8 28 Z" fill="#ff4b4b" />
            <circle cx="22" cy="22" r="2" fill="#cbd5e1" />
            <circle cx="31" cy="20" r="2" fill="#cbd5e1" />
            <circle cx="36" cy="25" r="2" fill="#cbd5e1" />
          </>
        );
      case 'bread':
        return (
          <>
            <path d="M10 32 Q10 15 28 15 Q46 15 46 32 Q46 42 38 42 H18 Q10 42 10 32 Z" fill="#f59e0b" />
            <path d="M18 20 L23 28 M28 18 L32 28 M37 20 L40 27" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'book':
        return (
          <>
            <rect x="12" y="9" width="32" height="39" rx="5" fill="#1cb0f6" />
            <rect x="12" y="9" width="7" height="39" rx="2" fill="#1899d6" />
            <rect x="23" y="18" width="16" height="4" rx="2" fill="#ffffff" />
            <rect x="23" y="26" width="12" height="4" rx="2" fill="#ffffff" opacity="0.8" />
          </>
        );
      case 'house':
        return (
          <>
            <polygon points="28,8 8,26 48,26" fill="#ff4b4b" />
            <rect x="13" y="25" width="30" height="23" rx="3" fill="#fef3c7" />
            <rect x="23" y="34" width="10" height="14" rx="2" fill="#1cb0f6" />
          </>
        );
      case 'plane':
        return (
          <>
            <path d="M8 31 L48 16 L36 33 L24 44 L22 33 Z" fill="#1cb0f6" />
            <path d="M22 33 L36 33 L48 16 Z" fill="#7fd8ff" />
          </>
        );
      case 'train':
        return (
          <>
            <rect x="14" y="10" width="28" height="30" rx="7" fill="#ce82ff" />
            <rect x="19" y="16" width="18" height="11" rx="3" fill="#e0f2fe" />
            <circle cx="21" cy="34" r="3" fill="#ffc800" />
            <circle cx="35" cy="34" r="3" fill="#ffc800" />
            <path d="M18 46 L23 40 M38 46 L33 40" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
          </>
        );
      case 'car':
        return (
          <>
            <path d="M14 26 L19 16 H37 L42 26 Z" fill="#ff4b4b" />
            <rect x="9" y="25" width="38" height="14" rx="5" fill="#ea2b2b" />
            <circle cx="18" cy="40" r="6" fill="#334155" />
            <circle cx="38" cy="40" r="6" fill="#334155" />
            <circle cx="18" cy="40" r="2.5" fill="#e2e8f0" />
            <circle cx="38" cy="40" r="2.5" fill="#e2e8f0" />
          </>
        );
      case 'clock':
        return (
          <>
            <circle cx="28" cy="28" r="20" fill="#1cb0f6" />
            <circle cx="28" cy="28" r="15" fill="#ffffff" />
            <path d="M28 19 V28 L35 32" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        );
      case 'heart':
        return (
          <path d="M28 48 C10 36 6 22 15 14 C21 9 27 14 28 18 C29 14 35 9 41 14 C50 22 46 36 28 48 Z" fill="#ff4b4b" />
        );
      case 'star':
        return (
          <polygon points="28,6 34,20 49,21 38,31 41,47 28,39 15,47 18,31 7,21 22,20" fill="#ffc800" />
        );
      case 'sun':
        return (
          <>
            <circle cx="28" cy="28" r="12" fill="#ffc800" />
            <path d="M28 6 V11 M28 45 V50 M6 28 H11 M45 28 H50 M12 12 L16 16 M40 40 L44 44 M44 12 L40 16 M16 40 L12 44" stroke="#ff9600" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case 'moon':
        return (
          <path d="M36 10 A18 18 0 1 0 46 39 A14 14 0 1 1 36 10 Z" fill="#ffc800" />
        );
      case 'flame':
        return (
          <>
            <path d="M28 6 C38 18 44 25 44 34 A16 16 0 1 1 12 34 C12 24 20 18 28 6 Z" fill="#ff9600" />
            <path d="M28 22 C33 28 36 32 36 36 A8 8 0 1 1 20 36 C20 31 24 28 28 22 Z" fill="#ffc800" />
          </>
        );
      case 'trophy':
        return (
          <>
            <path d="M16 10 H40 V25 A12 12 0 0 1 16 25 Z" fill="#ffc800" />
            <rect x="24" y="36" width="8" height="7" fill="#e5b400" />
            <rect x="18" y="43" width="20" height="5" rx="2" fill="#ff9600" />
          </>
        );
      case 'globe':
        return (
          <>
            <circle cx="28" cy="28" r="19" fill="#1cb0f6" />
            <path d="M18 18 Q28 13 36 22 Q32 30 22 33 Q14 27 18 18 Z" fill="#58cc02" />
            <path d="M32 36 Q40 33 42 40 Q35 46 30 42 Z" fill="#58cc02" />
          </>
        );
      case 'bag':
        return (
          <>
            <path d="M20 20 V15 A8 8 0 0 1 36 15 V20" stroke="#ce82ff" strokeWidth="4" fill="none" strokeLinecap="round" />
            <rect x="12" y="19" width="32" height="29" rx="5" fill="#ce82ff" />
            <rect x="12" y="19" width="32" height="7" rx="3" fill="#a55eea" />
          </>
        );
      case 'gift':
        return (
          <>
            <rect x="11" y="20" width="34" height="27" rx="4" fill="#ff4b4b" />
            <rect x="25" y="20" width="6" height="27" fill="#ffc800" />
            <rect x="9" y="15" width="38" height="7" rx="3" fill="#ea2b2b" />
            <circle cx="23" cy="12" r="5" fill="#ffc800" />
            <circle cx="33" cy="12" r="5" fill="#ffc800" />
          </>
        );
      case 'music':
        return (
          <>
            <path d="M22 39 V15 L42 10 V34" stroke="#ce82ff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <circle cx="18" cy="40" r="6" fill="#ce82ff" />
            <circle cx="38" cy="35" r="6" fill="#ce82ff" />
          </>
        );
      case 'flower':
        return (
          <>
            <rect x="26" y="29" width="4" height="19" rx="2" fill="#58cc02" />
            <circle cx="28" cy="15" r="7" fill="#ff80b5" />
            <circle cx="18" cy="22" r="7" fill="#ff80b5" />
            <circle cx="38" cy="22" r="7" fill="#ff80b5" />
            <circle cx="28" cy="22" r="6" fill="#ffc800" />
          </>
        );
      case 'phone':
        return (
          <>
            <rect x="16" y="7" width="24" height="42" rx="5" fill="#334155" />
            <rect x="19" y="12" width="18" height="29" rx="2" fill="#1cb0f6" />
            <circle cx="28" cy="45" r="2" fill="#e2e8f0" />
          </>
        );
      case 'cat':
        return (
          <>
            <polygon points="14,22 18,9 26,18" fill="#ff9600" />
            <polygon points="42,22 38,9 30,18" fill="#ff9600" />
            <circle cx="28" cy="31" r="15" fill="#ff9600" />
            <circle cx="23" cy="29" r="2.5" fill="#1e293b" />
            <circle cx="33" cy="29" r="2.5" fill="#1e293b" />
            <polygon points="28,33 25,36 31,36" fill="#ff80b5" />
          </>
        );
      case 'dog':
        return (
          <>
            <ellipse cx="14" cy="30" rx="6" ry="11" fill="#8b5a2b" />
            <ellipse cx="42" cy="30" rx="6" ry="11" fill="#8b5a2b" />
            <circle cx="28" cy="30" r="15" fill="#c68642" />
            <circle cx="23" cy="28" r="2.5" fill="#1e293b" />
            <circle cx="33" cy="28" r="2.5" fill="#1e293b" />
            <ellipse cx="28" cy="34" rx="4" ry="3" fill="#1e293b" />
          </>
        );
      case 'school':
        return (
          <>
            <polygon points="28,8 48,18 28,28 8,18" fill="#334155" />
            <path d="M16 23 V35 Q28 42 40 35 V23" fill="#475569" />
            <path d="M46 19 V34" stroke="#ffc800" strokeWidth="3" strokeLinecap="round" />
          </>
        );
      case 'shirt':
        return (
          <path d="M18 11 L28 16 L38 11 L48 21 L41 28 L38 24 V46 H18 V24 L15 28 L8 21 Z" fill="#1cb0f6" />
        );
      case 'wave':
      default:
        return (
          <>
            <path d="M18 28 V14 A3 3 0 0 1 24 14 V25 V10 A3 3 0 0 1 30 10 V25 V13 A3 3 0 0 1 36 13 V27 L40 21 A3 3 0 0 1 45 25 L36 42 Q32 48 24 48 Q16 48 16 38 V28 Z" fill="#ffc800" />
            <path d="M9 18 Q6 12 10 8 M46 15 Q50 10 47 6" stroke="#ff9600" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      {renderArt()}
    </svg>
  );
};
