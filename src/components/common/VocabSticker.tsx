import React from 'react';

export type VocabStickerKey =
  // Conversational & Politeness
  | 'wave'
  | 'thank_you'
  | 'please'
  | 'excuse_me'
  | 'sorry'
  | 'yes'
  | 'no'
  | 'question'
  // Drinks & Food
  | 'tea'
  | 'coffee'
  | 'water'
  | 'soup'
  | 'rice'
  | 'bread'
  | 'apple'
  | 'food'
  | 'fish'
  | 'restaurant'
  // Places & Travel
  | 'house'
  | 'school'
  | 'work'
  | 'hospital'
  | 'bank'
  | 'car'
  | 'train'
  | 'bus'
  | 'plane'
  | 'bicycle'
  | 'map'
  | 'globe'
  | 'flag'
  // Health & Weather
  | 'doctor'
  | 'medicine'
  | 'sun'
  | 'moon'
  | 'rain'
  | 'cloud'
  | 'snow'
  | 'flame'
  // Time & Everyday Objects
  | 'clock'
  | 'calendar'
  | 'phone'
  | 'laptop'
  | 'money'
  | 'book'
  | 'pen'
  | 'music'
  | 'camera'
  | 'movie'
  | 'art'
  | 'gift'
  | 'bag'
  | 'shirt'
  | 'shield'
  // People, Nature & Emotions
  | 'family'
  | 'friend'
  | 'heart'
  | 'happy'
  | 'sad'
  | 'angry'
  | 'tired'
  | 'star'
  | 'trophy'
  | 'crown'
  | 'flower'
  | 'cat'
  | 'dog';

export const ALL_STICKER_KEYS: VocabStickerKey[] = [
  'wave', 'thank_you', 'please', 'excuse_me', 'sorry', 'yes', 'no', 'question',
  'tea', 'coffee', 'water', 'soup', 'rice', 'bread', 'apple', 'food', 'fish', 'restaurant',
  'house', 'school', 'work', 'hospital', 'bank', 'car', 'train', 'bus', 'plane', 'bicycle',
  'map', 'globe', 'flag', 'doctor', 'medicine', 'sun', 'moon', 'rain', 'cloud', 'snow', 'flame',
  'clock', 'calendar', 'phone', 'laptop', 'money', 'book', 'pen', 'music', 'camera', 'movie',
  'art', 'gift', 'bag', 'shirt', 'shield', 'family', 'friend', 'heart', 'happy', 'sad',
  'angry', 'tired', 'star', 'trophy', 'crown', 'flower', 'cat', 'dog',
];

/**
 * STRICT SEMANTIC KEYWORD MAP:
 * Every regex uses careful boundaries so conversational phrases NEVER collide with random nouns
 * (e.g. "Please" -> folded hands, "Excuse me" -> speech bubble, "Thank you" -> heart hands).
 * If a word or sentence has NO genuinely accurate visual match, matchVocabStickerKey returns null.
 */
const KEYWORD_MAP: Array<[RegExp, VocabStickerKey]> = [
  // 1. Conversational & politeness (checked FIRST so they never fall through to nouns!)
  [/\b(thank you|thanks|merci|danke|谢谢|ممنون|سپاس|متشکر)\b|thank\s*you/i, 'thank_you'],
  [/\b(please|s'il vous plaît|s’il vous plaît|bitte|لطفاً|لطفا|خواهش)\b|请(?!问)|^please$/i, 'please'],
  [/\b(excuse me|excusez-moi|entschuldigung|ببخشید|پوزش|عذرخواهی)\b|打扰|不好意思|请问/i, 'excuse_me'],
  [/\b(sorry|désolé|tut mir leid|متأسفم|متاسفم|ببخش)\b|对不起/i, 'sorry'],
  [/\b(hello|hi|hey|goodbye|bye|bonjour|salut|au revoir|hallo|tschüss|guten tag)\b|سلام|خداحافظ|你好|再见|嗨/i, 'wave'],
  [/\b(yes|correct|right|true|oui|ja|بله|آره|درست)\b|正确|对的/i, 'yes'],
  [/\b(no|wrong|false|non|nein|خیر|نه|غلط)\b|错误|不对/i, 'no'],

  // 2. Drinks & food
  [/\b(tea|tee|thé)\b|茶|چای/i, 'tea'],
  [/\b(coffee|kaffee|café)\b|咖啡|قهوه/i, 'coffee'],
  [/\b(water|wasser|eau|l'eau|l’eau)\b|水|آب/i, 'water'],
  [/\b(soup|suppe|soupe)\b|汤|سوپ/i, 'soup'],
  [/\b(rice|reis|riz)\b|米饭|برنج/i, 'rice'],
  [/\b(bread|baguette|croissant|brot|pain)\b|面包|نان/i, 'bread'],
  [/\b(apple|apfel|pomme)\b|苹果|سیب/i, 'apple'],
  [/\b(fish|fisch|poisson)\b|鱼|ماهی/i, 'fish'],
  [/\b(restaurant|cafeteria|bistro)\b|餐厅|رستوران/i, 'restaurant'],
  [/\b(food|meal|eat|essen|manger|dinner|lunch|breakfast)\b|饭|吃|غذا/i, 'food'],

  // 3. Health & medical
  [/\b(hospital|clinic|krankenhaus|hôpital)\b|医院|بیمارستان/i, 'hospital'],
  [/\b(doctor|arzt|médecin|physician)\b|医生|پزشک|دکتر/i, 'doctor'],
  [/\b(medicine|pharmacy|pill|prescription|apotheke|pharmacie|rezept|ordonnance)\b|药|دارو|نسخه/i, 'medicine'],

  // 4. Weather & nature
  [/\b(rain|regen|pluie|storm|thunderstorm)\b|雨|باران|طوفان/i, 'rain'],
  [/\b(snow|schnee|neige)\b|雪|برف/i, 'snow'],
  [/\b(cloud|cloudy|wolke|nuage)\b|云|ابر/i, 'cloud'],
  [/\b(sun|sunny|sonne|soleil|morning|morgen|matin)\b|太阳|晴|صبح|آفتاب/i, 'sun'],
  [/\b(moon|night|nacht|nuit|midnight)\b|月亮|晚|شب/i, 'moon'],
  [/\b(flame|fire|fever|hot|fieber|fièvre|heiß|chaud)\b|火|发烧|تب|داغ/i, 'flame'],
  [/\b(flower|blume|fleur|garden|forest|wald|forêt|tree)\b|花|森林|گل|جنگل/i, 'flower'],

  // 5. Places & travel
  [/\b(house|home|apartment|room|haus|wohnung|maison|chambre)\b|家|房子|خانه|اتاق/i, 'house'],
  [/\b(school|university|study|class|schule|école|uni)\b|学校|学习|مدرسه|دانشگاه/i, 'school'],
  [/\b(work|office|job|career|meeting|arbeit|beruf|bureau|travail)\b|工作|办公室|کار|جلسه/i, 'work'],
  [/\b(bank|account|konto|compte|banque)\b|银行|账户|بانک|حساب/i, 'bank'],
  [/\b(plane|airport|flight|flug|avion|flughafen)\b|飞机|机场|پرواز|فرودگاه/i, 'plane'],
  [/\b(train|metro|subway|station|zug|bahnhof|gare)\b|火车|地铁|ایستگاه|قطار|مترو/i, 'train'],
  [/\b(bus|autobus)\b|公交|اتوبوس/i, 'bus'],
  [/\b(bicycle|bike|fahrrad|vélo)\b|自行车|دوچرخه/i, 'bicycle'],
  [/\b(car|taxi|auto|voiture)\b|汽车|出租车|ماشین|تاکسی/i, 'car'],
  [/\b(map|direction|street|location|route|karte|rue)\b|地图|路线|نقشه|آدرس|مسیر/i, 'map'],
  [/\b(globe|world|earth|travel|welt|monde|voyage|reise)\b|世界|旅行|جهان|سفر/i, 'globe'],
  [/\b(flag|country|nation|land|pays)\b|国旗|国家|پرچم|کشور/i, 'flag'],

  // 6. Time & tech & objects
  [/\b(clock|time|hour|minute|uhr|zeit|heure|schedule)\b|时间|小时|ساعت|زمان/i, 'clock'],
  [/\b(calendar|today|tomorrow|yesterday|weekend|week|date|heute|morgen|demain)\b|今天|明天|昨天|周末|تقویم|امروز|فردا|دیروز/i, 'calendar'],
  [/\b(phone|call|mobile|handy|telefon|téléphone)\b|电话|手机|تلفن|موبایل/i, 'phone'],
  [/\b(laptop|computer|software|app|internet|network|data|password|algorithm|file|screen|ordinateur|logiciel)\b|电脑|软件|网络|数据|密码|کامپیوتر|نرم‌افزار|اینترنت|برنامه/i, 'laptop'],
  [/\b(money|price|budget|pay|cash|euro|savings|geld|argent|preis)\b|钱|价格|预算|پول|قیمت|بودجه|پس‌انداز/i, 'money'],
  [/\b(book|novel|read|literature|essay|article|buch|roman|livre|journal|zeitung)\b|书|小说|论文|کتاب|رمان|مقاله|روزنامه/i, 'book'],
  [/\b(pen|write|pencil|note|stift|stylo)\b|笔|写|قلم|خودکار|نوشتن/i, 'pen'],
  [/\b(music|song|sing|musik|musique)\b|音乐|歌|موسیقی|آهنگ/i, 'music'],
  [/\b(camera|photo|picture|bild|foto)\b|相机|照片|دوربین|عکس/i, 'camera'],
  [/\b(movie|film|cinema|kino|cinéma)\b|电影|فیلم|سینما/i, 'movie'],
  [/\b(art|paint|poetry|poem|museum|kunst|gedicht|musée|poésie)\b|艺术|诗歌|展览|هنر|شعر|موزه|نمایشگاه/i, 'art'],
  [/\b(gift|present|geschenk|cadeau)\b|礼物|هدیه/i, 'gift'],
  [/\b(bag|shop|market|bazaar|buy|einkauf|marché|discount)\b|买|市场|购物|بازار|خرید|تخفیف/i, 'bag'],
  [/\b(shirt|jacket|coat|clothes|dress|kleid|chemise)\b|衣服|外套|لباس|پیراهن/i, 'shirt'],
  [/\b(law|contract|justice|rule|court|gesetz|vertrag|loi|contrat|règle)\b|法律|合同|公平|规则|قانون|قرارداد|عدالت/i, 'shield'],

  // 7. People & emotions & awards
  [/\b(family|mother|father|parent|mom|dad|familie|mutter|vater|famille|mère|père)\b|家庭|妈妈|爸爸|خانواده|مادر|پدر/i, 'family'],
  [/\b(friend|friendship|freund|ami|amitié)\b|朋友|友谊|دوست|دوستی/i, 'friend'],
  [/\b(love|heart|liebe|amour)\b|爱|心|عشق|قلب/i, 'heart'],
  [/\b(happy|joy|glad|excited|freude|joie|bonheur)\b|开心|快乐|خوشحال|شادی|خوشبختی/i, 'happy'],
  [/\b(sad|regret|miss|pity|traurig|triste)\b|难过|遗憾|ناراحت|دلتنگ|افسوس/i, 'sad'],
  [/\b(angry|mad|frustrated|wütend|colère)\b|生气|عصبانی/i, 'angry'],
  [/\b(tired|nervous|sleep|rest|pause|repos|müde|fatigué)\b|累|紧张|休息|خسته|نگران|استراحت/i, 'tired'],
  [/\b(star|stern|étoile)\b|星|ستاره/i, 'star'],
  [/\b(trophy|success|win|achievement|erfolg|succès)\b|成功|胜利|موفقیت|پیروزی/i, 'trophy'],
  [/\b(crown|masterpiece|king|queen|royal|mastery)\b|杰作|巅峰|شاهکار|تاج/i, 'crown'],
  [/\b(cat|katze|chat)\b|猫|گربه/i, 'cat'],
  [/\b(dog|hund|chien)\b|狗|سگ/i, 'dog'],
  [/\?\s*$/i, 'question'],
];

/**
 * Returns a semantically accurate sticker key or NULL if no truly matching icon exists.
 * Never returns a random fallback icon!
 */
export function matchVocabStickerKey(text?: string): VocabStickerKey | null {
  if (!text) return null;
  const trimmed = text.trim();
  if (!trimmed) return null;
  for (const [re, key] of KEYWORD_MAP) {
    if (re.test(trimmed)) return key;
  }
  return null;
}

interface VocabStickerProps {
  sticker: VocabStickerKey;
  size?: number;
  className?: string;
}

/** Crisp flat-illustrated Duolingo-style SVG vocabulary stickers (66+ concepts) */
export const VocabSticker: React.FC<VocabStickerProps> = ({
  sticker,
  size = 56,
  className = '',
}) => {
  const renderArt = () => {
    switch (sticker) {
      case 'wave':
        return (
          <>
            <path d="M18 35 V19 A3 3 0 0 1 24 19 V28 M24 27 V14 A3 3 0 0 1 30 14 V27 M30 27 V16 A3 3 0 0 1 36 16 V29 M36 28 V21 A3 3 0 0 1 42 21 V34 C42 43 35 48 27 48 C19 48 14 42 14 34 L12 28 A3 3 0 0 1 18 26" fill="#ffc800" />
            <path d="M10 15 Q13 11 17 11 M42 11 Q46 13 47 18" stroke="#1cb0f6" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        );
      case 'thank_you':
        return (
          <>
            <path d="M28 24 C21 15 12 18 12 27 C12 37 28 45 28 45 C28 45 44 37 44 27 C44 18 35 15 28 24 Z" fill="#ff4b4b" />
            <path d="M10 35 L20 44 C24 47 32 47 36 44 L46 35" stroke="#ffc800" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <circle cx="28" cy="11" r="2.5" fill="#ffc800" />
            <circle cx="17" cy="13" r="2" fill="#58cc02" />
            <circle cx="39" cy="13" r="2" fill="#1cb0f6" />
          </>
        );
      case 'please':
        return (
          <>
            <path d="M27 11 C24 11 22 14 22 18 L15 39 C14 42 17 45 20 44 L27 42 Z" fill="#ffc800" />
            <path d="M29 11 C32 11 34 14 34 18 L41 39 C42 42 39 45 36 44 L29 42 Z" fill="#ffb000" />
            <rect x="26.5" y="13" width="3" height="29" rx="1.5" fill="#d97706" />
            <path d="M13 15 L17 18 M43 15 L39 18 M28 5 V9" stroke="#58cc02" strokeWidth="2.8" strokeLinecap="round" />
          </>
        );
      case 'excuse_me':
        return (
          <>
            <rect x="8" y="11" width="40" height="28" rx="10" fill="#1cb0f6" />
            <polygon points="18,38 14,47 26,39" fill="#1cb0f6" />
            <circle cx="20" cy="25" r="3" fill="#ffffff" />
            <circle cx="28" cy="25" r="3" fill="#ffffff" />
            <circle cx="36" cy="25" r="3" fill="#ffffff" />
          </>
        );
      case 'sorry':
        return (
          <>
            <circle cx="28" cy="29" r="18" fill="#ffc800" />
            <circle cx="22" cy="26" r="2.6" fill="#1e293b" />
            <circle cx="34" cy="26" r="2.6" fill="#1e293b" />
            <path d="M21 37 Q28 32 35 37" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M40 12 Q45 19 40 22 Q35 19 40 12 Z" fill="#1cb0f6" />
          </>
        );
      case 'yes':
        return (
          <>
            <circle cx="28" cy="28" r="20" fill="#58cc02" />
            <path d="M18 29 L25 36 L39 20" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        );
      case 'no':
        return (
          <>
            <circle cx="28" cy="28" r="20" fill="#ff4b4b" />
            <path d="M20 20 L36 36 M36 20 L20 36" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
          </>
        );
      case 'question':
        return (
          <>
            <circle cx="28" cy="28" r="20" fill="#ce82ff" />
            <path d="M21 22 C21 15 35 15 35 22 C35 27 28 27 28 33" stroke="#ffffff" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <circle cx="28" cy="40" r="2.8" fill="#ffffff" />
          </>
        );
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
      case 'apple':
        return (
          <>
            <path d="M28 15 C20 10 10 17 12 31 C14 43 22 48 28 45 C34 48 42 43 44 31 C46 17 36 10 28 15 Z" fill="#ff4b4b" />
            <path d="M28 15 V8" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M28 11 Q36 5 39 13 Q33 16 28 11 Z" fill="#58cc02" />
          </>
        );
      case 'food':
      case 'restaurant':
        return (
          <>
            <circle cx="28" cy="29" r="17" fill="#e2e8f0" />
            <circle cx="28" cy="29" r="11" fill="#ffffff" />
            <path d="M8 14 V28 M12 14 V28 M10 28 V44" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />
            <path d="M46 14 V44" stroke="#94a3b8" strokeWidth="3.5" strokeLinecap="round" />
          </>
        );
      case 'fish':
        return (
          <>
            <polygon points="10,28 20,18 20,38" fill="#ff9600" />
            <ellipse cx="32" cy="28" rx="16" ry="11" fill="#1cb0f6" />
            <circle cx="40" cy="25" r="2.2" fill="#ffffff" />
            <circle cx="40.5" cy="25" r="1.2" fill="#0f172a" />
          </>
        );
      case 'hospital':
        return (
          <>
            <rect x="11" y="13" width="34" height="35" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="25" y="19" width="6" height="16" rx="1.5" fill="#ff4b4b" />
            <rect x="20" y="24" width="16" height="6" rx="1.5" fill="#ff4b4b" />
            <rect x="23" y="40" width="10" height="8" rx="1.5" fill="#1cb0f6" />
          </>
        );
      case 'doctor':
        return (
          <>
            <circle cx="28" cy="21" r="10" fill="#fde68a" />
            <path d="M13 46 C13 36 43 36 43 46 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <path d="M22 33 V40 A6 6 0 0 0 34 40 V33" stroke="#1cb0f6" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        );
      case 'medicine':
        return (
          <>
            <g transform="rotate(-35 28 28)">
              <rect x="10" y="20" width="36" height="16" rx="8" fill="#ff4b4b" />
              <rect x="28" y="20" width="18" height="16" rx="8" fill="#ffffff" />
            </g>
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
      case 'school':
        return (
          <>
            <polygon points="28,12 6,23 28,34 50,23" fill="#334155" />
            <path d="M14 27 V38 C14 43 42 43 42 38 V27" fill="#1e293b" />
            <line x1="46" y1="24" x2="46" y2="39" stroke="#ffc800" strokeWidth="3" strokeLinecap="round" />
            <circle cx="46" cy="40" r="3" fill="#ffc800" />
          </>
        );
      case 'work':
        return (
          <>
            <path d="M21 17 V13 A3 3 0 0 1 24 10 H32 A3 3 0 0 1 35 13 V17" stroke="#7c4a2d" strokeWidth="3.5" fill="none" />
            <rect x="9" y="17" width="38" height="28" rx="5" fill="#92400e" />
            <rect x="9" y="28" width="38" height="4" fill="#ffc800" />
          </>
        );
      case 'bank':
        return (
          <>
            <polygon points="28,9 8,21 48,21" fill="#58cc02" />
            <rect x="13" y="23" width="6" height="17" rx="1.5" fill="#cbd5e1" />
            <rect x="25" y="23" width="6" height="17" rx="1.5" fill="#cbd5e1" />
            <rect x="37" y="23" width="6" height="17" rx="1.5" fill="#cbd5e1" />
            <rect x="9" y="40" width="38" height="6" rx="2" fill="#46a302" />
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
      case 'bus':
        return (
          <>
            <rect x="10" y="12" width="36" height="28" rx="6" fill="#ffc800" />
            <rect x="14" y="17" width="28" height="11" rx="2" fill="#e0f2fe" />
            <circle cx="18" cy="42" r="5" fill="#334155" />
            <circle cx="38" cy="42" r="5" fill="#334155" />
          </>
        );
      case 'plane':
        return (
          <>
            <path d="M8 31 L48 16 L36 33 L24 44 L22 33 Z" fill="#1cb0f6" />
            <path d="M22 33 L36 33 L48 16 Z" fill="#7fd8ff" />
          </>
        );
      case 'bicycle':
        return (
          <>
            <circle cx="15" cy="36" r="8" stroke="#1cb0f6" strokeWidth="3.5" fill="none" />
            <circle cx="41" cy="36" r="8" stroke="#1cb0f6" strokeWidth="3.5" fill="none" />
            <path d="M15 36 L25 22 H35 L41 36 M25 22 L29 36 H15" stroke="#ff4b4b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        );
      case 'map':
        return (
          <>
            <polygon points="8,14 21,10 35,15 48,11 48,42 35,46 21,41 8,45" fill="#58cc02" />
            <polygon points="21,10 35,15 35,46 21,41" fill="#46a302" />
            <circle cx="28" cy="24" r="5" fill="#ff4b4b" />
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
      case 'flag':
        return (
          <>
            <line x1="15" y1="8" x2="15" y2="49" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
            <path d="M17 11 H44 L38 20 L44 29 H17 Z" fill="#ff4b4b" />
          </>
        );
      case 'sun':
        return (
          <>
            <circle cx="28" cy="28" r="12" fill="#ffc800" />
            <path d="M28 6 V11 M28 45 V50 M6 28 H11 M45 28 H50 M12 12 L16 16 M40 40 L44 44 M44 12 L40 16 M16 40 L12 44" stroke="#ff9600" strokeWidth="4" strokeLinecap="round" />
          </>
        );
      case 'moon':
        return <path d="M36 10 A18 18 0 1 0 46 39 A14 14 0 1 1 36 10 Z" fill="#ffc800" />;
      case 'cloud':
        return <path d="M16 38 H41 A9 9 0 0 0 41 20 A12 12 0 0 0 18 18 A8 8 0 0 0 16 38 Z" fill="#cbd5e1" />;
      case 'rain':
        return (
          <>
            <path d="M15 31 H41 A8 8 0 0 0 41 15 A11 11 0 0 0 20 14 A7 7 0 0 0 15 31 Z" fill="#94a3b8" />
            <path d="M19 37 L16 45 M28 37 L25 45 M37 37 L34 45" stroke="#1cb0f6" strokeWidth="3.5" strokeLinecap="round" />
          </>
        );
      case 'snow':
        return (
          <>
            <path d="M15 30 H41 A8 8 0 0 0 41 14 A11 11 0 0 0 20 13 A7 7 0 0 0 15 30 Z" fill="#e2e8f0" />
            <circle cx="20" cy="40" r="3" fill="#7fd8ff" />
            <circle cx="29" cy="44" r="3" fill="#7fd8ff" />
            <circle cx="38" cy="39" r="3" fill="#7fd8ff" />
          </>
        );
      case 'flame':
        return (
          <>
            <path d="M28 6 C38 18 44 25 44 34 A16 16 0 1 1 12 34 C12 24 20 18 28 6 Z" fill="#ff9600" />
            <path d="M28 22 C33 28 36 32 36 36 A8 8 0 1 1 20 36 C20 31 24 28 28 22 Z" fill="#ffc800" />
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
      case 'calendar':
        return (
          <>
            <rect x="9" y="13" width="38" height="35" rx="5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
            <rect x="9" y="13" width="38" height="11" rx="4" fill="#ff4b4b" />
            <rect x="17" y="9" width="4" height="8" rx="2" fill="#475569" />
            <rect x="35" y="9" width="4" height="8" rx="2" fill="#475569" />
            <circle cx="22" cy="33" r="3" fill="#1cb0f6" />
            <circle cx="34" cy="33" r="3" fill="#58cc02" />
          </>
        );
      case 'phone':
        return (
          <>
            <rect x="16" y="7" width="24" height="42" rx="5" fill="#334155" />
            <rect x="19" y="12" width="18" height="29" rx="2" fill="#1cb0f6" />
            <circle cx="28" cy="45" r="2" fill="#cbd5e1" />
          </>
        );
      case 'laptop':
        return (
          <>
            <rect x="11" y="12" width="34" height="24" rx="4" fill="#334155" />
            <rect x="15" y="16" width="26" height="16" rx="2" fill="#1cb0f6" />
            <rect x="6" y="38" width="44" height="6" rx="3" fill="#94a3b8" />
          </>
        );
      case 'money':
        return (
          <>
            <circle cx="28" cy="28" r="19" fill="#ffc800" />
            <circle cx="28" cy="28" r="13" fill="#ffb000" />
            <text x="28" y="34" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="900">$</text>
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
      case 'pen':
        return (
          <g transform="rotate(-40 28 28)">
            <rect x="22" y="8" width="12" height="32" rx="3" fill="#ffc800" />
            <polygon points="22,40 34,40 28,50" fill="#fde68a" />
            <polygon points="26,46 30,46 28,50" fill="#1e293b" />
          </g>
        );
      case 'music':
        return (
          <>
            <path d="M22 39 V15 L42 10 V34" stroke="#ce82ff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="17" cy="40" r="6" fill="#ce82ff" />
            <circle cx="37" cy="35" r="6" fill="#ce82ff" />
          </>
        );
      case 'camera':
        return (
          <>
            <rect x="9" y="16" width="38" height="28" rx="6" fill="#334155" />
            <rect x="21" y="11" width="14" height="7" rx="2" fill="#475569" />
            <circle cx="28" cy="30" r="9" fill="#1cb0f6" stroke="#e2e8f0" strokeWidth="3" />
          </>
        );
      case 'movie':
        return (
          <>
            <rect x="9" y="14" width="38" height="29" rx="4" fill="#1e293b" />
            <polygon points="24,22 24,35 36,28.5" fill="#ffc800" />
          </>
        );
      case 'art':
        return (
          <>
            <ellipse cx="28" cy="29" rx="20" ry="17" fill="#fde68a" />
            <circle cx="20" cy="24" r="4" fill="#ff4b4b" />
            <circle cx="30" cy="19" r="4" fill="#1cb0f6" />
            <circle cx="37" cy="28" r="4" fill="#58cc02" />
            <circle cx="22" cy="36" r="4" fill="#ce82ff" />
          </>
        );
      case 'gift':
        return (
          <>
            <rect x="11" y="20" width="34" height="27" rx="4" fill="#ff4b4b" />
            <rect x="25" y="20" width="6" height="27" fill="#ffc800" />
            <rect x="9" y="15" width="38" height="7" rx="3" fill="#ea2b2b" />
            <path d="M28 15 C21 6 16 12 23 15 M28 15 C35 6 40 12 33 15" stroke="#ffc800" strokeWidth="3.5" fill="none" strokeLinecap="round" />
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
      case 'shirt':
        return (
          <path d="M19 10 H37 L47 19 L41 26 L36 22 V46 H20 V22 L15 26 L9 19 Z" fill="#1cb0f6" />
        );
      case 'shield':
        return (
          <>
            <path d="M28 7 L45 14 V28 C45 38 37 45 28 49 C19 45 11 38 11 28 V14 Z" fill="#58cc02" />
            <path d="M22 28 L27 33 L36 22" stroke="#ffffff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </>
        );
      case 'family':
        return (
          <>
            <circle cx="20" cy="21" r="6" fill="#1cb0f6" />
            <circle cx="36" cy="21" r="6" fill="#ff4b4b" />
            <circle cx="28" cy="28" r="5" fill="#ffc800" />
            <path d="M10 44 C10 34 30 34 30 44 Z" fill="#1cb0f6" />
            <path d="M26 44 C26 34 46 34 46 44 Z" fill="#ff4b4b" />
            <path d="M21 47 C21 38 35 38 35 47 Z" fill="#ffc800" />
          </>
        );
      case 'friend':
        return (
          <>
            <circle cx="20" cy="21" r="7" fill="#58cc02" />
            <circle cx="36" cy="21" r="7" fill="#ce82ff" />
            <path d="M9 44 C9 34 31 34 31 44 Z" fill="#58cc02" />
            <path d="M25 44 C25 34 47 34 47 44 Z" fill="#ce82ff" />
          </>
        );
      case 'heart':
        return <path d="M28 48 C10 36 6 22 15 14 C21 9 27 14 28 18 C29 14 35 9 41 14 C50 22 46 36 28 48 Z" fill="#ff4b4b" />;
      case 'happy':
        return (
          <>
            <circle cx="28" cy="28" r="19" fill="#ffc800" />
            <circle cx="21" cy="24" r="2.6" fill="#1e293b" />
            <circle cx="35" cy="24" r="2.6" fill="#1e293b" />
            <path d="M19 32 Q28 42 37 32" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </>
        );
      case 'sad':
        return (
          <>
            <circle cx="28" cy="28" r="19" fill="#1cb0f6" />
            <circle cx="21" cy="24" r="2.6" fill="#1e293b" />
            <circle cx="35" cy="24" r="2.6" fill="#1e293b" />
            <path d="M19 38 Q28 30 37 38" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </>
        );
      case 'angry':
        return (
          <>
            <circle cx="28" cy="28" r="19" fill="#ff4b4b" />
            <path d="M17 20 L24 23 M39 20 L32 23" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
            <circle cx="21" cy="27" r="2.3" fill="#1e293b" />
            <circle cx="35" cy="27" r="2.3" fill="#1e293b" />
            <path d="M21 38 H35" stroke="#1e293b" strokeWidth="3.5" strokeLinecap="round" />
          </>
        );
      case 'tired':
        return (
          <>
            <circle cx="28" cy="28" r="19" fill="#a55eea" />
            <path d="M18 25 H24 M32 25 H38" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="28" cy="36" r="3.5" fill="#ffffff" />
          </>
        );
      case 'star':
        return <polygon points="28,6 34,20 49,21 38,31 41,47 28,39 15,47 18,31 7,21 22,20" fill="#ffc800" />;
      case 'trophy':
        return (
          <>
            <path d="M16 10 H40 V25 A12 12 0 0 1 16 25 Z" fill="#ffc800" />
            <rect x="24" y="36" width="8" height="7" fill="#e5b400" />
            <rect x="18" y="43" width="20" height="5" rx="2" fill="#ff9600" />
          </>
        );
      case 'crown':
        return <path d="M10 40 L12 18 L22 27 L28 12 L34 27 L44 18 L46 40 Z" fill="#ffc800" stroke="#ff9600" strokeWidth="2.5" strokeLinejoin="round" />;
      case 'flower':
        return (
          <>
            <circle cx="28" cy="16" r="8" fill="#ff78c8" />
            <circle cx="17" cy="26" r="8" fill="#ff78c8" />
            <circle cx="39" cy="26" r="8" fill="#ff78c8" />
            <circle cx="22" cy="37" r="8" fill="#ff78c8" />
            <circle cx="34" cy="37" r="8" fill="#ff78c8" />
            <circle cx="28" cy="27" r="7" fill="#ffc800" />
          </>
        );
      case 'cat':
        return (
          <>
            <polygon points="12,24 14,9 25,18" fill="#ff9600" />
            <polygon points="44,24 42,9 31,18" fill="#ff9600" />
            <circle cx="28" cy="31" r="16" fill="#ff9600" />
            <circle cx="22" cy="29" r="2.5" fill="#1e293b" />
            <circle cx="34" cy="29" r="2.5" fill="#1e293b" />
            <polygon points="28,33 25,36 31,36" fill="#ff4b4b" />
          </>
        );
      case 'dog':
        return (
          <>
            <ellipse cx="14" cy="25" rx="6" ry="11" fill="#92400e" />
            <ellipse cx="42" cy="25" rx="6" ry="11" fill="#92400e" />
            <circle cx="28" cy="30" r="16" fill="#d97706" />
            <circle cx="22" cy="27" r="2.5" fill="#1e293b" />
            <circle cx="34" cy="27" r="2.5" fill="#1e293b" />
            <ellipse cx="28" cy="34" rx="4" ry="3" fill="#1e293b" />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {renderArt()}
    </svg>
  );
};
