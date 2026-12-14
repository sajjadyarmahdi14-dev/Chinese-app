export interface PinyinSymbol {
  symbol: string;
  group: 'initial' | 'simple-final' | 'compound-final' | 'nasal-final';
  ttsChar: string;
  tip: string;
  approxEnglish: string;
}

export interface CompoundSyllable {
  pinyin: string;
  ttsChar: string;
  tones: {
    tone: 1 | 2 | 3 | 4;
    marked: string;
    hanzi: string;
    meaning: string;
  }[];
}

export interface ToneContourExample {
  tone: 1 | 2 | 3 | 4 | 5;
  name: string;
  pitchLabel: string;
  description: string;
  color: string;
  svgPath: string;
}

export interface ToneFamily {
  base: string;
  items: {
    tone: 1 | 2 | 3 | 4 | 5;
    pinyin: string;
    hanzi: string;
    meaning: string;
  }[];
}

export const TONE_CONTOURS: ToneContourExample[] = [
  {
    tone: 1,
    name: '1st Tone (High Flat)',
    pitchLabel: '55 — High & Steady',
    description: 'Keep your voice high and level, like holding a steady musical note.',
    color: '#ef4444',
    svgPath: 'M 10 18 L 90 18',
  },
  {
    tone: 2,
    name: '2nd Tone (Rising)',
    pitchLabel: '35 — Mid to High',
    description: 'Rise sharply from middle to high pitch, like asking "What?!" in English.',
    color: '#f59e0b',
    svgPath: 'M 10 56 Q 52 44 90 16',
  },
  {
    tone: 3,
    name: '3rd Tone (Dipping)',
    pitchLabel: '214 — Low Dip & Rise',
    description: 'Drop low into your vocal register, then scoop slightly upward at the end.',
    color: '#10b981',
    svgPath: 'M 10 48 Q 42 86 90 34',
  },
  {
    tone: 4,
    name: '4th Tone (Falling)',
    pitchLabel: '51 — Sharp Drop',
    description: 'Drop crisply from high to low, like giving a firm command ("Stop!").',
    color: '#3b82f6',
    svgPath: 'M 10 14 L 90 78',
  },
  {
    tone: 5,
    name: 'Neutral Tone (Light)',
    pitchLabel: 'Short & Unstressed',
    description: 'Very brief, light, and unstressed—pitch depends on the syllable before it.',
    color: '#64748b',
    svgPath: 'M 42 46 A 6 6 0 1 0 54 46 A 6 6 0 1 0 42 46',
  },
];

export const TONE_FAMILIES: ToneFamily[] = [
  {
    base: 'ma',
    items: [
      { tone: 1, pinyin: 'mā', hanzi: '妈', meaning: 'mom' },
      { tone: 2, pinyin: 'má', hanzi: '麻', meaning: 'hemp / numb' },
      { tone: 3, pinyin: 'mǎ', hanzi: '马', meaning: 'horse' },
      { tone: 4, pinyin: 'mà', hanzi: '骂', meaning: 'scold' },
      { tone: 5, pinyin: 'ma', hanzi: '吗', meaning: 'question particle' },
    ],
  },
  {
    base: 'ba',
    items: [
      { tone: 1, pinyin: 'bā', hanzi: '八', meaning: 'eight' },
      { tone: 2, pinyin: 'bá', hanzi: '拔', meaning: 'pull out' },
      { tone: 3, pinyin: 'bǎ', hanzi: '把', meaning: 'handle / grasp' },
      { tone: 4, pinyin: 'bà', hanzi: '爸', meaning: 'dad' },
      { tone: 5, pinyin: 'ba', hanzi: '吧', meaning: 'suggestion particle' },
    ],
  },
  {
    base: 'shi',
    items: [
      { tone: 1, pinyin: 'shī', hanzi: '诗', meaning: 'poem' },
      { tone: 2, pinyin: 'shí', hanzi: '十', meaning: 'ten' },
      { tone: 3, pinyin: 'shǐ', hanzi: '使', meaning: 'make / use' },
      { tone: 4, pinyin: 'shì', hanzi: '是', meaning: 'to be (is/am/are)' },
      { tone: 5, pinyin: 'shi', hanzi: '是', meaning: '(unstressed in words)' },
    ],
  },
  {
    base: 'yi',
    items: [
      { tone: 1, pinyin: 'yī', hanzi: '一', meaning: 'one' },
      { tone: 2, pinyin: 'yí', hanzi: '姨', meaning: 'aunt' },
      { tone: 3, pinyin: 'yǐ', hanzi: '椅', meaning: 'chair' },
      { tone: 4, pinyin: 'yì', hanzi: '亿', meaning: 'hundred million' },
      { tone: 5, pinyin: 'yi', hanzi: '一', meaning: '(light in idioms)' },
    ],
  },
];

export const PINYIN_INITIALS: PinyinSymbol[] = [
  { symbol: 'b', group: 'initial', ttsChar: '波', approxEnglish: 'unaspirated p (s-pin)', tip: 'Lips together, release softly without a puff of air.' },
  { symbol: 'p', group: 'initial', ttsChar: '坡', approxEnglish: 'p in "pie"', tip: 'Strong puff of air when releasing the lips.' },
  { symbol: 'm', group: 'initial', ttsChar: '摸', approxEnglish: 'm in "mom"', tip: 'Same nasal bilabial sound as English m.' },
  { symbol: 'f', group: 'initial', ttsChar: '佛', approxEnglish: 'f in "fun"', tip: 'Upper teeth lightly touch lower lip.' },
  { symbol: 'd', group: 'initial', ttsChar: '得', approxEnglish: 'unaspirated t (s-top)', tip: 'Tongue behind top teeth, no breath burst.' },
  { symbol: 't', group: 'initial', ttsChar: '特', approxEnglish: 't in "top"', tip: 'Crisp tongue release with strong puff of air.' },
  { symbol: 'n', group: 'initial', ttsChar: '呢', approxEnglish: 'n in "no"', tip: 'Same as English n.' },
  { symbol: 'l', group: 'initial', ttsChar: '勒', approxEnglish: 'l in "love"', tip: 'Light English l sound.' },
  { symbol: 'g', group: 'initial', ttsChar: '哥', approxEnglish: 'unaspirated k (s-ky)', tip: 'Soft back-of-throat stop without puff of air.' },
  { symbol: 'k', group: 'initial', ttsChar: '科', approxEnglish: 'k in "kite"', tip: 'Strong burst of air from the back of the tongue.' },
  { symbol: 'h', group: 'initial', ttsChar: '喝', approxEnglish: 'h in "Bach" (gentle)', tip: 'Slight friction at the soft palate, stronger than English h.' },
  { symbol: 'j', group: 'initial', ttsChar: '鸡', approxEnglish: 'j in "jeep" (tongue flat)', tip: 'Tongue tip behind lower teeth, blade touches palate; no puff.' },
  { symbol: 'q', group: 'initial', ttsChar: '七', approxEnglish: 'ch in "cheese" (tongue flat)', tip: 'Same tongue position as j, with a strong puff of air.' },
  { symbol: 'x', group: 'initial', ttsChar: '西', approxEnglish: 'sh in "sheep" (tongue flat)', tip: 'Tongue flat behind lower teeth, smile slightly.' },
  { symbol: 'zh', group: 'initial', ttsChar: '知', approxEnglish: 'j in "jump" (curled tongue)', tip: 'Curl tongue tip slightly back toward the roof of your mouth.' },
  { symbol: 'ch', group: 'initial', ttsChar: '吃', approxEnglish: 'ch in "church" (curled)', tip: 'Curled tongue position like zh, with strong puff of air.' },
  { symbol: 'sh', group: 'initial', ttsChar: '诗', approxEnglish: 'sh in "shirt" (curled)', tip: 'Curled tongue tip; let air flow smoothly.' },
  { symbol: 'r', group: 'initial', ttsChar: '日', approxEnglish: 'between r and French j', tip: 'Curl tongue back like sh while voicing gently.' },
  { symbol: 'z', group: 'initial', ttsChar: '资', approxEnglish: 'ds in "cards"', tip: 'Tongue tip flat against upper teeth; unaspirated.' },
  { symbol: 'c', group: 'initial', ttsChar: '次', approxEnglish: 'ts in "cats"', tip: 'Like z with a strong puff of air.' },
  { symbol: 's', group: 'initial', ttsChar: '思', approxEnglish: 's in "sun"', tip: 'Crisp dental s sound.' },
  { symbol: 'y', group: 'initial', ttsChar: '衣', approxEnglish: 'y in "yes"', tip: 'Acts as glide before i/u-umlaut finals.' },
  { symbol: 'w', group: 'initial', ttsChar: '乌', approxEnglish: 'w in "water"', tip: 'Rounded lips glide before u-based finals.' },
];

export const PINYIN_FINALS: PinyinSymbol[] = [
  { symbol: 'a', group: 'simple-final', ttsChar: '啊', approxEnglish: 'a in "father"', tip: 'Open mouth wide, flat tongue.' },
  { symbol: 'o', group: 'simple-final', ttsChar: '喔', approxEnglish: 'aw/o in "more"', tip: 'Rounded lips, back tongue slightly raised.' },
  { symbol: 'e', group: 'simple-final', ttsChar: '鹅', approxEnglish: 'uh in "her" (no r)', tip: 'Unrounded lips, tongue pulled slightly back.' },
  { symbol: 'i', group: 'simple-final', ttsChar: '衣', approxEnglish: 'ee in "see"', tip: 'Spread lips as if smiling; after z/c/s/zh/ch/sh/r it is buzzed.' },
  { symbol: 'u', group: 'simple-final', ttsChar: '乌', approxEnglish: 'oo in "boot"', tip: 'Tightly rounded lips.' },
  { symbol: 'ü', group: 'simple-final', ttsChar: '鱼', approxEnglish: 'German ü / French u', tip: 'Say "ee" while rounding your lips like "oo".' },
  { symbol: 'ai', group: 'compound-final', ttsChar: '爱', approxEnglish: 'eye / i in "like"', tip: 'Glide smoothly from a to i.' },
  { symbol: 'ei', group: 'compound-final', ttsChar: '诶', approxEnglish: 'ey in "hey"', tip: 'Glide from e to i.' },
  { symbol: 'ui', group: 'compound-final', ttsChar: '威', approxEnglish: 'way', tip: 'Short for uei: glide u -> e -> i.' },
  { symbol: 'ao', group: 'compound-final', ttsChar: '奥', approxEnglish: 'ow in "cow"', tip: 'Open a gliding into rounded o/u.' },
  { symbol: 'ou', group: 'compound-final', ttsChar: '欧', approxEnglish: 'o in "go"', tip: 'Glide smoothly from o to u.' },
  { symbol: 'iu', group: 'compound-final', ttsChar: '优', approxEnglish: 'yo in "you"', tip: 'Short for iou: glide i -> o -> u.' },
  { symbol: 'ie', group: 'compound-final', ttsChar: '耶', approxEnglish: 'ye in "yes"', tip: 'Glide from i to open eh.' },
  { symbol: 'üe', group: 'compound-final', ttsChar: '约', approxEnglish: 'ü + eh', tip: 'Start with rounded ü, open to eh.' },
  { symbol: 'er', group: 'compound-final', ttsChar: '耳', approxEnglish: 'er in "her"', tip: 'Pronounce e while curling the tongue tip slightly back.' },
  { symbol: 'an', group: 'nasal-final', ttsChar: '安', approxEnglish: 'ahn', tip: 'Front nasal -n ending.' },
  { symbol: 'en', group: 'nasal-final', ttsChar: '恩', approxEnglish: 'uhn', tip: 'Schwa into front nasal -n.' },
  { symbol: 'in', group: 'nasal-final', ttsChar: '因', approxEnglish: 'een', tip: 'Clean ee into front nasal -n.' },
  { symbol: 'un', group: 'nasal-final', ttsChar: '温', approxEnglish: 'wuhn', tip: 'Short for uen: u + uhn.' },
  { symbol: 'ün', group: 'nasal-final', ttsChar: '晕', approxEnglish: 'ü + n', tip: 'Rounded ü into front nasal -n.' },
  { symbol: 'ang', group: 'nasal-final', ttsChar: '昂', approxEnglish: 'ahng', tip: 'Open a into deep back -ng.' },
  { symbol: 'eng', group: 'nasal-final', ttsChar: '亨', approxEnglish: 'uhng', tip: 'Unrounded e into back -ng.' },
  { symbol: 'ing', group: 'nasal-final', ttsChar: '英', approxEnglish: 'eeng', tip: 'High i into back -ng.' },
  { symbol: 'ong', group: 'nasal-final', ttsChar: '东', approxEnglish: 'oong', tip: 'Rounded o into back -ng.' },
];

export const COMPOUND_SYLLABLES: CompoundSyllable[] = [
  {
    pinyin: 'ni',
    ttsChar: '你',
    tones: [
      { tone: 1, marked: 'nī', hanzi: '妮', meaning: 'girl (name)' },
      { tone: 2, marked: 'ní', hanzi: '泥', meaning: 'mud' },
      { tone: 3, marked: 'nǐ', hanzi: '你', meaning: 'you' },
      { tone: 4, marked: 'nì', hanzi: '逆', meaning: 'reverse' },
    ],
  },
  {
    pinyin: 'hao',
    ttsChar: '好',
    tones: [
      { tone: 1, marked: 'hāo', hanzi: '薅', meaning: 'pluck' },
      { tone: 2, marked: 'háo', hanzi: '豪', meaning: 'heroic' },
      { tone: 3, marked: 'hǎo', hanzi: '好', meaning: 'good' },
      { tone: 4, marked: 'hào', hanzi: '号', meaning: 'number / day' },
    ],
  },
  {
    pinyin: 'wo',
    ttsChar: '我',
    tones: [
      { tone: 1, marked: 'wō', hanzi: '窝', meaning: 'nest' },
      { tone: 2, marked: 'wó', hanzi: '喔', meaning: 'oh (colloq.)' },
      { tone: 3, marked: 'wǒ', hanzi: '我', meaning: 'I / me' },
      { tone: 4, marked: 'wò', hanzi: '握', meaning: 'hold / grasp' },
    ],
  },
  {
    pinyin: 'ta',
    ttsChar: '他',
    tones: [
      { tone: 1, marked: 'tā', hanzi: '他', meaning: 'he / him' },
      { tone: 2, marked: 'tá', hanzi: '塔', meaning: '(tower - tǎ)' },
      { tone: 3, marked: 'tǎ', hanzi: '塔', meaning: 'tower / pagoda' },
      { tone: 4, marked: 'tà', hanzi: '踏', meaning: 'step on' },
    ],
  },
  {
    pinyin: 'xie',
    ttsChar: '谢',
    tones: [
      { tone: 1, marked: 'xiē', hanzi: '些', meaning: 'some' },
      { tone: 2, marked: 'xié', hanzi: '鞋', meaning: 'shoe' },
      { tone: 3, marked: 'xiě', hanzi: '写', meaning: 'write' },
      { tone: 4, marked: 'xiè', hanzi: '谢', meaning: 'thank' },
    ],
  },
  {
    pinyin: 'zai',
    ttsChar: '在',
    tones: [
      { tone: 1, marked: 'zāi', hanzi: '灾', meaning: 'disaster' },
      { tone: 2, marked: 'zái', hanzi: '载', meaning: '(carry)' },
      { tone: 3, marked: 'zǎi', hanzi: '仔', meaning: 'young animal' },
      { tone: 4, marked: 'zài', hanzi: '在', meaning: 'at / in / again' },
    ],
  },
  {
    pinyin: 'jian',
    ttsChar: '见',
    tones: [
      { tone: 1, marked: 'jiān', hanzi: '间', meaning: 'room / between' },
      { tone: 2, marked: 'jián', hanzi: '简', meaning: '(simple)' },
      { tone: 3, marked: 'jiǎn', hanzi: '简', meaning: 'simple' },
      { tone: 4, marked: 'jiàn', hanzi: '见', meaning: 'see / meet' },
    ],
  },
  {
    pinyin: 'shui',
    ttsChar: '水',
    tones: [
      { tone: 1, marked: 'shuī', hanzi: '谁', meaning: '(who - shuí)' },
      { tone: 2, marked: 'shuí', hanzi: '谁', meaning: 'who' },
      { tone: 3, marked: 'shuǐ', hanzi: '水', meaning: 'water' },
      { tone: 4, marked: 'shuì', hanzi: '睡', meaning: 'sleep' },
    ],
  },
  {
    pinyin: 'cha',
    ttsChar: '茶',
    tones: [
      { tone: 1, marked: 'chā', hanzi: '叉', meaning: 'fork' },
      { tone: 2, marked: 'chá', hanzi: '茶', meaning: 'tea' },
      { tone: 3, marked: 'chǎ', hanzi: '衩', meaning: '(slit)' },
      { tone: 4, marked: 'chà', hanzi: '差', meaning: 'differ / short of' },
    ],
  },
  {
    pinyin: 'qian',
    ttsChar: '钱',
    tones: [
      { tone: 1, marked: 'qiān', hanzi: '千', meaning: 'thousand' },
      { tone: 2, marked: 'qián', hanzi: '钱', meaning: 'money' },
      { tone: 3, marked: 'qiǎn', hanzi: '浅', meaning: 'shallow' },
      { tone: 4, marked: 'qiàn', hanzi: '欠', meaning: 'owe' },
    ],
  },
  {
    pinyin: 'qu',
    ttsChar: '去',
    tones: [
      { tone: 1, marked: 'qū', hanzi: '区', meaning: 'district / area' },
      { tone: 2, marked: 'qú', hanzi: '渠', meaning: 'canal' },
      { tone: 3, marked: 'qǔ', hanzi: '取', meaning: 'take / fetch' },
      { tone: 4, marked: 'qù', hanzi: '去', meaning: 'go' },
    ],
  },
  {
    pinyin: 'xue',
    ttsChar: '学',
    tones: [
      { tone: 1, marked: 'xuē', hanzi: '靴', meaning: 'boot' },
      { tone: 2, marked: 'xué', hanzi: '学', meaning: 'study / learn' },
      { tone: 3, marked: 'xuě', hanzi: '雪', meaning: 'snow' },
      { tone: 4, marked: 'xuè', hanzi: '血', meaning: 'blood' },
    ],
  },
];

export interface ToneDrillPrompt {
  id: string;
  familyBase: string;
  targetTone: 1 | 2 | 3 | 4 | 5;
  hanzi: string;
  pinyin: string;
  meaning: string;
}

export const TONE_DRILL_BANK: ToneDrillPrompt[] = [
  { id: 'td-1', familyBase: 'ma', targetTone: 1, hanzi: '妈', pinyin: 'mā', meaning: 'mom' },
  { id: 'td-2', familyBase: 'ma', targetTone: 2, hanzi: '麻', pinyin: 'má', meaning: 'hemp / numb' },
  { id: 'td-3', familyBase: 'ma', targetTone: 3, hanzi: '马', pinyin: 'mǎ', meaning: 'horse' },
  { id: 'td-4', familyBase: 'ma', targetTone: 4, hanzi: '骂', pinyin: 'mà', meaning: 'scold' },
  { id: 'td-5', familyBase: 'ba', targetTone: 1, hanzi: '八', pinyin: 'bā', meaning: 'eight' },
  { id: 'td-6', familyBase: 'ba', targetTone: 3, hanzi: '把', pinyin: 'bǎ', meaning: 'handle' },
  { id: 'td-7', familyBase: 'ba', targetTone: 4, hanzi: '爸', pinyin: 'bà', meaning: 'dad' },
  { id: 'td-8', familyBase: 'shi', targetTone: 1, hanzi: '诗', pinyin: 'shī', meaning: 'poem' },
  { id: 'td-9', familyBase: 'shi', targetTone: 2, hanzi: '十', pinyin: 'shí', meaning: 'ten' },
  { id: 'td-10', familyBase: 'shi', targetTone: 4, hanzi: '是', pinyin: 'shì', meaning: 'to be' },
  { id: 'td-11', familyBase: 'yi', targetTone: 1, hanzi: '一', pinyin: 'yī', meaning: 'one' },
  { id: 'td-12', familyBase: 'yi', targetTone: 2, hanzi: '姨', pinyin: 'yí', meaning: 'aunt' },
  { id: 'td-13', familyBase: 'yi', targetTone: 3, hanzi: '椅', pinyin: 'yǐ', meaning: 'chair' },
  { id: 'td-14', familyBase: 'yi', targetTone: 4, hanzi: '亿', pinyin: 'yì', meaning: 'hundred million' },
  { id: 'td-15', familyBase: 'ni', targetTone: 3, hanzi: '你', pinyin: 'nǐ', meaning: 'you' },
  { id: 'td-16', familyBase: 'hao', targetTone: 3, hanzi: '好', pinyin: 'hǎo', meaning: 'good' },
  { id: 'td-17', familyBase: 'cha', targetTone: 2, hanzi: '茶', pinyin: 'chá', meaning: 'tea' },
  { id: 'td-18', familyBase: 'qu', targetTone: 4, hanzi: '去', pinyin: 'qù', meaning: 'go' },
];
