export interface ToneRushItem {
  id: string;
  syllableBase: string;
  hanzi: string;
  pinyin: string;
  tone: 1 | 2 | 3 | 4 | 5;
  english: string;
}

export interface RadicalPuzzle {
  id: string;
  left: string;
  leftMeaning: string;
  right: string;
  rightMeaning: string;
  result: string;
  pinyin: string;
  english: string;
  explanation: string;
}

type RawToneTuple = [
  syllableBase: string,
  hanzi: string,
  pinyin: string,
  tone: 1 | 2 | 3 | 4 | 5,
  english: string,
];

const RAW_TONE_RUSH: RawToneTuple[] = [
  ['ma', '妈', 'mā', 1, 'mother'],
  ['ma', '麻', 'má', 2, 'hemp / numb'],
  ['ma', '马', 'mǎ', 3, 'horse'],
  ['ma', '骂', 'mà', 4, 'scold'],
  ['ma', '吗', 'ma', 5, 'yes/no particle'],
  ['ba', '八', 'bā', 1, 'eight'],
  ['ba', '拔', 'bá', 2, 'pull out'],
  ['ba', '把', 'bǎ', 3, 'hold / handle'],
  ['ba', '爸', 'bà', 4, 'father'],
  ['ba', '吧', 'ba', 5, 'suggestion particle'],
  ['shi', '师', 'shī', 1, 'teacher / master'],
  ['shi', '十', 'shí', 2, 'ten'],
  ['shi', '使', 'shǐ', 3, 'use / make'],
  ['shi', '是', 'shì', 4, 'to be'],
  ['yi', '一', 'yī', 1, 'one'],
  ['yi', '姨', 'yí', 2, 'aunt'],
  ['yi', '椅', 'yǐ', 3, 'chair'],
  ['yi', '意', 'yì', 4, 'meaning / idea'],
  ['shu', '书', 'shū', 1, 'book'],
  ['shu', '熟', 'shú', 2, 'familiar / ripe'],
  ['shu', '鼠', 'shǔ', 3, 'mouse'],
  ['shu', '树', 'shù', 4, 'tree'],
  ['mai', '埋', 'mái', 2, 'bury'],
  ['mai', '买', 'mǎi', 3, 'buy'],
  ['mai', '卖', 'mài', 4, 'sell'],
  ['wen', '温', 'wēn', 1, 'warm'],
  ['wen', '文', 'wén', 2, 'writing / culture'],
  ['wen', '吻', 'wěn', 3, 'kiss'],
  ['wen', '问', 'wèn', 4, 'ask'],
  ['tang', '汤', 'tāng', 1, 'soup'],
  ['tang', '糖', 'táng', 2, 'sugar / candy'],
  ['tang', '躺', 'tǎng', 3, 'lie down'],
  ['tang', '烫', 'tàng', 4, 'scalding hot'],
  ['hua', '花', 'huā', 1, 'flower'],
  ['hua', '滑', 'huá', 2, 'slippery / slide'],
  ['hua', '话', 'huà', 4, 'speech / words'],
  ['hua', '画', 'huà', 4, 'paint / drawing'],
  ['tian', '天', 'tiān', 1, 'sky / day'],
  ['tian', '甜', 'tián', 2, 'sweet'],
  ['tian', '舔', 'tiǎn', 3, 'lick'],
  ['guo', '锅', 'guō', 1, 'pot / wok'],
  ['guo', '国', 'guó', 2, 'country'],
  ['guo', '果', 'guǒ', 3, 'fruit'],
  ['guo', '过', 'guò', 4, 'pass / cross'],
  ['guo', '过', 'guo', 5, 'experienced particle'],
  ['hao', '好', 'hǎo', 3, 'good'],
  ['hao', '号', 'hào', 4, 'number / date'],
  ['qing', '青', 'qīng', 1, 'green / young'],
  ['qing', '晴', 'qíng', 2, 'sunny'],
  ['qing', '请', 'qǐng', 3, 'please / invite'],
  ['qing', '庆', 'qìng', 4, 'celebrate'],
  ['dian', '颠', 'diān', 1, 'jolt / summit'],
  ['dian', '点', 'diǎn', 3, 'dot / o-clock'],
  ['dian', '店', 'diàn', 4, 'shop / store'],
  ['shui', '谁', 'shuí', 2, 'who'],
  ['shui', '水', 'shuǐ', 3, 'water'],
  ['shui', '睡', 'shuì', 4, 'sleep'],
  ['cha', '差', 'chā', 1, 'difference'],
  ['cha', '茶', 'chá', 2, 'tea'],
  ['cha', '岔', 'chà', 4, 'branch off'],
  ['jia', '家', 'jiā', 1, 'home / family'],
  ['jia', '夹', 'jiá', 2, 'lined / clip'],
  ['jia', '假', 'jiǎ', 3, 'false / fake'],
  ['jia', '价', 'jià', 4, 'price'],
  ['xue', '靴', 'xuē', 1, 'boot'],
  ['xue', '学', 'xué', 2, 'study'],
  ['xue', '雪', 'xuě', 3, 'snow'],
  ['xue', '血', 'xuè', 4, 'blood'],
  ['ne', '呢', 'ne', 5, 'how about particle'],
  ['le', '了', 'le', 5, 'completion particle'],
  ['de', '的', 'de', 5, 'possessive particle'],
  ['me', '么', 'me', 5, 'suffix as in 什么'],
  ['men', '们', 'men', 5, 'plural pronoun suffix'],
  ['xiang', '香', 'xiāng', 1, 'fragrant'],
  ['xiang', '详', 'xiáng', 2, 'detailed'],
  ['xiang', '想', 'xiǎng', 3, 'think / want'],
  ['xiang', '像', 'xiàng', 4, 'resemble / photo'],
  ['fan', '翻', 'fān', 1, 'flip / translate'],
  ['fan', '烦', 'fán', 2, 'annoyed'],
  ['fan', '反', 'fǎn', 3, 'reverse / opposite'],
  ['fan', '饭', 'fàn', 4, 'cooked rice / meal'],
  ['ming', '名', 'míng', 2, 'name'],
  ['ming', '命', 'mìng', 4, 'life / fate'],
  ['kan', '看', 'kàn', 4, 'look / read'],
  ['lai', '来', 'lái', 2, 'come'],
  ['zhong', '中', 'zhōng', 1, 'middle / center'],
  ['zhong', '种', 'zhǒng', 3, 'kind / type'],
  ['zhong', '重', 'zhòng', 4, 'heavy'],
];

export const TONE_RUSH_ITEMS: ToneRushItem[] = RAW_TONE_RUSH.map(
  ([syllableBase, hanzi, pinyin, tone, english], i) => ({
    id: `tone-${i + 1}`,
    syllableBase,
    hanzi,
    pinyin,
    tone,
    english,
  })
);

export const TONE_META: Record<
  1 | 2 | 3 | 4 | 5,
  { numberLabel: string; name: string; contour: string; colorClass: string }
> = {
  1: {
    numberLabel: '1st',
    name: 'High Level',
    contour: '55 — Flat & high',
    colorClass:
      'border-rose-300 bg-rose-50 text-rose-800 dark:border-rose-700 dark:bg-rose-950/50 dark:text-rose-200',
  },
  2: {
    numberLabel: '2nd',
    name: 'Rising',
    contour: '35 ↗ Rising',
    colorClass:
      'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200',
  },
  3: {
    numberLabel: '3rd',
    name: 'Dipping',
    contour: '214 ↘↗ Low dip',
    colorClass:
      'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200',
  },
  4: {
    numberLabel: '4th',
    name: 'Falling',
    contour: '51 ↘ Sharp drop',
    colorClass:
      'border-sky-300 bg-sky-50 text-sky-800 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-200',
  },
  5: {
    numberLabel: 'Neutral',
    name: 'Light & Short',
    contour: '· Quick & unstressed',
    colorClass:
      'border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200',
  },
};

type RawRadicalTuple = [
  left: string,
  leftMeaning: string,
  right: string,
  rightMeaning: string,
  result: string,
  pinyin: string,
  english: string,
  explanation: string,
];

const RAW_RADICAL_PUZZLES: RawRadicalTuple[] = [
  ['女', 'woman', '子', 'child', '好', 'hǎo', 'good', 'A mother holding a child symbolizes harmony and goodness.'],
  ['日', 'sun', '月', 'moon', '明', 'míng', 'bright / tomorrow', 'Sun and moon shining together bring light and a bright tomorrow.'],
  ['木', 'tree', '木', 'tree', '林', 'lín', 'woods / grove', 'Two trees side by side form a grove or woods.'],
  ['人', 'person', '木', 'tree', '休', 'xiū', 'rest', 'A person leaning against a tree takes a rest in the shade.'],
  ['门', 'door', '口', 'mouth', '问', 'wèn', 'ask', 'Putting your mouth at someone’s door means asking a question.'],
  ['门', 'door', '耳', 'ear', '闻', 'wén', 'hear / smell', 'Pressing an ear against the door means listening closely or catching a scent.'],
  ['田', 'field', '力', 'strength', '男', 'nán', 'man / male', 'Strength working the rice field historically denoted a man.'],
  ['小', 'small', '大', 'big', '尖', 'jiān', 'sharp / pointed', 'Small on top of big forms a sharp point or tip.'],
  ['不', 'not', '正', 'straight', '歪', 'wāi', 'crooked / tilted', 'Literally "not straight" — something crooked or slanted!'],
  ['鱼', 'fish', '羊', 'sheep', '鲜', 'xiān', 'fresh / delicious', 'Fish and lamb cooked together was considered ultimate freshness.'],
  ['氵', 'water', '青', 'green/clear', '清', 'qīng', 'clear / clean', 'Water radical adds the "clear liquid" meaning to phonetic 青 (qīng).'],
  ['日', 'sun', '青', 'blue-green', '晴', 'qíng', 'sunny / clear sky', 'Sun + clear sky yields a sunny day!'],
  ['目', 'eye', '青', 'clear', '睛', 'jīng', 'eyeball / pupil', 'Eye radical + phonetic 青 gives 眼睛 (yǎnjing, eye).'],
  ['讠', 'speech', '青', 'please/clear', '请', 'qǐng', 'please / invite', 'Speaking politely uses the speech radical 讠 + 青.'],
  ['忄', 'heart', '青', 'clear/feel', '情', 'qíng', 'emotion / feeling', 'Heart radical 忄 signals feelings, mood, and love (感情).'],
  ['讠', 'speech', '舌', 'tongue', '话', 'huà', 'speech / words', 'Speech radical + tongue forms spoken words (说话).'],
  ['火', 'fire', '少', 'few/little', '炒', 'chǎo', 'stir-fry', 'Quick tossing over lively fire makes Chinese stir-fry!'],
  ['口', 'mouth', '马', 'horse', '吗', 'ma', 'question particle', 'Mouth marks an utterance; 马 lends the sound ma for yes/no questions.'],
  ['女', 'woman', '马', 'horse', '妈', 'mā', 'mom', 'Woman radical + phonetic 马 gives "mother" (妈妈).'],
  ['女', 'woman', '也', 'also', '她', 'tā', 'she / her', 'Woman radical distinguishes the feminine pronoun tā.'],
  ['亻', 'person', '也', 'also', '他', 'tā', 'he / him', 'Person radical marks the third-person pronoun tā.'],
  ['亻', 'person', '尔', 'you (archaic)', '你', 'nǐ', 'you', 'Person radical + phonetic 尔 creates "you".'],
  ['亻', 'person', '门', 'door/gate', '们', 'men', 'plural suffix', 'People gathered together form 我们 / 你们 / 他们.'],
  ['亻', 'person', '主', 'host/master', '住', 'zhù', 'live / stay', 'A person settling in as host means residing or staying somewhere.'],
  ['氵', 'water', '可', 'can/approve', '河', 'hé', 'river', 'Water radical + phonetic 可 gives "river" (黄河).'],
  ['氵', 'water', '每', 'every', '海', 'hǎi', 'ocean / sea', 'Vast waters from every stream flow into the sea.'],
  ['氵', 'water', '羊', 'sheep/vast', '洋', 'yáng', 'ocean / foreign', 'Water + phonetic 羊 forms 海洋 (ocean).'],
  ['木', 'tree', '对', 'pair/right', '树', 'shù', 'tree', 'Wood radical gives the word for a full standing tree.'],
  ['禾', 'grain', '口', 'mouth', '和', 'hé', 'and / harmony', 'Grain shared by every mouth brings peace and harmony.'],
  ['禾', 'grain', '火', 'fire', '秋', 'qiū', 'autumn', 'Golden grain ripening under warm sun marks autumn harvest.'],
  ['宀', 'roof', '女', 'woman', '安', 'ān', 'peaceful / safe', 'Woman safe beneath a roof means peace and safety (安全).'],
  ['宀', 'roof', '子', 'child', '字', 'zì', 'character / word', 'A child nurtured under a family roof learns written characters.'],
  ['宀', 'roof', '豕', 'pig', '家', 'jiā', 'home / family', 'Keeping livestock under a homestead roof meant a settled family home.'],
  ['白', 'white', '水', 'water', '泉', 'quán', 'spring (water)', 'Pure white water bubbling up from earth forms a natural spring.'],
  ['氵', 'water', '舌', 'tongue', '活', 'huó', 'live / lively', 'Flowing water over the tongue sustains life (生活).'],
  ['雨', 'rain', '田', 'field', '雷', 'léi', 'thunder', 'Storm clouds rolling rain over open fields bring thunder.'],
  ['门', 'door', '人', 'person', '闪', 'shǎn', 'flash / dodge', 'A person darting swiftly through a doorway captures a quick flash.'],
  ['日', 'sun', '生', 'born', '星', 'xīng', 'star', 'Light-giving celestial bodies born in the sky: 星星 (stars).'],
  ['日', 'sun', '十', 'ten / horizon', '早', 'zǎo', 'early morning', 'Sun rising straight above the horizon line means early morning.'],
  ['舌', 'tongue', '甘', 'sweet', '甜', 'tián', 'sweet', 'Sweet flavor tasted right on the tongue!'],
  ['音', 'sound', '心', 'heart', '意', 'yì', 'meaning / intention', 'Listening to the voice of the heart reveals true intent (意思).'],
  ['山', 'mountain', '石', 'stone', '岩', 'yán', 'rock / cliff', 'Stone cliffs jutting from a mountain face form rock (岩石).'],
  ['山', 'mountain', '夕', 'evening/crescent', '岁', 'suì', 'year / age', 'Marking seasons passing over mountains denotes years of age.'],
  ['目', 'eye', '木', 'tree', '相', 'xiāng', 'mutual / look at', 'Eyes peering past a tree to observe one another.'],
  ['王', 'jade/king', '里', 'inside', '理', 'lǐ', 'reason / logic', 'Following the natural veins inside uncut jade gives logic and truth.'],
  ['口', 'mouth', '十', 'ten', '叶', 'yè', 'leaf', 'Thin blade sprouting from stem—used for leaves (叶子).'],
];

export const RADICAL_PUZZLES: RadicalPuzzle[] = RAW_RADICAL_PUZZLES.map(
  ([left, leftMeaning, right, rightMeaning, result, pinyin, english, explanation], i) => ({
    id: `rad-${i + 1}`,
    left,
    leftMeaning,
    right,
    rightMeaning,
    result,
    pinyin,
    english,
    explanation,
  })
);
