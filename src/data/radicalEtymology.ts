export type RadicalCategory =
  | 'Nature & Elements'
  | 'People & Body'
  | 'Objects & Daily Life'
  | 'Animals & Food';

export interface RadicalCompoundExample {
  parts: string[];
  result: string;
  pinyin: string;
  english: string;
  story: string;
}

export interface RadicalHuntChar {
  char: string;
  pinyin: string;
  english: string;
}

export interface RadicalEtymologyItem {
  id: string;
  radical: string;
  sideForm?: string;
  pinyin: string;
  meaning: string;
  category: RadicalCategory;
  originObject: string;
  evolutionStory: string;
  compounds: RadicalCompoundExample[];
  huntTargets: RadicalHuntChar[];
}

export const RADICAL_ETYMOLOGY: RadicalEtymologyItem[] = [
  {
    id: 'door',
    radical: '门',
    pinyin: 'mén',
    meaning: 'door / gate',
    category: 'Objects & Daily Life',
    originObject: 'Swinging double saloon doors',
    evolutionStory:
      'Ancient inscriptions sketched two upright wooden door leaves with hinges at the top; modern simplified 门 keeps the clean doorframe silhouette.',
    compounds: [
      {
        parts: ['门', '口'],
        result: '问',
        pinyin: 'wèn',
        english: 'ask',
        story: 'A mouth (口) speaking through a doorway (门) means asking a question.',
      },
      {
        parts: ['门', '耳'],
        result: '闻',
        pinyin: 'wén',
        english: 'hear / smell / news',
        story: 'Pressing an ear (耳) quietly to a door (门) lets you hear news.',
      },
      {
        parts: ['门', '日'],
        result: '间',
        pinyin: 'jiān',
        english: 'room / between',
        story: 'Sunlight (日) slipping through double doors illuminates the space between.',
      },
    ],
    huntTargets: [
      { char: '问', pinyin: 'wèn', english: 'ask' },
      { char: '间', pinyin: 'jiān', english: 'between / room' },
      { char: '闻', pinyin: 'wén', english: 'hear / news' },
      { char: '们', pinyin: 'men', english: 'plural marker' },
      { char: '闪', pinyin: 'shǎn', english: 'flash' },
      { char: '闭', pinyin: 'bì', english: 'close / shut' },
      { char: '闲', pinyin: 'xián', english: 'leisurely' },
    ],
  },
  {
    id: 'water',
    radical: '氵',
    sideForm: '水',
    pinyin: 'shuǐ',
    meaning: 'water / liquid',
    category: 'Nature & Elements',
    originObject: 'Three splashes beside a winding stream',
    evolutionStory:
      'Standalone 水 shows a central rushing current flanked by droplets; tucked on the left side of a character, it streamlines neatly into three crisp water drops (氵).',
    compounds: [
      {
        parts: ['氵', '可'],
        result: '河',
        pinyin: 'hé',
        english: 'river',
        story: 'Water flowing along a carved riverbed (黄河 Yellow River).',
      },
      {
        parts: ['氵', '青'],
        result: '清',
        pinyin: 'qīng',
        english: 'clear / clean',
        story: 'Pure blue-green water becomes crystal clear.',
      },
      {
        parts: ['氵', '舌'],
        result: '活',
        pinyin: 'huó',
        english: 'live / lively',
        story: 'Fresh water cooling the tongue sustains life!',
      },
    ],
    huntTargets: [
      { char: '河', pinyin: 'hé', english: 'river' },
      { char: '海', pinyin: 'hǎi', english: 'sea / ocean' },
      { char: '洗', pinyin: 'xǐ', english: 'wash' },
      { char: '清', pinyin: 'qīng', english: 'clear' },
      { char: '汁', pinyin: 'zhī', english: 'juice' },
      { char: '汤', pinyin: 'tāng', english: 'soup' },
      { char: '活', pinyin: 'huó', english: 'live' },
    ],
  },
  {
    id: 'fire',
    radical: '火',
    sideForm: '灬',
    pinyin: 'huǒ',
    meaning: 'fire / heat',
    category: 'Nature & Elements',
    originObject: 'Campfire logs with dancing sparks',
    evolutionStory:
      'Oracle bone carvings drew rising flames licking upward with two glowing sparks; underneath characters (like 热), four embers form 灬.',
    compounds: [
      {
        parts: ['火', '少'],
        result: '炒',
        pinyin: 'chǎo',
        english: 'stir-fry',
        story: 'High campfire flames heating small ingredients make sizzling stir-fry!',
      },
      {
        parts: ['火', '火'],
        result: '炎',
        pinyin: 'yán',
        english: 'blazing hot',
        story: 'Two stacked fires multiply the scorching summer heat.',
      },
      {
        parts: ['火', '丁'],
        result: '灯',
        pinyin: 'dēng',
        english: 'lamp / lantern',
        story: 'A bright flame glowing steadily on a stand.',
      },
    ],
    huntTargets: [
      { char: '炒', pinyin: 'chǎo', english: 'stir-fry' },
      { char: '灯', pinyin: 'dēng', english: 'lamp' },
      { char: '烤', pinyin: 'kǎo', english: 'roast / grill' },
      { char: '烧', pinyin: 'shāo', english: 'burn / simmer' },
      { char: '热', pinyin: 'rè', english: 'hot' },
      { char: '烟', pinyin: 'yān', english: 'smoke' },
    ],
  },
  {
    id: 'tree',
    radical: '木',
    pinyin: 'mù',
    meaning: 'tree / wood',
    category: 'Nature & Elements',
    originObject: 'Trunk, leafy branches & spreading roots',
    evolutionStory:
      'Start with a tall vertical trunk, top branches rising upward, and deep roots anchoring downward into soil.',
    compounds: [
      {
        parts: ['木', '木'],
        result: '林',
        pinyin: 'lín',
        english: 'woods / grove',
        story: 'Two trees standing side by side grow into woods.',
      },
      {
        parts: ['木', '木', '木'],
        result: '森',
        pinyin: 'sēn',
        english: 'dense forest',
        story: 'Three towering trees create a lush, deep forest (森林)!',
      },
      {
        parts: ['人', '木'],
        result: '休',
        pinyin: 'xiū',
        english: 'rest',
        story: 'A traveler leaning calmly against a shady tree takes a rest.',
      },
    ],
    huntTargets: [
      { char: '林', pinyin: 'lín', english: 'woods' },
      { char: '森', pinyin: 'sēn', english: 'forest' },
      { char: '树', pinyin: 'shù', english: 'tree' },
      { char: '休', pinyin: 'xiū', english: 'rest' },
      { char: '桌', pinyin: 'zhuō', english: 'table' },
      { char: '椅', pinyin: 'yǐ', english: 'chair' },
      { char: '杯', pinyin: 'bēi', english: 'cup' },
    ],
  },
  {
    id: 'sun',
    radical: '日',
    pinyin: 'rì',
    meaning: 'sun / day',
    category: 'Nature & Elements',
    originObject: 'Bright circular sun with a center dot',
    evolutionStory:
      'Square calligraphy brushes squared off the ancient round solar disk—preserving the radiant dot inside as a clean middle crossbar.',
    compounds: [
      {
        parts: ['日', '月'],
        result: '明',
        pinyin: 'míng',
        english: 'bright / tomorrow',
        story: 'Sun (日) and moon (月) shining together illuminate tomorrow.',
      },
      {
        parts: ['日', '青'],
        result: '晴',
        pinyin: 'qíng',
        english: 'sunny / clear sky',
        story: 'Warm sunlight illuminating crisp blue skies brings a sunny day!',
      },
      {
        parts: ['日', '寸'],
        result: '时',
        pinyin: 'shí',
        english: 'time / hour',
        story: 'Measuring the sun’s movement marks hours and time.',
      },
    ],
    huntTargets: [
      { char: '明', pinyin: 'míng', english: 'bright' },
      { char: '晴', pinyin: 'qíng', english: 'sunny' },
      { char: '早', pinyin: 'zǎo', english: 'early' },
      { char: '晚', pinyin: 'wǎn', english: 'evening' },
      { char: '星', pinyin: 'xīng', english: 'star' },
      { char: '时', pinyin: 'shí', english: 'time' },
    ],
  },
  {
    id: 'moon',
    radical: '月',
    pinyin: 'yuè',
    meaning: 'moon / month / flesh',
    category: 'Nature & Elements',
    originObject: 'Glowing crescent moon',
    evolutionStory:
      'Born as a curving crescent moon marking lunar months; in body-part words (脸, 胖, 腿), a historic similar flesh stroke merged visually into 月!',
    compounds: [
      {
        parts: ['月', '月'],
        result: '朋',
        pinyin: 'péng',
        english: 'friend',
        story: 'Originally two strings of jade shells, now pictured as two moons orbiting side by side!',
      },
      {
        parts: ['夕', '口'],
        result: '名',
        pinyin: 'míng',
        english: 'name',
        story: 'Calling out your name by moonlight at dusk so friends recognize you.',
      },
    ],
    huntTargets: [
      { char: '明', pinyin: 'míng', english: 'bright' },
      { char: '朋', pinyin: 'péng', english: 'friend' },
      { char: '期', pinyin: 'qī', english: 'period / week' },
      { char: '肚', pinyin: 'dù', english: 'belly' },
      { char: '脚', pinyin: 'jiǎo', english: 'foot' },
      { char: '脸', pinyin: 'liǎn', english: 'face' },
    ],
  },
  {
    id: 'mouth',
    radical: '口',
    pinyin: 'kǒu',
    meaning: 'mouth / opening',
    category: 'People & Body',
    originObject: 'Open smiling mouth',
    evolutionStory:
      'A classic pictograph of an open mouth—now marking speaking, tasting, sounds, exclamations, and doorways.',
    compounds: [
      {
        parts: ['口', '十'],
        result: '叶',
        pinyin: 'yè',
        english: 'leaf',
        story: 'Leaves unfolding at the tip of a stem.',
      },
      {
        parts: ['口', '马'],
        result: '吗',
        pinyin: 'ma',
        english: 'question particle',
        story: 'Mouth shows a spoken utterance; 马 contributes the sound ma.',
      },
      {
        parts: ['口', '鸟'],
        result: '鸣',
        pinyin: 'míng',
        english: 'birdsong / chirp',
        story: 'A bird opening its beak (口) to sing across trees.',
      },
    ],
    huntTargets: [
      { char: '吃', pinyin: 'chī', english: 'eat' },
      { char: '喝', pinyin: 'hē', english: 'drink' },
      { char: '叫', pinyin: 'jiào', english: 'be called' },
      { char: '听', pinyin: 'tīng', english: 'listen' },
      { char: '问', pinyin: 'wèn', english: 'ask' },
      { char: '吗', pinyin: 'ma', english: 'question particle' },
      { char: '吧', pinyin: 'ba', english: 'suggestion particle' },
    ],
  },
  {
    id: 'heart',
    radical: '心',
    sideForm: '忄',
    pinyin: 'xīn',
    meaning: 'heart / emotion / mind',
    category: 'People & Body',
    originObject: 'Beating chambers of a human heart',
    evolutionStory:
      'Ancient Chinese viewed the heart as the center of BOTH emotion and thought. On the left edge, it stands upright neatly as 忄!',
    compounds: [
      {
        parts: ['音', '心'],
        result: '意',
        pinyin: 'yì',
        english: 'meaning / idea',
        story: 'Hearing the quiet sound (音) inside the heart (心) reveals true meaning.',
      },
      {
        parts: ['忄', '青'],
        result: '情',
        pinyin: 'qíng',
        english: 'feeling / emotion',
        story: 'Heart radical 忄 signals feelings, mood, and affection.',
      },
      {
        parts: ['亡', '心'],
        result: '忘',
        pinyin: 'wàng',
        english: 'forget',
        story: 'When something vanishes (亡) from your heart-mind (心), you forget it!',
      },
    ],
    huntTargets: [
      { char: '想', pinyin: 'xiǎng', english: 'think / miss' },
      { char: '思', pinyin: 'sī', english: 'thought' },
      { char: '忘', pinyin: 'wàng', english: 'forget' },
      { char: '忙', pinyin: 'máng', english: 'busy' },
      { char: '情', pinyin: 'qíng', english: 'feeling' },
      { char: '快', pinyin: 'kuài', english: 'fast / happy' },
      { char: '慢', pinyin: 'màn', english: 'slow' },
    ],
  },
  {
    id: 'woman',
    radical: '女',
    pinyin: 'nǚ',
    meaning: 'woman / feminine',
    category: 'People & Body',
    originObject: 'Kneeling graceful figure with folded hands',
    evolutionStory:
      'Early bone carvings depicted a poised kneeling person; today 女 anchors family words from mother and sister to surname.',
    compounds: [
      {
        parts: ['女', '子'],
        result: '好',
        pinyin: 'hǎo',
        english: 'good / well',
        story: 'A mother (女) lovingly beside her child (子) means "good".',
      },
      {
        parts: ['女', '马'],
        result: '妈',
        pinyin: 'mā',
        english: 'mom',
        story: 'Woman radical tells meaning; 马 provides the mā sound.',
      },
      {
        parts: ['女', '生'],
        result: '姓',
        pinyin: 'xìng',
        english: 'surname / family name',
        story: 'Traces ancient lineage back through the maternal bloodline!',
      },
    ],
    huntTargets: [
      { char: '好', pinyin: 'hǎo', english: 'good' },
      { char: '妈', pinyin: 'mā', english: 'mom' },
      { char: '姐', pinyin: 'jiě', english: 'older sister' },
      { char: '妹', pinyin: 'mèi', english: 'younger sister' },
      { char: '她', pinyin: 'tā', english: 'she / her' },
      { char: '姓', pinyin: 'xìng', english: 'surname' },
    ],
  },
  {
    id: 'person',
    radical: '人',
    sideForm: '亻',
    pinyin: 'rén',
    meaning: 'person / people',
    category: 'People & Body',
    originObject: 'Walking silhouette in profile',
    evolutionStory:
      'Two simple leaning strokes supporting one another picture a person striding forward; tucked on the left, it slims into 亻.',
    compounds: [
      {
        parts: ['人', '人'],
        result: '从',
        pinyin: 'cóng',
        english: 'follow / from',
        story: 'One person walking directly behind another means to follow!',
      },
      {
        parts: ['人', '人', '人'],
        result: '众',
        pinyin: 'zhòng',
        english: 'crowd / multitude',
        story: 'Three people gathered together represent a bustling crowd.',
      },
      {
        parts: ['亻', '门'],
        result: '们',
        pinyin: 'men',
        english: 'plural suffix',
        story: 'People standing together turn pronouns plural: 我们, 你们!',
      },
    ],
    huntTargets: [
      { char: '从', pinyin: 'cóng', english: 'follow / from' },
      { char: '众', pinyin: 'zhòng', english: 'crowd' },
      { char: '你', pinyin: 'nǐ', english: 'you' },
      { char: '他', pinyin: 'tā', english: 'he / him' },
      { char: '们', pinyin: 'men', english: 'plural suffix' },
      { char: '住', pinyin: 'zhù', english: 'live / stay' },
      { char: '作', pinyin: 'zuò', english: 'do / work' },
    ],
  },
  {
    id: 'mountain',
    radical: '山',
    pinyin: 'shān',
    meaning: 'mountain / peak',
    category: 'Nature & Elements',
    originObject: 'Three jagged mountain peaks',
    evolutionStory:
      'One tall central peak flanked by two shorter ridges—almost unchanged for 3,000 years!',
    compounds: [
      {
        parts: ['山', '石'],
        result: '岩',
        pinyin: 'yán',
        english: 'rock / cliff',
        story: 'Solid stone (石) crowning a mountain ridge (山) forms cliffs.',
      },
      {
        parts: ['山', '夕'],
        result: '岁',
        pinyin: 'suì',
        english: 'year / age',
        story: 'Marking seasons and evenings passing above peaks.',
      },
    ],
    huntTargets: [
      { char: '岩', pinyin: 'yán', english: 'cliff / rock' },
      { char: '岁', pinyin: 'suì', english: 'age / year' },
      { char: '岛', pinyin: 'dǎo', english: 'island' },
      { char: '峰', pinyin: 'fēng', english: 'summit / peak' },
      { char: '岭', pinyin: 'lǐng', english: 'mountain ridge' },
      { char: '岸', pinyin: 'àn', english: 'shore / bank' },
    ],
  },
  {
    id: 'rain',
    radical: '雨',
    pinyin: 'yǔ',
    meaning: 'rain / weather',
    category: 'Nature & Elements',
    originObject: 'Four raindrops falling beneath cloud and sky',
    evolutionStory:
      'Top horizontal bar is sky, arched box beneath is heavy storm cloud, and four crisp dashes inside are raindrops falling to earth.',
    compounds: [
      {
        parts: ['雨', '田'],
        result: '雷',
        pinyin: 'léi',
        english: 'thunder',
        story: 'Rain clouds rumbling directly over open rice fields bring thunder!',
      },
      {
        parts: ['雨', 'ヨ'],
        result: '雪',
        pinyin: 'xuě',
        english: 'snow',
        story: 'Winter precipitation light enough to sweep softly away.',
      },
    ],
    huntTargets: [
      { char: '雪', pinyin: 'xuě', english: 'snow' },
      { char: '雷', pinyin: 'léi', english: 'thunder' },
      { char: '零', pinyin: 'líng', english: 'zero' },
      { char: '需', pinyin: 'xū', english: 'need' },
      { char: '雾', pinyin: 'wù', english: 'fog' },
      { char: '露', pinyin: 'lù', english: 'dew / reveal' },
    ],
  },
  {
    id: 'speech',
    radical: '言',
    sideForm: '讠',
    pinyin: 'yán',
    meaning: 'speech / language',
    category: 'People & Body',
    originObject: 'Sound waves rising above an open mouth',
    evolutionStory:
      'Standalone 言 draws voice bars soaring from 口; on the left edge, quick brushstrokes simplify it into sleek 讠—anchor of speaking words!',
    compounds: [
      {
        parts: ['讠', '舌'],
        result: '话',
        pinyin: 'huà',
        english: 'speech / words',
        story: 'Speech (讠) + tongue (舌) forms everyday spoken words (说话)!',
      },
      {
        parts: ['讠', '青'],
        result: '请',
        pinyin: 'qǐng',
        english: 'please / invite',
        story: 'Clear, courteous speech begins with 请.',
      },
      {
        parts: ['讠', '谢'],
        result: '谢',
        pinyin: 'xiè',
        english: 'thank',
        story: 'Expressing warm gratitude through spoken words (谢谢)!',
      },
    ],
    huntTargets: [
      { char: '说', pinyin: 'shuō', english: 'speak' },
      { char: '话', pinyin: 'huà', english: 'words / speech' },
      { char: '请', pinyin: 'qǐng', english: 'please' },
      { char: '谢', pinyin: 'xiè', english: 'thank' },
      { char: '语', pinyin: 'yǔ', english: 'language' },
      { char: '课', pinyin: 'kè', english: 'lesson / class' },
      { char: '读', pinyin: 'dú', english: 'read aloud' },
    ],
  },
  {
    id: 'hand',
    radical: '手',
    sideForm: '扌',
    pinyin: 'shǒu',
    meaning: 'hand / physical action',
    category: 'People & Body',
    originObject: 'Five open fingers & palm',
    evolutionStory:
      'Drawn as five spread fingers waving over a wrist; compacted on the left as 扌, it powers action verbs like push, pull, play ball, and hold.',
    compounds: [
      {
        parts: ['扌', '丁'],
        result: '打',
        pinyin: 'dǎ',
        english: 'hit / play / call',
        story: 'Hand motion driving impact: 打电话, 打篮球!',
      },
      {
        parts: ['手', '目'],
        result: '看',
        pinyin: 'kàn',
        english: 'look / watch / read',
        story: 'Shading your eyes (目) with your hand (手) to peer into the distance!',
      },
      {
        parts: ['扌', '找'],
        result: '找',
        pinyin: 'zhǎo',
        english: 'look for / find',
        story: 'Hands reaching out carefully to search for something lost.',
      },
    ],
    huntTargets: [
      { char: '打', pinyin: 'dǎ', english: 'play / call' },
      { char: '找', pinyin: 'zhǎo', english: 'look for' },
      { char: '把', pinyin: 'bǎ', english: 'hold / grasp' },
      { char: '拿', pinyin: 'ná', english: 'take / hold' },
      { char: '推', pinyin: 'tuī', english: 'push' },
      { char: '拉', pinyin: 'lā', english: 'pull' },
      { char: '看', pinyin: 'kàn', english: 'look / watch' },
    ],
  },
  {
    id: 'foot',
    radical: '足',
    sideForm: '𧾷',
    pinyin: 'zú',
    meaning: 'foot / walk / jump',
    category: 'People & Body',
    originObject: 'Kneecap over a striding ankle and toes',
    evolutionStory:
      'Top square represents the knee/thigh above the lower leg and grounded foot—signaling running, jumping, kicking, and roads.',
    compounds: [
      {
        parts: ['𧾷', '包'],
        result: '跑',
        pinyin: 'pǎo',
        english: 'run',
        story: 'Rapidly pumping legs and feet forward (跑步)!',
      },
      {
        parts: ['𧾷', '各'],
        result: '路',
        pinyin: 'lù',
        english: 'road / path',
        story: 'A well-traveled path marked by footsteps reaching each place.',
      },
    ],
    huntTargets: [
      { char: '跑', pinyin: 'pǎo', english: 'run' },
      { char: '路', pinyin: 'lù', english: 'road / way' },
      { char: '踢', pinyin: 'tī', english: 'kick' },
      { char: '跳', pinyin: 'tiào', english: 'jump' },
      { char: '跟', pinyin: 'gēn', english: 'follow / with' },
      { char: '站', pinyin: 'zhàn', english: 'stand / station' },
    ],
  },
  {
    id: 'eye',
    radical: '目',
    pinyin: 'mù',
    meaning: 'eye / vision',
    category: 'People & Body',
    originObject: 'Horizontal human eye tilted vertically',
    evolutionStory:
      'Drawn sideways originally with an iris inside two eyelids, later rotated 90° vertically so stacks stay tall and balanced—notice the 2 lines inside (sun 日 only has 1)!',
    compounds: [
      {
        parts: ['目', '青'],
        result: '睛',
        pinyin: 'jīng',
        english: 'eyeball / eye',
        story: 'Clear bright eyes (眼睛)!',
      },
      {
        parts: ['目', '木'],
        result: '相',
        pinyin: 'xiāng',
        english: 'observe / mutual',
        story: 'Eyes inspecting a tall tree closely—hence looking & mutuality.',
      },
    ],
    huntTargets: [
      { char: '眼', pinyin: 'yǎn', english: 'eye' },
      { char: '睛', pinyin: 'jīng', english: 'eyeball' },
      { char: '睡', pinyin: 'shuì', english: 'sleep' },
      { char: '相', pinyin: 'xiāng', english: 'mutual' },
      { char: '着', pinyin: 'zhe', english: 'state particle' },
      { char: '看', pinyin: 'kàn', english: 'look / read' },
    ],
  },
  {
    id: 'ear',
    radical: '耳',
    pinyin: 'ěr',
    meaning: 'ear / listen',
    category: 'People & Body',
    originObject: 'Curved outer shell of a human ear',
    evolutionStory:
      'Sketched directly from the rim and inner ridges of an ear, now squared off crisply into stacked horizontal lines.',
    compounds: [
      {
        parts: ['门', '耳'],
        result: '闻',
        pinyin: 'wén',
        english: 'hear / smell / news',
        story: 'Eavesdropping through an open door with your ear.',
      },
      {
        parts: ['耳', '总'],
        result: '聪',
        pinyin: 'cōng',
        english: 'clever / sharp-eared',
        story: 'Listening attentively makes someone sharp and clever (聪明)!',
      },
    ],
    huntTargets: [
      { char: '闻', pinyin: 'wén', english: 'hear / news' },
      { char: '聪', pinyin: 'cōng', english: 'clever' },
      { char: '聊', pinyin: 'liáo', english: 'chat' },
      { char: '职', pinyin: 'zhí', english: 'job / duty' },
      { char: '取', pinyin: 'qǔ', english: 'fetch / take' },
    ],
  },
  {
    id: 'earth',
    radical: '土',
    pinyin: 'tǔ',
    meaning: 'earth / soil / ground',
    category: 'Nature & Elements',
    originObject: 'Mound of earth rising above solid ground',
    evolutionStory:
      'A short vertical lump resting solidly on two horizontal layers of soil—anchor for ground, walls, fields, and cities.',
    compounds: [
      {
        parts: ['土', '成'],
        result: '城',
        pinyin: 'chéng',
        english: 'city / wall',
        story: 'Earthen ramparts rising to protect a bustling city (长城!).',
      },
      {
        parts: ['土', '里'],
        result: '埋',
        pinyin: 'mái',
        english: 'bury',
        story: 'Placing something neatly beneath soil.',
      },
    ],
    huntTargets: [
      { char: '地', pinyin: 'dì', english: 'ground / earth' },
      { char: '城', pinyin: 'chéng', english: 'city' },
      { char: '坐', pinyin: 'zuò', english: 'sit' },
      { char: '场', pinyin: 'chǎng', english: 'field / plaza' },
      { char: '块', pinyin: 'kuài', english: 'piece / yuan' },
      { char: '墙', pinyin: 'qiáng', english: 'wall' },
    ],
  },
  {
    id: 'field',
    radical: '田',
    pinyin: 'tián',
    meaning: 'rice field / plot',
    category: 'Nature & Elements',
    originObject: 'Crisscrossing irrigation ridges inside a farm plot',
    evolutionStory:
      'An aerial view of tidy squared farmland divided by narrow raised paths!',
    compounds: [
      {
        parts: ['田', '力'],
        result: '男',
        pinyin: 'nán',
        english: 'man / male',
        story: 'Muscle and strength (力) plowing open fields (田).',
      },
      {
        parts: ['田', '心'],
        result: '思',
        pinyin: 'sī',
        english: 'think / ponder',
        story: 'Rows of careful thoughts mapped neatly across the heart-mind.',
      },
    ],
    huntTargets: [
      { char: '男', pinyin: 'nán', english: 'male / man' },
      { char: '思', pinyin: 'sī', english: 'think' },
      { char: '留', pinyin: 'liú', english: 'stay / keep' },
      { char: '画', pinyin: 'huà', english: 'paint / picture' },
      { char: '雷', pinyin: 'léi', english: 'thunder' },
    ],
  },
  {
    id: 'stone',
    radical: '石',
    pinyin: 'shí',
    meaning: 'stone / rock',
    category: 'Nature & Elements',
    originObject: 'Boulder sitting tucked beneath a cliff overhang',
    evolutionStory:
      'A sweeping cliff roof (厂) sheltering a solid boulder (口) below—marking rocks, bowls, bricks, and minerals.',
    compounds: [
      {
        parts: ['山', '石'],
        result: '岩',
        pinyin: 'yán',
        english: 'rock / crag',
        story: 'Stones clinging high to a mountain face.',
      },
      {
        parts: ['石', '皮'],
        result: '破',
        pinyin: 'pò',
        english: 'broken / torn',
        story: 'A sharp rock striking and cracking open a surface.',
      },
    ],
    huntTargets: [
      { char: '破', pinyin: 'pò', english: 'broken' },
      { char: '碗', pinyin: 'wǎn', english: 'bowl' },
      { char: '砖', pinyin: 'zhuān', english: 'brick' },
      { char: '研', pinyin: 'yán', english: 'grind / research' },
      { char: '码', pinyin: 'mǎ', english: 'code / yard' },
    ],
  },
  {
    id: 'grass',
    radical: '艹',
    sideForm: '草',
    pinyin: 'cǎo',
    meaning: 'grass / plants / herbs',
    category: 'Nature & Elements',
    originObject: 'Sprouting twin grass blades',
    evolutionStory:
      'Drawn cleanly atop hundreds of flowers, teas, veggies, and medicines as two horizontal stems pierced by two shoots.',
    compounds: [
      {
        parts: ['艹', '化'],
        result: '花',
        pinyin: 'huā',
        english: 'flower / blossom',
        story: 'Green plant buds transforming (化) into colorful flowers!',
      },
      {
        parts: ['艹', '人木'],
        result: '茶',
        pinyin: 'chá',
        english: 'tea',
        story: 'A person gathering fragrant green leaves among wild tea trees!',
      },
    ],
    huntTargets: [
      { char: '花', pinyin: 'huā', english: 'flower' },
      { char: '草', pinyin: 'cǎo', english: 'grass' },
      { char: '茶', pinyin: 'chá', english: 'tea' },
      { char: '菜', pinyin: 'cài', english: 'vegetable / dish' },
      { char: '药', pinyin: 'yào', english: 'medicine' },
      { char: '英', pinyin: 'yīng', english: 'hero / English' },
    ],
  },
  {
    id: 'bamboo',
    radical: '竹',
    sideForm: '⺮',
    pinyin: 'zhú',
    meaning: 'bamboo / writing',
    category: 'Nature & Elements',
    originObject: 'Drooping bamboo twigs side by side',
    evolutionStory:
      'Before paper existed, Chinese books were written on tied bamboo slips—so baskets, pens, chopsticks, and smiles carry ⺮ at top!',
    compounds: [
      {
        parts: ['⺮', '毛'],
        result: '笔',
        pinyin: 'bǐ',
        english: 'pen / brush',
        story: 'A hollow bamboo stem holding soft animal hair forms the Chinese brush pen!',
      },
      {
        parts: ['⺮', '天'],
        result: '笑',
        pinyin: 'xiào',
        english: 'laugh / smile',
        story: 'Bamboo rustling joyfully like squinting eyes when laughing!',
      },
    ],
    huntTargets: [
      { char: '笔', pinyin: 'bǐ', english: 'pen / brush' },
      { char: '笑', pinyin: 'xiào', english: 'smile / laugh' },
      { char: '第', pinyin: 'dì', english: 'ordinal prefix' },
      { char: '等', pinyin: 'děng', english: 'wait / equal' },
      { char: '答', pinyin: 'dá', english: 'answer' },
      { char: '筷', pinyin: 'kuài', english: 'chopsticks' },
    ],
  },
  {
    id: 'horse',
    radical: '马',
    pinyin: 'mǎ',
    meaning: 'horse / fast ride',
    category: 'Animals & Food',
    originObject: 'Galloping horse with flowing mane & tail',
    evolutionStory:
      'Once showed head, flowing mane, four legs, and tail—now condensed into three brisk strokes charging forward.',
    compounds: [
      {
        parts: ['女', '马'],
        result: '妈',
        pinyin: 'mā',
        english: 'mom',
        story: 'Woman meaning + ma pronunciation.',
      },
      {
        parts: ['马', '大'],
        result: '骑',
        pinyin: 'qí',
        english: 'ride (horse/bike)',
        story: 'Sitting astride a galloping horse—or today, riding shared bikes!',
      },
    ],
    huntTargets: [
      { char: '骑', pinyin: 'qí', english: 'ride' },
      { char: '妈', pinyin: 'mā', english: 'mom' },
      { char: '吗', pinyin: 'ma', english: 'question particle' },
      { char: '驾', pinyin: 'jià', english: 'drive' },
      { char: '验', pinyin: 'yàn', english: 'test / verify' },
    ],
  },
  {
    id: 'fish',
    radical: '鱼',
    pinyin: 'yú',
    meaning: 'fish / seafood',
    category: 'Animals & Food',
    originObject: 'Pointed fish head, scaled body & tail',
    evolutionStory:
      'From top to bottom: pointed snout, scaly grid body, and horizontal tail stroke swimming across the water.',
    compounds: [
      {
        parts: ['鱼', '羊'],
        result: '鲜',
        pinyin: 'xiān',
        english: 'fresh / delicious',
        story: 'Tender fish + savory lamb captures the peak of umami freshness (新鲜)!',
      },
    ],
    huntTargets: [
      { char: '鲜', pinyin: 'xiān', english: 'fresh' },
      { char: '鲤', pinyin: 'lǐ', english: 'carp' },
      { char: '鲸', pinyin: 'jīng', english: 'whale' },
      { char: '鲁', pinyin: 'lǔ', english: 'Shandong / blunt' },
    ],
  },
  {
    id: 'bird',
    radical: '鸟',
    pinyin: 'niǎo',
    meaning: 'bird / feathered creature',
    category: 'Animals & Food',
    originObject: 'Perched bird crest, eye, wing & tail',
    evolutionStory:
      'Look carefully: crest dot at top, bright eye inside head, curving wing feather, and perch bar underneath.',
    compounds: [
      {
        parts: ['又', '鸟'],
        result: '鸡',
        pinyin: 'jī',
        english: 'chicken',
        story: 'Common farm bird on every Chinese street-food menu.',
      },
      {
        parts: ['甲', '鸟'],
        result: '鸭',
        pinyin: 'yā',
        english: 'duck',
        story: 'Quacking duck (北京烤鸭) paired with its bird radical.',
      },
    ],
    huntTargets: [
      { char: '鸡', pinyin: 'jī', english: 'chicken' },
      { char: '鸭', pinyin: 'yā', english: 'duck' },
      { char: '鹅', pinyin: 'é', english: 'goose' },
      { char: '鸣', pinyin: 'míng', english: 'chirp' },
    ],
  },
  {
    id: 'food',
    radical: '饣',
    sideForm: '食',
    pinyin: 'shí',
    meaning: 'food / eating',
    category: 'Animals & Food',
    originObject: 'Covered serving bowl full of rice',
    evolutionStory:
      'Standalone 食 pictures a lid covering piled grain in a pedestal bowl; on the left edge it compacts smoothly to 饣.',
    compounds: [
      {
        parts: ['饣', '反'],
        result: '饭',
        pinyin: 'fàn',
        english: 'cooked rice / meal',
        story: 'Staple grain meal served warm (米饭, 吃饭).',
      },
      {
        parts: ['饣', '交'],
        result: '饺',
        pinyin: 'jiǎo',
        english: 'dumpling',
        story: 'Folded crescent food wrapping delicious fillings (饺子)!',
      },
    ],
    huntTargets: [
      { char: '饭', pinyin: 'fàn', english: 'meal / rice' },
      { char: '饺', pinyin: 'jiǎo', english: 'dumpling' },
      { char: '饿', pinyin: 'è', english: 'hungry' },
      { char: '饱', pinyin: 'bǎo', english: 'full' },
      { char: '饮', pinyin: 'yǐn', english: 'beverage' },
      { char: '馆', pinyin: 'guǎn', english: 'restaurant / hall' },
    ],
  },
  {
    id: 'gold',
    radical: '钅',
    sideForm: '金',
    pinyin: 'jīn',
    meaning: 'metal / gold / money',
    category: 'Objects & Daily Life',
    originObject: 'Glinting gold nuggets buried underground',
    evolutionStory:
      'Standalone 金 shows nuggets hidden beneath soil and furnace roof; simplified on the left as 钅, it forms keys, iron, bells, and silver.',
    compounds: [
      {
        parts: ['钅', '艮'],
        result: '银',
        pinyin: 'yín',
        english: 'silver / bank',
        story: 'Precious white metal powering 银行 (bank)!',
      },
      {
        parts: ['钅', '令'],
        result: '铃',
        pinyin: 'líng',
        english: 'bell / chime',
        story: 'Clear metallic ring echoing above a shop doorway.',
      },
    ],
    huntTargets: [
      { char: '银', pinyin: 'yín', english: 'silver / bank' },
      { char: '钱', pinyin: 'qián', english: 'money' },
      { char: '钟', pinyin: 'zhōng', english: 'clock / bell' },
      { char: '铁', pinyin: 'tiě', english: 'iron / subway' },
      { char: '错', pinyin: 'cuò', english: 'wrong / mistake' },
      { char: '钥', pinyin: 'yào', english: 'key' },
    ],
  },
  {
    id: 'shell',
    radical: '贝',
    pinyin: 'bèi',
    meaning: 'cowrie shell / wealth',
    category: 'Objects & Daily Life',
    originObject: 'Striped cowrie shell once used as currency',
    evolutionStory:
      'Ancient Chinese traded shiny cowrie shells as money—so prices, gifts, shopping, and expense words carry 贝!',
    compounds: [
      {
        parts: ['中', '贝'],
        result: '贵',
        pinyin: 'guì',
        english: 'expensive / noble',
        story: 'High value tied directly to rare shell treasure.',
      },
      {
        parts: ['一', '贝'],
        result: '买',
        pinyin: 'mǎi',
        english: 'buy',
        story: 'Bringing money/shells inside a net to purchase goods.',
      },
    ],
    huntTargets: [
      { char: '买', pinyin: 'mǎi', english: 'buy' },
      { char: '卖', pinyin: 'mài', english: 'sell' },
      { char: '贵', pinyin: 'guì', english: 'expensive' },
      { char: '费', pinyin: 'fèi', english: 'fee / cost' },
      { char: '财', pinyin: 'cái', english: 'wealth' },
      { char: '贴', pinyin: 'tiē', english: 'stick / paste' },
    ],
  },
  {
    id: 'vehicle',
    radical: '车',
    pinyin: 'chē',
    meaning: 'vehicle / wheel / cart',
    category: 'Objects & Daily Life',
    originObject: 'Overhead chariot axle and twin wheels',
    evolutionStory:
      'Original pictograph showed a horse-drawn carriage from above; simplified 车 retains the crossbar axle cleanly.',
    compounds: [
      {
        parts: ['车', '专'],
        result: '转',
        pinyin: 'zhuǎn',
        english: 'turn / transfer',
        story: 'Wheeling smoothly around a corner.',
      },
      {
        parts: ['车', '较'],
        result: '较',
        pinyin: 'jiào',
        english: 'compare',
        story: 'Weighing axle heights evenly—hence 比较 (compare)!',
      },
    ],
    huntTargets: [
      { char: '辆', pinyin: 'liàng', english: 'classifier for vehicles' },
      { char: '轮', pinyin: 'lún', english: 'wheel' },
      { char: '轻', pinyin: 'qīng', english: 'lightweight' },
      { char: '转', pinyin: 'zhuǎn', english: 'turn' },
      { char: '输', pinyin: 'shū', english: 'lose / transport' },
    ],
  },
  {
    id: 'knife',
    radical: '刀',
    sideForm: '刂',
    pinyin: 'dāo',
    meaning: 'knife / cut',
    category: 'Objects & Daily Life',
    originObject: 'Curved kitchen blade & handle',
    evolutionStory:
      'Curving single blade drawn cleanly; standing upright on the right side as two crisp strokes 刂, it signals slicing, dividing, and arriving!',
    compounds: [
      {
        parts: ['八', '刀'],
        result: '分',
        pinyin: 'fēn',
        english: 'divide / minute / point',
        story: 'A sharp blade (刀) splitting things apart (八) divides minutes and scores!',
      },
      {
        parts: ['七', '刀'],
        result: '切',
        pinyin: 'qiē',
        english: 'cut / slice',
        story: 'Slicing vegetables neatly with a blade.',
      },
    ],
    huntTargets: [
      { char: '分', pinyin: 'fēn', english: 'divide / minute' },
      { char: '切', pinyin: 'qiē', english: 'cut / slice' },
      { char: '到', pinyin: 'dào', english: 'arrive' },
      { char: '别', pinyin: 'bié', english: 'other / don’t' },
      { char: '刻', pinyin: 'kè', english: 'carve / quarter hour' },
    ],
  },
  {
    id: 'clothes',
    radical: '衤',
    sideForm: '衣',
    pinyin: 'yī',
    meaning: 'clothing / fabric',
    category: 'Objects & Daily Life',
    originObject: 'Wrapped traditional robe collar & sleeves',
    evolutionStory:
      'Cross-wrapped robe collar and long flowing sleeves; tucked onto the left with a subtle extra dot (衤 vs 礻!), it forms shirts, skirts, and pockets.',
    compounds: [
      {
        parts: ['衤', '寸'],
        result: '衬',
        pinyin: 'chèn',
        english: 'lining / shirt',
        story: 'Tailored inner cotton layer (衬衫 button-up shirt).',
      },
      {
        parts: ['衤', '库'],
        result: '裤',
        pinyin: 'kù',
        english: 'trousers / pants',
        story: 'Clothing worn on legs (裤子)!',
      },
    ],
    huntTargets: [
      { char: '衬', pinyin: 'chèn', english: 'shirt' },
      { char: '衫', pinyin: 'shān', english: 'blouse / shirt' },
      { char: '裤', pinyin: 'kù', english: 'pants' },
      { char: '裙', pinyin: 'qún', english: 'skirt' },
      { char: '补', pinyin: 'bǔ', english: 'mend / patch' },
    ],
  },
  {
    id: 'jade',
    radical: '玉',
    sideForm: '王',
    pinyin: 'yù',
    meaning: 'jade / gem / king',
    category: 'Objects & Daily Life',
    originObject: 'Three glowing jade discs pierced by a silk cord',
    evolutionStory:
      'Stringing three prized jade pendants together forms 王 (later also king!); adding one tiny dot creates 玉 (jade)—treasure radical in play & rings!',
    compounds: [
      {
        parts: ['王', '元'],
        result: '玩',
        pinyin: 'wán',
        english: 'play / have fun',
        story: 'Originally rolling carved jade stones as a pastime—now playing & hanging out!',
      },
      {
        parts: ['王', '里'],
        result: '理',
        pinyin: 'lǐ',
        english: 'reason / logic',
        story: 'Tracing natural patterns inside raw jade reveals logic.',
      },
    ],
    huntTargets: [
      { char: '玩', pinyin: 'wán', english: 'play' },
      { char: '现', pinyin: 'xiàn', english: 'present / appear' },
      { char: '理', pinyin: 'lǐ', english: 'reason / logic' },
      { char: '球', pinyin: 'qiú', english: 'ball / globe' },
      { char: '班', pinyin: 'bān', english: 'class / shift' },
    ],
  },
];

// Fast reverse index: Character -> Set of matching radical IDs (prevents ambiguous distractors)
const CHAR_RADICAL_OWNERS = new Map<string, Set<string>>();
for (const rad of RADICAL_ETYMOLOGY) {
  for (const h of rad.huntTargets) {
    let set = CHAR_RADICAL_OWNERS.get(h.char);
    if (!set) {
      set = new Set<string>();
      CHAR_RADICAL_OWNERS.set(h.char, set);
    }
    set.add(rad.id);
  }
}

export interface RadicalHuntRound {
  target: RadicalEtymologyItem;
  tiles: (RadicalHuntChar & { isTarget: boolean })[];
  targetCount: number;
}

/**
 * Generates an unambiguous 9-tile "Select ALL Characters That Contain [Radical]" drill round.
 */
export function generateRadicalHuntRound(
  preferredRadicalId?: string
): RadicalHuntRound {
  const pool = RADICAL_ETYMOLOGY.filter((r) => r.huntTargets.length >= 4);
  const target =
    (preferredRadicalId ? pool.find((r) => r.id === preferredRadicalId) : undefined) ??
    pool[Math.floor(Math.random() * pool.length)];

  const targetCount = Math.min(4, Math.max(3, Math.floor(Math.random() * 2) + 3));
  const shuffledTargets = [...target.huntTargets].sort(() => Math.random() - 0.5);
  const chosenTargets = shuffledTargets.slice(0, targetCount).map((t) => ({
    ...t,
    isTarget: true,
  }));

  const targetCharSet = new Set(chosenTargets.map((t) => t.char));
  const distractorCandidates: RadicalHuntChar[] = [];
  const seenDistractorChars = new Set<string>();

  for (const other of RADICAL_ETYMOLOGY) {
    if (other.id === target.id) continue;
    for (const h of other.huntTargets) {
      if (targetCharSet.has(h.char) || seenDistractorChars.has(h.char)) continue;
      // Exclude characters also tagged as containing target.id (e.g. 问 belongs to both 门 & 口)
      const owners = CHAR_RADICAL_OWNERS.get(h.char);
      if (owners?.has(target.id)) continue;
      seenDistractorChars.add(h.char);
      distractorCandidates.push(h);
    }
  }

  const chosenDistractors = distractorCandidates
    .sort(() => Math.random() - 0.5)
    .slice(0, 9 - chosenTargets.length)
    .map((d) => ({ ...d, isTarget: false }));

  const tiles = [...chosenTargets, ...chosenDistractors].sort(
    () => Math.random() - 0.5
  );

  return {
    target,
    tiles,
    targetCount: chosenTargets.length,
  };
}
