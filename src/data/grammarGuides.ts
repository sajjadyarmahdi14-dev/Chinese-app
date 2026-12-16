export type GrammarCategory =
  | 'Core Basics'
  | 'Particles & Aspect'
  | 'Comparisons & Logic'
  | 'Sentence Patterns';

export interface GrammarExampleItem {
  hanzi: string;
  pinyin: string;
  english: string;
  highlightTag?: string;
}

export interface GrammarPodcastSegment {
  id: string;
  label: string;
  lang: 'en-US' | 'zh-CN';
  text: string;
  pinyin?: string;
  english?: string;
}

export interface GrammarGuide {
  id: string;
  title: string;
  hanziPattern: string;
  hskLevel: 1 | 2 | 3 | 4 | 5 | 6;
  category: GrammarCategory;
  emoji: string;
  subtitle: string;
  matchPatterns: string[];
  whenToUse: {
    summary: string;
    formulas: string[];
    examples: GrammarExampleItem[];
  };
  commonTrap: {
    title: string;
    explanation: string;
    wrong: GrammarExampleItem;
    right: GrammarExampleItem;
  };
  teacherNote: string;
  podcastSummary: string;
  audioScript: GrammarPodcastSegment[];
}

function makePodcast(
  id: string,
  introEn: string,
  examples: GrammarExampleItem[],
  trapEn: string,
  outroEn: string
): GrammarPodcastSegment[] {
  const segs: GrammarPodcastSegment[] = [
    {
      id: `${id}-seg-0`,
      label: 'Teacher Intro',
      lang: 'en-US',
      text: introEn,
    },
  ];
  examples.slice(0, 2).forEach((ex, idx) => {
    segs.push({
      id: `${id}-seg-ex-${idx}`,
      label: `Mandarin Example ${idx + 1}`,
      lang: 'zh-CN',
      text: ex.hanzi,
      pinyin: ex.pinyin,
      english: ex.english,
    });
    segs.push({
      id: `${id}-seg-en-${idx}`,
      label: `Meaning ${idx + 1}`,
      lang: 'en-US',
      text: `That means: ${ex.english}.`,
    });
  });
  segs.push({
    id: `${id}-seg-trap`,
    label: 'Watch Out For This Trap',
    lang: 'en-US',
    text: trapEn,
  });
  segs.push({
    id: `${id}-seg-tip`,
    label: "Bao's Takeaway",
    lang: 'en-US',
    text: outroEn,
  });
  return segs;
}

export const GRAMMAR_GUIDES: GrammarGuide[] = [
  {
    id: 'gram-shi-vs-hen',
    title: '是 vs. 很 — Nouns vs. Adjectives',
    hanziPattern: 'A 是 Noun  •  A 很 + Adj',
    hskLevel: 1,
    category: 'Core Basics',
    emoji: '⚖️',
    subtitle: 'Why English "I am happy" does NOT use 是 (shì) in Mandarin.',
    matchPatterns: ['是', '很', 'shì', 'hěn'],
    whenToUse: {
      summary:
        'Use 是 (shì) strictly to equate A with a NOUN ("I am a student"). When describing A with an ADJECTIVE ("tired, happy, busy"), drop 是 and use an adverb bridge like 很 (hěn) instead!',
      formulas: ['Subject + 是 + Noun', 'Subject + 很 / 不 + Adjective'],
      examples: [
        { hanzi: '我是大学生。', pinyin: 'Wǒ shì dàxuéshēng.', english: 'I am a university student.', highlightTag: '是 + Noun' },
        { hanzi: '今天我很开心！', pinyin: 'Jīntiān wǒ hěn kāixīn!', english: 'Today I am happy!', highlightTag: '很 + Adj' },
        { hanzi: '这杯咖啡不贵。', pinyin: 'Zhè bēi kāfēi bú guì.', english: 'This coffee is not expensive.', highlightTag: '不 + Adj' },
      ],
    },
    commonTrap: {
      title: 'Never put 是 before an adjective!',
      explanation:
        'Saying 我是忙 sounds unnatural in Mandarin because 忙 is an adjective, not a noun. Native speakers treat adjectives almost like built-in verbs bridged by 很.',
      wrong: { hanzi: '我是很好。/ 他是很高。', pinyin: 'Wǒ shì hěn hǎo.', english: 'I am good. (Unnatural!)' },
      right: { hanzi: '我很好。/ 他很高。', pinyin: 'Wǒ hěn hǎo. / Tā hěn gāo.', english: 'I am good. / He is tall.' },
    },
    teacherNote:
      'Bao secret: When unstressed in a simple sentence like 我很忙, 很 does NOT even translate strongly as "very"—it is mostly a soft grammatical glue word connecting subject and adjective!',
    podcastSummary: 'Master the #1 beginner rule distinguishing 是 for nouns and 很 for adjectives.',
    audioScript: makePodcast(
      'gram-shi-vs-hen',
      'Welcome to HanziPath Grammar Notes! Many English speakers translate "I am tired" directly with shì. In Mandarin, shì only connects nouns! To link an adjective, use hěn instead. Listen closely.',
      [
        { hanzi: '我是学生。', pinyin: 'Wǒ shì xuésheng.', english: 'I am a student' },
        { hanzi: '我今天很忙。', pinyin: 'Wǒ jīntiān hěn máng.', english: 'I am busy today' },
      ],
      'Watch out! Never say wǒ shì hěn máng. Drop shì cleanly whenever describing states or feelings.',
      'Remember this simple shortcut: noun takes shì, adjective takes hěn!'
    ),
  },
  {
    id: 'gram-bu-vs-mei',
    title: '不 vs. 没 — Present/Future vs. Past Negation',
    hanziPattern: '不 + Verb/Adj  •  没(有) + Past Action / 有',
    hskLevel: 1,
    category: 'Core Basics',
    emoji: '🚫',
    subtitle: 'Choosing between the two essential "not / did not" negatives.',
    matchPatterns: ['不', '没', '没有', 'bù', 'méi'],
    whenToUse: {
      summary:
        'Use 不 (bù) for present habits, future intentions, feelings, and 是. Use 没 / 没有 (méi / méiyǒu) to say something DID NOT happen yet in the past, or to negate possession 有 ("do not have").',
      formulas: ['Subject + 不 + Habit / Will / Adjective', 'Subject + 没(有) + Past Action', 'Subject + 没有 + Noun'],
      examples: [
        { hanzi: '我不喝冰咖啡。', pinyin: 'Wǒ bù hē bīng kāfēi.', english: "I don't drink iced coffee (general habit).", highlightTag: 'Habit' },
        { hanzi: '昨天我没去图书馆。', pinyin: 'Zuótiān wǒ méi qù túshūguǎn.', english: "I didn't go to the library yesterday.", highlightTag: 'Past Action' },
        { hanzi: '我没有零钱。', pinyin: 'Wǒ méiyǒu língqián.', english: "I don't have spare change.", highlightTag: 'Possession' },
      ],
    },
    commonTrap: {
      title: 'Never say 不有 or use 没 with 是/好!',
      explanation:
        'Possession verb 有 ALWAYS uses 没 (never 不有!), and stating facts with 是 or adjectives like 贵 always takes 不 (never 没是!). Also drop 了 when negating a past action with 没.',
      wrong: { hanzi: '我不有钱。/ 我没去了。', pinyin: 'Wǒ bù yǒu qián.', english: 'I have no money / I did not go (Wrong!)' },
      right: { hanzi: '我没有钱。/ 我没去。', pinyin: 'Wǒ méiyǒu qián. / Wǒ méi qù.', english: 'I have no money. / I did not go.' },
    },
    teacherNote:
      'Think of 不 as attitude or timeless truth ("won’t / isn’t"), and 没 as factual history ("hasn’t / didn’t happen"). Plus: when 没 appears, kick 了 out of the sentence!',
    podcastSummary: 'Learn the clean split between habitual/future 不 and past/possession 没.',
    audioScript: makePodcast(
      'gram-bu-vs-mei',
      'Let us untangle bù and méi! Use bù for general habits, adjectives, and refusal. Use méi when saying you did not do something yesterday or do not own something.',
      [
        { hanzi: '我不喜欢辣菜。', pinyin: 'Wǒ bù xǐhuan là cài.', english: "I don't like spicy dishes" },
        { hanzi: '早上我没吃早饭。', pinyin: 'Zǎoshang wǒ méi chī zǎofàn.', english: "I didn't eat breakfast this morning" },
      ],
      'Two golden rules: never say bù yǒu—always say méiyǒu—and never keep the particle le after méi!',
      'Keep practicing both forms until saying méi qù for past actions feels automatic!'
    ),
  },
  {
    id: 'gram-ma-ne-ba',
    title: '吗 / 呢 / 吧 — Question & Tone Particles',
    hanziPattern: 'Statement + 吗?  •  Topic + 呢?  •  Idea + 吧',
    hskLevel: 1,
    category: 'Particles & Aspect',
    emoji: '💬',
    subtitle: 'Turn any statement into a question, bounce back, or warm suggestion.',
    matchPatterns: ['吗', '呢', '吧', 'ma', 'ne', 'ba'],
    whenToUse: {
      summary:
        '吗 turns any yes/no statement into a question. 呢 bounces "how about...?" back cleanly ("你呢？") or asks where something is. 吧 softens suggestions ("Let’s...") or seeks confirmation.',
      formulas: ['Statement + 吗？ (Yes/No Question)', 'Noun + 呢？ (How about X? / Where is X?)', 'Proposal + 吧 (Let’s / right?)'],
      examples: [
        { hanzi: '你是北京人吗？', pinyin: 'Nǐ shì Běijīngrén ma?', english: 'Are you from Beijing?', highlightTag: '吗 Yes/No' },
        { hanzi: '我很好，你呢？', pinyin: 'Wǒ hěn hǎo, nǐ ne?', english: "I'm doing great, and you?", highlightTag: '呢 Bounce' },
        { hanzi: '我们走吧！', pinyin: 'Wǒmen zǒu ba!', english: "Let's go!", highlightTag: '吧 Soften' },
      ],
    },
    commonTrap: {
      title: 'Never combine question words (什么/谁/哪儿) with 吗!',
      explanation:
        'If a sentence already contains an open question word like 什么 (what), 谁 (who), or 多少钱 (how much), do NOT tack 吗 onto the end!',
      wrong: { hanzi: '你叫什么名字吗？', pinyin: 'Nǐ jiào shénme míngzi ma?', english: 'What is your name? (Extra 吗 error)' },
      right: { hanzi: '你叫什么名字？', pinyin: 'Nǐ jiào shénme míngzi?', english: 'What is your name?' },
    },
    teacherNote:
      'Chinese questions never scramble word order! Just keep normal statement order and append 吗, OR replace the unknown slot with 什么/哪儿.',
    podcastSummary: 'Master sentence-final mood particles 吗, 呢, and 吧 without word-order stress.',
    audioScript: makePodcast(
      'gram-ma-ne-ba',
      'Mandarin sentence-final particles add instant warmth and question clarity without changing word order! Use ma for yes or no questions, ne to ask how about you, and ba for friendly suggestions.',
      [
        { hanzi: '你想喝茶吗？', pinyin: 'Nǐ xiǎng hē chá ma?', english: 'Would you like to drink tea?' },
        { hanzi: '我们一起吃午饭吧！', pinyin: 'Wǒmen yìqǐ chī wǔfàn ba!', english: "Let's eat lunch together!" },
      ],
      'Big trap: whenever your question already uses what, who, or where—like shénme or nǎr—never add ma at the end!',
      'Using ba at the end of invitations makes your Mandarin sound immediately warm and friendly!'
    ),
  },
  {
    id: 'gram-de-possessive',
    title: '的 (de) — Possession & Describing Nouns',
    hanziPattern: 'Owner + 的 + Noun  •  Modifier + 的 + Noun',
    hskLevel: 1,
    category: 'Particles & Aspect',
    emoji: '🏷️',
    subtitle: "The apostrophe-'s and adjective-linker glued before every noun.",
    matchPatterns: ['的', 'possessive', 'de'],
    whenToUse: {
      summary:
        '的 links an owner ("my book") or a multi-character description ("a very good friend", "yesterday’s tea") directly onto the noun that follows.',
      formulas: ['Pronoun/Name + 的 + Noun', '2-syllable Adj / Phrase + 的 + Noun'],
      examples: [
        { hanzi: '我的汉语词典', pinyin: 'wǒ de Hànyǔ cídiǎn', english: 'my Chinese dictionary', highlightTag: 'Possessive' },
        { hanzi: '一家很好的咖啡馆', pinyin: 'yì jiā hěn hǎo de kāfēiguǎn', english: 'a very nice coffee shop', highlightTag: 'Description' },
      ],
    },
    commonTrap: {
      title: 'Keep nouns LAST, and drop 的 for close family!',
      explanation:
        'English can put long clauses after a noun ("the book I bought yesterday"), whereas Mandarin puts EVERY modifier BEFORE 的 + Noun. Also, natives drop 的 with close family (我妈妈 rather than 我的妈妈).',
      wrong: { hanzi: '书我买的昨天', pinyin: 'shū wǒ mǎi de zuótiān', english: 'the book I bought yesterday (Wrong order)' },
      right: { hanzi: '我昨天买的书', pinyin: 'wǒ zuótiān mǎi de shū', english: 'the book I bought yesterday' },
    },
    teacherNote:
      'Whenever translating long English descriptions like "the friend living in Chengdu", build it backwards:成都 + 住的 + 朋友!',
    podcastSummary: 'Put every owner and description cleanly before 的 + Noun.',
    audioScript: makePodcast(
      'gram-de-possessive',
      'Think of the particle de as a linking arrow pointing right toward the main noun! Everything describing that noun goes in front of de.',
      [
        { hanzi: '这是我姐姐的猫。', pinyin: 'Zhè shì wǒ jiějie de māo.', english: 'This is my older sister’s cat' },
        { hanzi: '我喜欢今天买的茶。', pinyin: 'Wǒ xǐhuan jīntiān mǎi de chá.', english: 'I like the tea bought today' },
      ],
      'Remember two neat habits: drop de for close family like wǒ māma, and always keep the main noun last!',
      'Master de now and longer Chinese sentences will unlock automatically!'
    ),
  },
  {
    id: 'gram-zai-location',
    title: '在 (zài) — Location & Ongoing Actions',
    hanziPattern: 'Subject + 在 + Place (+ Verb)',
    hskLevel: 1,
    category: 'Core Basics',
    emoji: '📍',
    subtitle: 'Why place words always come BEFORE the action verb in Chinese!',
    matchPatterns: ['在', 'location', 'zài'],
    whenToUse: {
      summary:
        '在 works both as a standalone verb ("to be located at") and as a preposition before actions ("at X place, doing Y"). Place NEVER goes after the action!',
      formulas: ['Subject + 在 + Place', 'Subject + 在 + Place + Verb (+ Object)'],
      examples: [
        { hanzi: '小王在图书馆看书。', pinyin: 'Xiǎo Wáng zài túshūguǎn kànshū.', english: 'Xiao Wang reads books at the library.', highlightTag: 'Place first' },
        { hanzi: '地铁站在银行旁边。', pinyin: 'Dìtiězhàn zài yínháng pángbiān.', english: 'The subway station is next to the bank.', highlightTag: 'Location' },
      ],
    },
    commonTrap: {
      title: 'Never put 在 + Place at the end of a regular action sentence!',
      explanation:
        'English says "I work in Beijing." Mandarin strictly follows TIME -> PLACE -> ACTION: 我在北京工作.',
      wrong: { hanzi: '我工作在北京。', pinyin: 'Wǒ gōngzuò zài Běijīng.', english: 'I work in Beijing (English order mistake)' },
      right: { hanzi: '我在北京工作。', pinyin: 'Wǒ zài Běijīng gōngzuò.', english: 'I work in Beijing.' },
    },
    teacherNote:
      'Set the stage BEFORE acting! Chinese paints the scene chronologically: First tell WHEN, then WHERE (在…), then WHAT happens.',
    podcastSummary: 'Learn Mandarin Time-Place-Action order with 在.',
    audioScript: makePodcast(
      'gram-zai-location',
      'Where does location go in Mandarin? Always before the verb! Think of Mandarin as setting the stage first with zài plus place, and then doing the action.',
      [
        { hanzi: '我在家喝咖啡。', pinyin: 'Wǒ zài jiā hē kāfēi.', english: 'I drink coffee at home' },
        { hanzi: '书店在学校对面。', pinyin: 'Shūdiàn zài xuéxiào duìmiàn.', english: 'The bookstore is across from the school' },
      ],
      'Never say wǒ hē kāfēi zài jiā! Put zài jiā right before the verb.',
      'Time, then place, then action—repeat that mantra on every Chinese sentence!'
    ),
  },
  {
    id: 'gram-you-vs-zai',
    title: '有 vs. 在 — "There is" vs. "Is at"',
    hanziPattern: 'Place + 有 + Item  •  Item + 在 + Place',
    hskLevel: 1,
    category: 'Core Basics',
    emoji: '🗺️',
    subtitle: 'Swapping 有 and 在 flips known vs. new information smoothly.',
    matchPatterns: ['有', '存在', 'yǒu'],
    whenToUse: {
      summary:
        'When introducing what exists in a place ("There is a café near my school"), put PLACE first with 有. When stating where a known item/person is located, put SUBJECT first with 在!',
      formulas: ['Place + 有 + Something (There is...)', 'Known Item/Person + 在 + Place (...is at...)'],
      examples: [
        { hanzi: '学校旁边有一家茶馆。', pinyin: 'Xuéxiào pángbiān yǒu yì jiā cháguǎn.', english: 'Next to the school there is a teahouse.', highlightTag: 'Place + 有' },
        { hanzi: '那家茶馆在学校旁边。', pinyin: 'Nà jiā cháguǎn zài xuéxiào pángbiān.', english: 'That teahouse is next to the school.', highlightTag: 'Item + 在' },
      ],
    },
    commonTrap: {
      title: 'Never start a sentence with 有 to mean "There is" alone!',
      explanation:
        'Don’t say 有三个人在房间 directly like English "There are...". Put the location up front: 房间里有三个人!',
      wrong: { hanzi: '有一杯水在桌子上。', pinyin: 'Yǒu yì bēi shuǐ zài zhuōzi shàng.', english: 'There is a cup on the table (Anglicism)' },
      right: { hanzi: '桌子上有一杯水。', pinyin: 'Zhuōzi shàng yǒu yì bēi shuǐ.', english: 'On the table there is a cup of water.' },
    },
    teacherNote:
      'Think of it like zooming a camera: zoom on the room first (桌子上) then reveal what’s there (有一杯水)!',
    podcastSummary: 'Place + 有 introduces objects; Item + 在 pinpoints locations.',
    audioScript: makePodcast(
      'gram-you-vs-zai',
      'To say "there is something in a place", Mandarin avoids starting with yǒu directly! Instead, start with the place, add yǒu, and then name the object.',
      [
        { hanzi: '包里有一把钥匙。', pinyin: 'Bāo lǐ yǒu yì bǎ yàoshi.', english: 'Inside the bag there is a key' },
        { hanzi: '钥匙在包里。', pinyin: 'Yàoshi zài bāo lǐ.', english: 'The key is inside the bag' },
      ],
      'If you already know the specific item you are looking for, start with the item and use zài plus location.',
      'Room first with yǒu, item first with zài—super clean!'
    ),
  },
  {
    id: 'gram-xiang-vs-yao',
    title: '想 vs. 要 — Polite Wishing vs. Direct Wanting',
    hanziPattern: '想 + Verb  •  要 + Noun/Verb',
    hskLevel: 1,
    category: 'Core Basics',
    emoji: '☕',
    subtitle: 'Ordering politely in cafés vs. stating concrete plans.',
    matchPatterns: ['想', '要', '想喝', 'xiǎng', 'yào'],
    whenToUse: {
      summary:
        '想 (xiǎng) expresses a soft wish or "would like to..." before a verb. 要 (yào) is stronger: ordering nouns directly ("I’ll take two dumplings"), stating "I am going to...", or giving rules with 不要 ("don’t").',
      formulas: ['我想 + Verb (I’d like to...)', '我要 + Noun / Verb (I want / will have...)', '不要 + Verb (Don’t!)'],
      examples: [
        { hanzi: '我想买一本中文书。', pinyin: 'Wǒ xiǎng mǎi yì běn Zhōngwén shū.', english: 'I would like to buy a Chinese book.', highlightTag: 'Polite wish' },
        { hanzi: '老板，我要一碗牛肉面！', pinyin: 'Lǎobǎn, wǒ yào yì wǎn niúròumiàn!', english: 'Boss, I’ll have one bowl of beef noodles!', highlightTag: 'Direct order' },
      ],
    },
    commonTrap: {
      title: 'Use 不想 for "not in the mood", 不想要 for objects!',
      explanation:
        'Wait: saying 我不要 + Noun can sound blunt ("Don’t give me that!"), whereas 我不想去 calmly means "I don’t feel like going."',
      wrong: { hanzi: '我想一杯水。(Missing verb!)', pinyin: 'Wǒ xiǎng yì bēi shuǐ.', english: 'I want a glass of water (想 needs 喝!)' },
      right: { hanzi: '我想喝一杯水。/ 我要一杯水。', pinyin: 'Wǒ xiǎng hē yì bēi shuǐ.', english: "I'd like to drink water. / I'll have water." },
    },
    teacherNote:
      '想 needs a verb after it for desires (我想喝茶); 要 can take nouns straight away at a restaurant counter (我要两串)!',
    podcastSummary: 'Distinguish 想 for gentle wishes from direct 要 at restaurants and plans.',
    audioScript: makePodcast(
      'gram-xiang-vs-yao',
      'When ordering or expressing desires, xiǎng means "would like to", while yào means "want" or "going to". Notice that xiǎng normally pairs with an action verb!',
      [
        { hanzi: '我想去北京旅游。', pinyin: 'Wǒ xiǎng qù Běijīng lǚyóu.', english: 'I would like to travel to Beijing' },
        { hanzi: '我要两杯冰红茶。', pinyin: 'Wǒ yào liǎng bēi bīng hóngchá.', english: 'I want two iced black teas' },
      ],
      'Never use xiǎng directly before a noun like wǒ xiǎng shuǐ. Add a verb such as hē, or swap in yào!',
      'Waiters love wǒ xiǎng diǎn or polite wǒ yào when ordering!'
    ),
  },
  {
    id: 'gram-measure-words',
    title: 'Measure Words (量词) — 个, 杯, 本, 张, 件',
    hanziPattern: 'Number / 这 / 那 + Measure Word + Noun',
    hskLevel: 2,
    category: 'Core Basics',
    emoji: '📏',
    subtitle: 'Chinese ALWAYS places a classifier bridge between numbers and nouns.',
    matchPatterns: ['个', '杯', '本', '张', 'measure', 'classifier'],
    whenToUse: {
      summary:
        'Whenever counting nouns or saying "this/that/which + noun", Mandarin inserts a measure word matching the noun’s shape or container: 个 (people/general), 杯 (cups/drinks), 本 (books), 张 (flat tickets/tables), 件 (shirts/matters).',
      formulas: ['Number + MW + Noun', '这 / 那 / 哪 / 几 + MW + Noun'],
      examples: [
        { hanzi: '两杯热绿茶', pinyin: 'liǎng bēi rè lǜchá', english: 'two cups of hot green tea', highlightTag: '杯 cups' },
        { hanzi: '三张高铁票', pinyin: 'sān zhāng gāotiěpiào', english: 'three high-speed train tickets', highlightTag: '张 flat' },
        { hanzi: '这件白衬衫', pinyin: 'zhè jiàn bái chènshān', english: 'this white shirt', highlightTag: '件 upperwear' },
      ],
    },
    commonTrap: {
      title: 'Remember 两 (liǎng) instead of 二 (èr) before measure words!',
      explanation:
        'Count 1-2-3 with 二, but whenever saying "two [measure word] of something", switch to 两 (两个人, 两本书—never 二个人)!',
      wrong: { hanzi: '我买二本书和二咖啡。', pinyin: 'Wǒ mǎi èr běn shū hé èr kāfēi.', english: 'I bought 2 books & 2 coffees (2 errors!)' },
      right: { hanzi: '我买两本书和两杯咖啡。', pinyin: 'Wǒ mǎi liǎng běn shū hé liǎng bēi kāfēi.', english: 'I bought two books and two cups of coffee.' },
    },
    teacherNote:
      'Stuck in fast conversation? 个 (gè) is a polite safety net everyone understands—then slowly swap in 本 for bound books, 张 for flat things, and 条 for long curvy things!',
    podcastSummary: 'Master essential Mandarin classifiers and why "2 of anything" uses 两.',
    audioScript: makePodcast(
      'gram-measure-words',
      'In Mandarin, numbers and words like this or that cannot touch nouns directly—they need a classifier bridge! Use běn for books, bēi for cups, zhāng for flat items, and gè as your everyday all-rounder.',
      [
        { hanzi: '请给我两杯冰美式。', pinyin: 'Qǐng gěi wǒ liǎng bēi bīng Měishì.', english: 'Please give me two iced Americanos' },
        { hanzi: '这本书非常有意思。', pinyin: 'Zhè běn shū fēicháng yǒuyìsi.', english: 'This book is very interesting' },
      ],
      'Big trap: whenever counting two of something with a measure word, say liǎng, never èr!',
      'Spot real shapes in your mind—flat sheets take zhāng, cups take bēi—and classifiers become fun!'
    ),
  },
  {
    id: 'gram-le-aspect',
    title: '了 (le) — Completed Action vs. New Situation',
    hanziPattern: 'Verb + 了 + Obj  •  Sentence + 了 (Change!)',
    hskLevel: 2,
    category: 'Particles & Aspect',
    emoji: '⏱️',
    subtitle: 'Why 了 is NOT simply a past tense marker—it marks completion OR change!',
    matchPatterns: ['了', 'completed', 'change of state'],
    whenToUse: {
      summary:
        '了 has two distinct positions: (1) Right after a verb + specific quantity/object = COMPLETED action (I drank two cups). (2) At the end of a sentence = NEW state or change (It’s raining now! He got taller!).',
      formulas: ['Verb + 了 + Quantified Object (Completed)', 'Situation + 了 (Change of state / "now")'],
      examples: [
        { hanzi: '今天早上我喝了两杯水。', pinyin: 'Jīntiān zǎoshang wǒ hē le liǎng bēi shuǐ.', english: 'This morning I drank two glasses of water.', highlightTag: 'Completed' },
        { hanzi: '外头下雨了，快拿伞！', pinyin: 'Wàitou xiàyǔ le, kuài ná sǎn!', english: "It started raining outside—grab an umbrella!", highlightTag: 'New situation' },
      ],
    },
    commonTrap: {
      title: 'Do NOT use 了 for past habits or alongside 没!',
      explanation:
        'Saying "Last year I went every day" describes a habit, NOT a bounded event—skip 了. And remember: if you negate with 没(有), 了 disappears!',
      wrong: { hanzi: '我去年每天去了健身房。/ 我没吃了。', pinyin: 'Wǒ qùnián měitiān qù le...', english: 'Past habit + 没 errors' },
      right: { hanzi: '我去年常去健身房。/ 我还没吃。', pinyin: 'Wǒ qùnián cháng qù jiànshēnfáng. / Wǒ hái méi chī.', english: 'I often went to the gym last year. / Not eaten yet.' },
    },
    teacherNote:
      'Notice 了 works in the FUTURE too! 明天我下了课就去吃饭 ("Tomorrow once I finish class, I’ll go eat")—because 下了 marks completion of class before eating!',
    podcastSummary: 'Unlock both meanings of 了: completed events right after verbs vs new changes at the end.',
    audioScript: makePodcast(
      'gram-le-aspect',
      'Let us demystify le! English learners often treat le as past tense, but it actually signals completion or change. Put le right after a verb when an action with a specific number is done, or at the sentence end when a new situation starts.',
      [
        { hanzi: '我买了一张高铁票。', pinyin: 'Wǒ mǎi le yì zhāng gāotiěpiào.', english: 'I bought a high-speed train ticket' },
        { hanzi: '天气冷了，多穿衣服。', pinyin: 'Tiānqì lěng le, duō chuān yīfu.', english: 'The weather turned cold now, dress warmly' },
      ],
      'Never use le for recurring past habits like always or every day, and drop le whenever using méiyǒu!',
      'Completion after the verb, change at the end—two tidy spots for le!'
    ),
  },
  {
    id: 'gram-bi-comparison',
    title: '比 (bǐ) — Making Clear Comparisons',
    hanziPattern: 'A + 比 + B + Adj (+ 一点 / 得多)',
    hskLevel: 2,
    category: 'Comparisons & Logic',
    emoji: '📊',
    subtitle: 'How to say "A is taller / cheaper / much tastier than B."',
    matchPatterns: ['比', '比较', 'bǐ', 'comparison'],
    whenToUse: {
      summary:
        'Place 比 directly between the two items compared, followed by the adjective! Add 一点 (a tiny bit) or 多了 / 得多 (way more) AFTER the adjective—never 很!',
      formulas: ['A + 比 + B + Adj', 'A + 比 + B + Adj + 多了 / 一点儿', 'A + 没有 + B + (那么) Adj (not as ... as)'],
      examples: [
        { hanzi: '今天比昨天暖和多了！', pinyin: 'Jīntiān bǐ zuótiān nuǎnhuo duō le!', english: 'Today is way warmer than yesterday!', highlightTag: 'Adj + 多了' },
        { hanzi: '坐地铁比打车便宜一点。', pinyin: 'Zuò dìtiě bǐ dǎchē piányi yìdiǎn.', english: 'Taking the subway is a bit cheaper than a taxi.', highlightTag: 'Adj + 一点' },
      ],
    },
    commonTrap: {
      title: 'NEVER use 很 (hěn) or 非常 inside a 比 sentence!',
      explanation:
        'A 比 B 很高 is incorrect! If you want to intensify a comparison, put 更 before the adjective or 多了/得多 after it.',
      wrong: { hanzi: '苹果比香蕉很贵。', pinyin: 'Píngguǒ bǐ xiāngjiāo hěn guì.', english: 'Apples are very expensive than bananas (Wrong!)' },
      right: { hanzi: '苹果比香蕉贵得多 / 贵一些。', pinyin: 'Píngguǒ bǐ xiāngjiāo guì de duō.', english: 'Apples are much pricier than bananas.' },
    },
    teacherNote:
      'Negating a comparison? Use 没有 instead of 不比 most of the time: 我没有她高 ("I am not as tall as her") sounds friendlier!',
    podcastSummary: 'Build accurate Mandarin comparisons and drop 很 completely after 比.',
    audioScript: makePodcast(
      'gram-bi-comparison',
      'To compare A and B, put bǐ between them followed directly by the adjective. Want to show how big the gap is? Put yìdiǎn or duō le right after the adjective.',
      [
        { hanzi: '成都菜比上海菜辣得多。', pinyin: 'Chéngdū cài bǐ Shànghǎi cài là de duō.', english: 'Chengdu dishes are much spicier than Shanghai dishes' },
        { hanzi: '这双鞋比那双舒服一点。', pinyin: 'Zhè shuāng xié bǐ nà shuāng shūfu yìdiǎn.', english: 'This pair of shoes is a bit more comfortable than that pair' },
      ],
      'Biggest trap: never put hěn or fēicháng in a bǐ comparison! Use duō le at the end instead.',
      'Practice comparing two cities or drinks aloud—it locks the pattern right in!'
    ),
  },
  {
    id: 'gram-degree-adverbs',
    title: '真 / 太…了 / 非常 — Expressing Degree',
    hanziPattern: '太 + Adj + 了！  •  真 + Adj!',
    hskLevel: 2,
    category: 'Core Basics',
    emoji: '🤩',
    subtitle: 'Adding genuine excitement, admiration, or "excessive" flavor.',
    matchPatterns: ['太', '真', '非常', 'tài'],
    whenToUse: {
      summary:
        '太…了 conveys strong emotion ("so awesome!" or "too spicy!"). 真 gives heartfelt praise ("truly fragrant!"). 非常 means "very / extremely" without the exclamation mood.',
      formulas: ['太 + Adj + 了！', '真 + Adj / Verb!', '非常 + Adj'],
      examples: [
        { hanzi: '太好了，我们出发吧！', pinyin: 'Tài hǎo le, wǒmen chūfā ba!', english: "Awesome! Let's head out!", highlightTag: '太…了' },
        { hanzi: '这碗面真香！', pinyin: 'Zhè wǎn miàn zhēn xiāng!', english: 'This bowl of noodles smells really delicious!', highlightTag: '真' },
      ],
    },
    commonTrap: {
      title: 'Remember negative 太 does NOT take 了 (大多/太贵)!',
      explanation:
        'Saying "Not too spicy" omits 了 cleanly: 不太辣 (NOT 不太辣了)! Save 了 for affirmative excitement or excess (太辣了).',
      wrong: { hanzi: '这件衣服不太贵了。', pinyin: 'Zhè jiàn yīfu bú tài guì le.', english: 'Unnatural 了 with 不太' },
      right: { hanzi: '这件衣服不太贵，刚好！', pinyin: 'Zhè jiàn yīfu bú tài guì, gānghǎo!', english: "This outfit isn't too expensive—just right!" },
    },
    teacherNote:
      'Use 太可爱了 when gushing over pets or gifts, and save 真不错 when complimenting food or a friend’s Mandarin!',
    podcastSummary: 'Use 太…了 and 真 naturally while dropping 了 after 不太.',
    audioScript: makePodcast(
      'gram-degree-adverbs',
      'Want your Mandarin reactions to come alive? Frame adjectives with tài plus le for excitement or excess, and zhēn for genuine praise.',
      [
        { hanzi: '今天天气太舒服了！', pinyin: 'Jīntiān tiānqì tài shūfu le!', english: 'Today’s weather feels amazing!' },
        { hanzi: '你的发音真标准！', pinyin: 'Nǐ de fāyīn zhēn biāozhǔn!', english: 'Your pronunciation is truly standard!' },
      ],
      'When saying not too much—like bú tài là or bú tài máng—leave off the ending le cleanly!',
      'Exclaiming tài bàng le is an instant mood booster in any Mandarin chat!'
    ),
  },
  {
    id: 'gram-imminent-yao-le',
    title: '要…了 / 快要…了 — "About to Happen"',
    hanziPattern: '(快)要 + Event + 了  •  就要 + Event + 了',
    hskLevel: 2,
    category: 'Particles & Aspect',
    emoji: '⏳',
    subtitle: 'Announcing something happening any minute now.',
    matchPatterns: ['要…了', '快要', '就要', 'kuàiyào'],
    whenToUse: {
      summary:
        'Frame a verb or time phrase with 快要…了 or 要…了 to say something is right around the corner. Use 就要…了 when giving an exact countdown or time ("In two weeks...").',
      formulas: ['(快)要 + Verb / Weather + 了', 'Time countdown + 就要 + Verb + 了'],
      examples: [
        { hanzi: '快要下雨了，快进屋吧！', pinyin: 'Kuàiyào xiàyǔ le, kuài jìnwū ba!', english: "It's about to rain—hurry inside!", highlightTag: 'Imminent' },
        { hanzi: '下个月就要放暑假了！', pinyin: 'Xià gè yuè jiùyào fàng shǔjià le!', english: 'Summer break starts next month!', highlightTag: 'Specific time' },
      ],
    },
    commonTrap: {
      title: 'Never combine a specific time countdown with 快要!',
      explanation:
        'If you mention an exact date or hour ("At 8 PM / tomorrow"), use 就要…了 (NOT 快要, which means vaguely "very soon").',
      wrong: { hanzi: '下周二快要考试了。', pinyin: 'Xià Zhōu’èr kuàiyào kǎoshì le.', english: 'Mixing exact day + 快要' },
      right: { hanzi: '下周二就要考试了。', pinyin: 'Xià Zhōu’èr jiùyào kǎoshì le.', english: 'Next Tuesday is the exam already.' },
    },
    teacherNote:
      'Think: 快要 = "almost / any moment now" (no clock needed); 就要 = "soon at [specific day/time]"!',
    podcastSummary: 'Talk about imminent events cleanly using 要…了, 快要…了, and 就要…了.',
    audioScript: makePodcast(
      'gram-imminent-yao-le',
      'To announce something that is about to happen, wrap the action with yào and le—or kuàiyào and le when it is any second now!',
      [
        { hanzi: '地铁马上要到站了。', pinyin: 'Dìtiě mǎshàng yào dàozhàn le.', english: 'The subway is about to arrive at the station' },
        { hanzi: '再过两天我就要回北京了。', pinyin: 'Zài guò liǎng tiān wǒ jiùyào huí Běijīng le.', english: 'In two more days I am returning to Beijing' },
      ],
      'When you include a specific day or time countdown, always choose jiùyào instead of kuàiyào!',
      'Listen for yào... le on train and flight announcements across China!'
    ),
  },
  {
    id: 'gram-zhengzai-ongoing',
    title: '正在 / 在…呢 — Actions in Progress',
    hanziPattern: 'Subject + 正在 / 在 + Verb (+ Object) (+ 呢)',
    hskLevel: 2,
    category: 'Particles & Aspect',
    emoji: '🎧',
    subtitle: 'The Mandarin equivalent of English "-ing" right now.',
    matchPatterns: ['正在', '在…呢', 'zhèngzài'],
    whenToUse: {
      summary:
        'Put 正在 or 在 before an action verb (optionally ending the sentence with soft 呢) to highlight an activity currently in progress ("I’m cooking right now").',
      formulas: ['Subject + 在 / 正在 + Action Verb (+ Object) + (呢)'],
      examples: [
        { hanzi: '林梅正在做晚饭呢。', pinyin: 'Lín Méi zhèngzài zuò wǎnfàn ne.', english: 'Lin Mei is right in the middle of cooking dinner.', highlightTag: '正在…呢' },
        { hanzi: '我在听中文播客。', pinyin: 'Wǒ zài tīng Zhōngwén bōkè.', english: "I'm listening to a Chinese podcast.", highlightTag: '在 + Verb' },
      ],
    },
    commonTrap: {
      title: 'Never pair 正在 with 是, 知道, 喜欢, or 去/来 states!',
      explanation:
        'English accepts "I’m liking this" casually, whereas Mandarin 正在 only pairs with active, ongoing actions (eat, talk, run, read)—never mental/stative verbs like 是 or 知道!',
      wrong: { hanzi: '我正在知道答案。/ 正在下车了。', pinyin: 'Wǒ zhèngzài zhīdào...', english: 'Stative verb with 正在' },
      right: { hanzi: '我正在找答案呢。', pinyin: 'Wǒ zhèngzài zhǎo dá’àn ne.', english: "I'm searching for the answer right now." },
    },
    teacherNote:
      'Add friendly 呢 at the end of a phone message like 我在坐地铁呢 to sound relaxed and conversational!',
    podcastSummary: 'Use 正在 and 呢 to narrate actions happening right now.',
    audioScript: makePodcast(
      'gram-zhengzai-ongoing',
      'Need to tell someone what you are doing right at this moment? Put zhèngzài or zài directly before your action verb, and add ne at the end for friendly warmth.',
      [
        { hanzi: '大家正在排队买奶茶呢。', pinyin: 'Dàjiā zhèngzài páiduì mǎi nǎichá ne.', english: 'Everyone is queuing up to buy milk tea right now' },
        { hanzi: '别吵，妹妹在写作业呢！', pinyin: 'Bié chǎo, mèimei zài xiě zuòyè ne!', english: 'Quiet, little sister is doing her homework!' },
      ],
      'Only pair zhèngzài with active verbs you can watch unfold—never with mental states like zhīdào or xǐhuan!',
      'Remember never to tack le onto a 正在 progressive sentence!'
    ),
  },
  {
    id: 'gram-yinwei-suoyi',
    title: '因为…所以… — Cause & Effect',
    hanziPattern: '因为 + Reason, 所以 + Result',
    hskLevel: 2,
    category: 'Comparisons & Logic',
    emoji: '🔗',
    subtitle: 'Why Chinese loves pairing BOTH "because" and "so" in one sentence!',
    matchPatterns: ['因为', '所以', 'yīnwèi', 'suǒyǐ'],
    whenToUse: {
      summary:
        'Unlike English where using "because" and "so" together is redundant, Mandarin LOVES pairing 因为 (because) and 所以 (therefore/so) together cleanly—or omitting 因为 and using 所以 alone in the second clause.',
      formulas: ['因为 [Cause], 所以 [Effect]', '[Cause], 所以 [Effect]'],
      examples: [
        { hanzi: '因为今天下雨，所以我坐地铁回家。', pinyin: 'Yīnwèi jīntiān xiàyǔ, suǒyǐ wǒ zuò dìtiě huí jiā.', english: 'Because it rained today, I took the subway home.', highlightTag: 'Full pair' },
        { hanzi: '因为那家店很火，所以要排队。', pinyin: 'Yīnwèi nà jiā diàn hěn huǒ, suǒyǐ yào páiduì.', english: 'Because that shop is popular, there is a line.', highlightTag: 'Reason -> Result' },
      ],
    },
    commonTrap: {
      title: 'Put 因为 BEFORE the cause, never after the effect like English!',
      explanation:
        'In casual English you say "I stayed home because I was tired." Mandarin strongly prefers stating the reason FIRST: 因为我太累了，所以在家休息.',
      wrong: { hanzi: '我在家休息，因为我太累所以。', pinyin: 'Wǒ zài jiā xiūxi, yīnwèi...', english: 'Scrambled order' },
      right: { hanzi: '因为我太累了，所以在家休息。', pinyin: 'Yīnwèi wǒ tài lèi le, suǒyǐ zài jiā xiūxi.', english: 'Because I was too tired, I rested at home.' },
    },
    teacherNote:
      'Bao tip: Whenever two clauses share the same subject ("Because I..., I..."), put the subject either BEFORE 因为 OR AFTER 因为 cleanly.',
    podcastSummary: 'Connect causes and results naturally with 因为…所以….',
    audioScript: makePodcast(
      'gram-yinwei-suoyi',
      'In English, teachers forbid saying "Because I was tired, so I slept." In Chinese, pairing yīnwèi and suǒyǐ together is completely natural and super clear!',
      [
        { hanzi: '因为我天天练习，所以中文进步很快。', pinyin: 'Yīnwèi wǒ tiāntiān liànxí, suǒyǐ Zhōngwén jìnbù hěn kuài.', english: 'Because I practice daily, my Chinese progresses fast' },
        { hanzi: '明天考试，所以今晚不能熬夜。', pinyin: 'Míngtiān kǎoshì, suǒyǐ jīnwǎn bù néng áoyè.', english: 'Exam is tomorrow, so I cannot stay up tonight' },
      ],
      'Always state the cause first before the result whenever using the full yīnwèi... suǒyǐ pair!',
      'Pairing yīnwèi and suǒyǐ instantly makes your storytelling logical!'
    ),
  },
  {
    id: 'gram-suiran-danshi',
    title: '虽然…但是… — "Although..., Yet..."',
    hanziPattern: '虽然 + Fact, 但是 / 可是 + Twist',
    hskLevel: 2,
    category: 'Comparisons & Logic',
    emoji: '🔀',
    subtitle: 'Just like 因为…所以…, Chinese pairs "although" AND "but" together!',
    matchPatterns: ['虽然', '但是', '可是', 'suīrán', 'dànshì'],
    whenToUse: {
      summary:
        'Acknowledge one fact with 虽然 ("even though / although"), then smoothly pivot with 但是 or 可是 ("still / yet / but") in the second clause.',
      formulas: ['虽然 [Fact], 但是 / 可是 [Contrast]', '[Subject] 虽然 [Fact], 但是 [Contrast]'],
      examples: [
        { hanzi: '虽然汉字有点难，但是非常有趣！', pinyin: 'Suīrán Hànzì yǒudiǎn nán, dànshì fēicháng yǒuqù!', english: 'Although Chinese characters are a bit hard, they are super interesting!', highlightTag: 'Contrast' },
        { hanzi: '这家馆子虽然小，可是饺子超香。', pinyin: 'Zhè jiā guǎnzi suīrán xiǎo, kěshì jiǎozi chāo xiāng.', english: 'Although this restaurant is small, its dumplings are ultra tasty.', highlightTag: 'Subject first' },
      ],
    },
    commonTrap: {
      title: 'Do NOT omit 但是 when starting with 虽然!',
      explanation:
        'English stops after a comma ("Although it’s cold, we walked"). Leaving out 但是/可是/不过 in Mandarin leaves the sentence feeling unfinished!',
      wrong: { hanzi: '虽然很贵，我买了。', pinyin: 'Suīrán hěn guì, wǒ mǎi le.', english: 'Missing 但是 pivot word' },
      right: { hanzi: '虽然很贵，但我还是买了。', pinyin: 'Suīrán hěn guì, dàn wǒ háishi mǎi le.', english: 'Although it was expensive, I bought it anyway.' },
    },
    teacherNote:
      'Adding 还是 ("still/anyway") inside the 但是 clause adds huge emotional punch: 但我还是去了!',
    podcastSummary: 'Pivot smoothly between contrasting ideas with 虽然…但是….',
    audioScript: makePodcast(
      'gram-suiran-danshi',
      'Whenever acknowledging a difficulty before sharing good news, Mandarin speakers pair suīrán with dànshì or kěshì in one breath!',
      [
        { hanzi: '虽然今天下雨，可是公园人还挺多。', pinyin: 'Suīrán jīntiān xiàyǔ, kěshì gōngyuán rén hái tǐng duō.', english: 'Although it rained today, quite a few people were still in the park' },
        { hanzi: '中文虽然声调多，但是语法很简单！', pinyin: 'Zhōngwén suīrán shēngdiào duō, dànshì yǔfǎ hěn jiǎndān!', english: 'Although Chinese has four tones, its grammar is quite simple!' },
      ],
      'Never leave out dànshì, kěshì, or bùguò in the second half after starting with suīrán!',
      'Throw in háishi right after dànshì to sound extra expressive!'
    ),
  },
  {
    id: 'gram-three-de',
    title: '的 / 地 / 得 — The Three *de* Particles',
    hanziPattern: 'Adj+的+Noun  •  Adv+地+Verb  •  Verb+得+Adj',
    hskLevel: 3,
    category: 'Particles & Aspect',
    emoji: '🧩',
    subtitle: 'Finally keep all three identical-sounding "de" characters crystal clear!',
    matchPatterns: ['得', '地', '的 / 得 / 地', '的/得/地'],
    whenToUse: {
      summary:
        'All three pronounce "de", yet play totally distinct grammatical roles: (1) 白勺的 describes NOUNS. (2) 土也地 describes HOW an ACTION is done (before Verb). (3) 双人得 evaluates HOW WELL an action was performed (after Verb)!',
      formulas: [
        'Noun Modifier: Adj + 的 + Noun',
        'Adverbial Manner: Adj/Adv + 地 + Verb',
        'Degree/Result: Verb + 得 + Adj/Complement',
      ],
      examples: [
        { hanzi: '安静的图书馆', pinyin: 'ānjìng de túshūguǎn', english: 'a quiet library (describes Noun)', highlightTag: '的 + Noun' },
        { hanzi: '他开心地笑了起来。', pinyin: 'Tā kāixīn de xiào le qǐlái.', english: 'He happily began to laugh (modifies Verb).', highlightTag: '地 + Verb' },
        { hanzi: '你说中文说得很流利！', pinyin: 'Nǐ shuō Zhōngwén shuō de hěn liúlì!', english: 'You speak Chinese very fluently (evaluates result)!', highlightTag: 'Verb + 得' },
      ],
    },
    commonTrap: {
      title: 'With 得 + Object, repeat the Verb OR drop the first Verb!',
      explanation:
        'If a verb already has an object like 说中文, you CANNOT insert 得 right after 中文! Say 说中文说得很好 or 中文说得很好.',
      wrong: { hanzi: '他跑步行很快。/ 她说中文的很好。', pinyin: 'Tā pǎobù xíng hěn kuài.', english: 'Misplaced object or wrong 的' },
      right: { hanzi: '他跑步跑得很快！', pinyin: 'Tā pǎobù pǎo de hěn kuài!', english: 'He runs very fast!' },
    },
    teacherNote:
      'Quick mental check: Look at the word RIGHT AFTER *de* — Noun? 的! Action verb? 地! Adjective grading the verb? 得!',
    podcastSummary: 'Master 的, 地, and 得 effortlessly in under two minutes.',
    audioScript: makePodcast(
      'gram-three-de',
      'They all sound identical—de! Yet writing and reading become effortless once you remember what follows each one: White spoon de goes before nouns, earth-also de goes before actions, and double-person de follows verbs to evaluate how well something went.',
      [
        { hanzi: '她认真地写着汉字。', pinyin: 'Tā rènzhēn de xiězhe Hànzì.', english: 'She carefully writes Chinese characters' },
        { hanzi: '她写汉字写得真漂亮！', pinyin: 'Tā xiě Hànzì xiě de zhēn piàoliang!', english: 'She writes Chinese characters so beautifully!' },
      ],
      'When your verb takes a noun object like speaking Chinese, repeat the verb before de: shuō Zhōngwén shuō de hěn hǎo!',
      'Check the word right after de every time and you will never mix up these three twins!'
    ),
  },
  {
    id: 'gram-ba-structure',
    title: '把 (bǎ) — Putting Focus on What Happens to X',
    hanziPattern: 'Subject + 把 + Specific Object + Verb + Result',
    hskLevel: 3,
    category: 'Sentence Patterns',
    emoji: '🎯',
    subtitle: 'How Chinese expresses "take X and put/clean/finish it somewhere."',
    matchPatterns: ['把', 'bǎ'],
    whenToUse: {
      summary:
        'Use 把 when actively moving, changing, giving, or finishing a SPECIFIC, known object! Instead of Subject -> Verb -> Object, bring the Object up front with 把 so the Verb + Result lands neatly at the end.',
      formulas: [
        'Subject + 把 + Object + Verb + 在 / 到 / 给 / 完 / 干净',
        '请把 + Object + Verb + 一下',
      ],
      examples: [
        { hanzi: '请把门关上吧。', pinyin: 'Qǐng bǎ mén guānshàng ba.', english: 'Please close the door.', highlightTag: 'State change' },
        { hanzi: '我把手机放在桌子上了。', pinyin: 'Wǒ bǎ shǒujī fàng zài zhuōzi shàng le.', english: 'I put the phone on the table.', highlightTag: 'Location change' },
      ],
    },
    commonTrap: {
      title: 'Never leave a bare one-syllable Verb after 把!',
      explanation:
        'You CANNOT stop after 把书看! A 把 sentence MUST tell what RESULT happened to the object (看完了, 放在桌子上, 借给小李)! Also put negatives 不/没 BEFORE 把.',
      wrong: { hanzi: '我把咖啡喝。/ 我把没作业写完。', pinyin: 'Wǒ bǎ kāfēi hē.', english: 'Bare verb & misplaced negative' },
      right: { hanzi: '我把咖啡喝完了。/ 我没把作业写完。', pinyin: 'Wǒ bǎ kāfēi hēwán le.', english: 'I finished the coffee. / I didn’t finish the homework.' },
    },
    teacherNote:
      'Whenever English forces a noun + prepositional phrase together ("put the key IN THE BAG", "translate this INTO ENGLISH"), Chinese natively reaches for 把!',
    podcastSummary: 'Put specific objects before result complements cleanly using 把.',
    audioScript: makePodcast(
      'gram-ba-structure',
      'Why does Chinese say bǎ plus object before the verb? Whenever you want to show a specific item changing state, moving somewhere, or getting finished, bǎ handles the object right up front!',
      [
        { hanzi: '麻烦你把窗户打开一下。', pinyin: 'Máfan nǐ bǎ chuānghu dǎkāi yíxià.', english: 'Could you please open the window?' },
        { hanzi: '我已经把菜洗干净了。', pinyin: 'Wǒ yǐjīng bǎ cài xǐ gānjìng le.', english: 'I already washed the vegetables clean' },
      ],
      'Critical rule: a bǎ verb can never end bare! Always attach a result like wán, kāi, gānjìng, or zài somewhere!',
      'Think of bǎ as gripping an object first before showing what happened to it!'
    ),
  },
  {
    id: 'gram-bei-passive',
    title: '被 (bèi) — Passive Voice ("Was Done By...")',
    hanziPattern: 'Victim/Object + 被 (+ Doer) + Verb + Result',
    hskLevel: 3,
    category: 'Sentence Patterns',
    emoji: '😮',
    subtitle: 'Expressing unexpected or unfortunate things that happened to something.',
    matchPatterns: ['被', 'bèi', 'passive'],
    whenToUse: {
      summary:
        '被 puts the affected object FIRST ("My bike was borrowed! The cake got eaten!"). You can include the doer right after 被—or omit the doer if unknown (被拿走了).',
      formulas: ['Object + 被 + Doer + Verb + Result', 'Object + 被 + Verb + Result (unknown doer)'],
      examples: [
        { hanzi: '我的最后一块饺子被小博吃掉了！', pinyin: 'Wǒ de zuìhòu yí kuài jiǎozi bèi Xiǎo Bó chīdiào le!', english: 'My last dumpling got eaten by Xiao Bo!', highlightTag: 'Named doer' },
        { hanzi: '那扇门被人锁上了。', pinyin: 'Nà shàn mén bèi rén suǒshàng le.', english: 'That door was locked by someone.', highlightTag: '被人 + Verb' },
      ],
    },
    commonTrap: {
      title: 'Just like 把, NEVER use a bare verb after 被, and keep 没 BEFORE 被!',
      explanation:
        'In everyday Mandarin, 被 also carries a mild "uh-oh / surprised" tone (though modern Chinese also uses 被表扬 "got praised").',
      wrong: { hanzi: '杯子被摔。(Incomplete!)', pinyin: 'Bēizi bèi shuāi.', english: 'Missing result after 被!' },
      right: { hanzi: '杯子被摔碎了。', pinyin: 'Bēizi bèi shuāisuì le.', english: 'The cup was dropped and shattered.' },
    },
    teacherNote:
      'Chinese avoids passive voice when regular active sentences work ("My mom made this" -> 我妈妈做的, NOT 这个被我妈妈做). Use 被 when highlighting something affected or surprising!',
    podcastSummary: 'Learn natural Mandarin passive sentences with 被 and when to omit it.',
    audioScript: makePodcast(
      'gram-bei-passive',
      'Chinese uses bèi much less than English uses "was done", mainly for surprising or unfortunate events—plus modern praise. Just like bǎ, bèi always requires a complete result after the verb!',
      [
        { hanzi: '我的伞被风吹坏了。', pinyin: 'Wǒ de sǎn bèi fēng chuīhuài le.', english: 'My umbrella was blown broken by the wind' },
        { hanzi: '图书馆的窗户被人打开了。', pinyin: 'Túshūguǎn de chuānghu bèi rén dǎkāi le.', english: 'The library window was opened by someone' },
      ],
      'If you do not know who did it, never drop bèi alone—add rén right after bèi: bèi rén!',
      'Compare bǎ and bèi side by side—both demand a completed result at the end!'
    ),
  },
  {
    id: 'gram-zhe-vs-guo',
    title: '着 vs. 过 — Lingering State vs. Life Experience',
    hanziPattern: 'Verb + 着 (ongoing state)  •  Verb + 过 (ever done)',
    hskLevel: 3,
    category: 'Particles & Aspect',
    emoji: '🖼️',
    subtitle: 'Distinguishing "wearing/holding a state" (着) from "been there before" (过).',
    matchPatterns: ['着', '过', 'zhe', 'guò'],
    whenToUse: {
      summary:
        '着 (zhe) locks a continuous posture or backdrop ("wearing a smile", "door stays open", "walking while singing"). 过 (guò) asks/tells if you HAVE EVER experienced something at least once in your life ("Have you eaten hotpot before?").',
      formulas: ['Verb + 着 (Static state / Verb1+着+Verb2)', 'Verb + 过 / 没 + Verb + 过 (Ever experienced)'],
      examples: [
        { hanzi: '她笑着递给我一杯咖啡。', pinyin: 'Tā xiàozhe dì gěi wǒ yì bēi kāfēi.', english: 'Smiling, she handed me a coffee.', highlightTag: '着 posture' },
        { hanzi: '我以前去过一次成都。', pinyin: 'Wǒ yǐqián qù guò yí cì Chéngdū.', english: 'I have been to Chengdu once before.', highlightTag: '过 experience' },
      ],
    },
    commonTrap: {
      title: 'Negate 过 with 没…过 (NEVER 不…过), and check 了 vs 过!',
      explanation:
        'Did you go yesterday? 去过 implies you went AND returned, contrasting with 去了 (went there / might still be there). To say "never", use 从来没 + Verb + 过!',
      wrong: { hanzi: '我不去过北京。', pinyin: 'Wǒ bú qù guò Běijīng.', english: 'I never went to Beijing (Wrong 不)' },
      right: { hanzi: '我从来没去过北京。', pinyin: 'Wǒ cónglái méi qù guò Běijīng.', english: 'I have never been to Beijing.' },
    },
    teacherNote:
      'Look out for Verb1 + 着 + Verb2: 看着手机走路 ("walking while looking at a phone"), 躺着听音乐 ("lying down listening to music")!',
    podcastSummary: 'Contrast static scenes with 着 against memorable past experiences using 过.',
    audioScript: makePodcast(
      'gram-zhe-vs-guo',
      'Two super useful aspect particles sit right after verbs: zhe freezes a lingering state or posture in place, while guò celebrates life experiences you have had at least once!',
      [
        { hanzi: '墙上挂着一幅老地图。', pinyin: 'Qiáng shàng guàzhe yì fú lǎo dìtú.', english: 'On the wall hangs an old map' },
        { hanzi: '你尝过正宗成都串串吗？', pinyin: 'Nǐ cháng guò zhèngzōng Chéngdū chuànchuàn ma?', english: 'Have you ever tasted authentic Chengdu skewers?' },
      ],
      'To say "never have", combine cónglái méi with guò cleanly—never use bù with guò!',
      'Try using zhe whenever describing clothes someone is wearing or signs on a door!'
    ),
  },
  {
    id: 'gram-cai-vs-jiu',
    title: '才 vs. 就 — Later/Harder Than Expected vs. Earlier/Easier',
    hanziPattern: 'Time + 才 + Verb (slow/late!)  •  Time + 就 + Verb (early/easy!)',
    hskLevel: 3,
    category: 'Comparisons & Logic',
    emoji: '⚡',
    subtitle: 'Why ONE tiny adverb swaps "Only arrived at 10?!" vs. "Already arrived at 7!"',
    matchPatterns: ['才', '就', 'cái', 'jiù'],
    whenToUse: {
      summary:
        '才 signals the speaker felt something happened LATE, took TOO LONG, or was MORE DIFFICULT than expected (and NEVER takes 了 at the end!). 就 signals something happened EARLY, FAST, or EASILY.',
      formulas: ['Subject + Late Time / Condition + 才 + Verb (NO 了!)', 'Subject + Early Time / Low effort + 就 + Verb (+ 了)'],
      examples: [
        { hanzi: '我八点就到地铁站了！', pinyin: 'Wǒ bā diǎn jiù dào dìtiězhàn le!', english: 'I already arrived at the subway at 8 AM (so early)!', highlightTag: '就 early' },
        { hanzi: '他十点半才慢悠悠地出现。', pinyin: 'Tā shí diǎn bàn cái mànyōuyōu de chūxiàn.', english: "He didn't show up until 10:30 (so late!).", highlightTag: '才 late' },
      ],
    },
    commonTrap: {
      title: 'NEVER put sentence-final 了 with 才!',
      explanation:
        '才 expresses reluctance or lateness, so Mandarin grammar strictly blocks ending a 才 timing sentence with 了 (say 他昨晚十点才睡, NOT 才睡了)!',
      wrong: { hanzi: '她刚学一个月才会说中文了。', pinyin: '...cái huì shuō Zhōngwén le.', english: 'Wrong 了 after 才' },
      right: { hanzi: '她学了一个月就会说这么多中文了！', pinyin: 'Tā xué le yí gè yuè jiù huì shuō zhème duō Zhōngwén le!', english: 'She already speaks so much Chinese after only one month!' },
    },
    teacherNote:
      'Think of 就 as a lightning bolt ⚡ (fast/early!) and 才 as tapping your wristwatch impatiently ("only THEN?!")!',
    podcastSummary: 'Feel the emotional nuance separating impatient 才 from speedy 就.',
    audioScript: makePodcast(
      'gram-cai-vs-jiu',
      'Both cái and jiù relate to timing, yet convey opposite speaker attitudes! Jiù sounds pleasantly surprised—early, easy, fast. Cái sounds impatient—late, slow, or harder than expected.',
      [
        { hanzi: '我看了十分钟就看懂了。', pinyin: 'Wǒ kàn le shí fēnzhōng jiù kàndǒng le.', english: 'I understood it after reading for just ten minutes' },
        { hanzi: '昨天堵车，我们九点才回家。', pinyin: 'Zuótiān dǔchē, wǒmen jiǔ diǎn cái huí jiā.', english: 'Traffic jammed yesterday, so we didn’t get home until nine' },
      ],
      'Important rule: jiù happily pairs with le at the end, whereas cái forbids a trailing le!',
      'Notice native friends sprinkle jiù and cái everywhere to show attitude—steal this trick right away!'
    ),
  },
  {
    id: 'gram-yue-yue',
    title: '越…越… — "More and More..."',
    hanziPattern: '越来越 + Adj  •  越 A 越 B',
    hskLevel: 3,
    category: 'Sentence Patterns',
    emoji: '📈',
    subtitle: 'Describing rising trends and cause-and-effect momentum.',
    matchPatterns: ['越', '越来越', 'yuè'],
    whenToUse: {
      summary:
        'Use 越来越 + Adj/Verb ("increasingly..."): 天气越来越热了. Or connect two variables with 越 + Action A + 越 + Result B ("The more A, the more B"): 中文越聊越流利!',
      formulas: ['Subject + 越来越 + Adj / Mental Verb', 'Subject + 越 + Verb1 + 越 + Adj/Verb2'],
      examples: [
        { hanzi: '你的发音越来越自然了！', pinyin: 'Nǐ de fāyīn yuèláiyuè zìrán le!', english: 'Your pronunciation is getting more and more natural!', highlightTag: '越来越' },
        { hanzi: '饺子越吃越香，停不下来！', pinyin: 'Jiǎozi yuè chī yuè xiāng, tíng bu xiàlái!', english: 'The more dumplings I eat, the tastier they get—can’t stop!', highlightTag: '越 A 越 B' },
      ],
    },
    commonTrap: {
      title: 'NEVER insert 很 inside 越来越!',
      explanation:
        '越来越 ALREADY carries "more and more" degree meaning, so 越来越很好 is wrong! Say 越来越好 cleanly.',
      wrong: { hanzi: '上海的地铁越来越很方便。', pinyin: '...yuèláiyuè hěn fāngbiàn.', english: 'Redundant 很 inside 越来越' },
      right: { hanzi: '上海的地铁越来越方便了。', pinyin: 'Shànghǎi de dìtiě yuèláiyuè fāngbiàn le.', english: 'Shanghai’s subway is getting increasingly convenient.' },
    },
    teacherNote:
      'Want to change two different subjects? Put each subject BEFORE its own 越: 你越着急，事情越难办 ("The more YOU rush, the harder IT gets")!',
    podcastSummary: 'Express smooth growth and cause-and-effect trends with 越…越….',
    audioScript: makePodcast(
      'gram-yue-yue',
      'Want to say something is getting "more and more" or "the more you practice, the better it gets"? Use yuèláiyuè or the two-part yuè... yuè... frame!',
      [
        { hanzi: '这部小说我越看越着迷。', pinyin: 'Zhè bù xiǎoshuō wǒ yuè kàn yuè zháomí.', english: 'The further I read this novel, the more hooked I get' },
        { hanzi: '汉字写多了就越来越简单。', pinyin: 'Hànzì xiě duō le jiù yuèláiyuè jiǎndān.', english: 'Once you write characters more, they get easier and easier' },
      ],
      'Never slip hěn or fēicháng after yuèláiyuè—it already holds all the intensity you need!',
      'Next time someone compliments your Chinese, reply: wǒmen yuè liáo yuè hǎo!'
    ),
  },
  {
    id: 'gram-ruguo-zhiyao',
    title: '如果…就… & 只要…就… — Conditionals',
    hanziPattern: '如果 A, 就 B  •  只要 A, 就 B',
    hskLevel: 3,
    category: 'Comparisons & Logic',
    emoji: '🔑',
    subtitle: 'Distinguishing hypothetical "If..." from hopeful "As long as..."',
    matchPatterns: ['如果', '只要', 'rúguǒ', 'zhǐyào'],
    whenToUse: {
      summary:
        '如果…就… states a clean "If A happens, then B." Upgrade to 只要…就… ("As long as A, then B") to stress that A alone is enough to guarantee B!',
      formulas: ['如果 [Condition], Subject 就 [Result]', '只要 [Simple requirement], 就 [Guaranteed result]'],
      examples: [
        { hanzi: '如果你有空，明天我们一起喝茶！', pinyin: 'Rúguǒ nǐ yǒukòng, míngtiān wǒmen yìqǐ hēchá!', english: "If you're free, let's drink tea together tomorrow!", highlightTag: '如果…就' },
        { hanzi: '只要坚持每天听十五分钟，听力就会提高！', pinyin: 'Zhǐyào jiānchí měitiān tīng shíwǔ fēnzhōng, tīnglì jiù huì tígāo!', english: 'As long as you listen 15 minutes daily, listening will improve!', highlightTag: '只要…就' },
      ],
    },
    commonTrap: {
      title: 'Place Subject BEFORE 就 (NOT after 就)!',
      explanation:
        'English puts "then" before the subject ("then I’ll go"). Mandarin strictly places 就 AFTER the second subject: 就我去 is wrong -> 我就去!',
      wrong: { hanzi: '如果下雨，就我不去。', pinyin: 'Rúguǒ xiàyǔ, jiù wǒ bú qù.', english: 'Subject placed after 就' },
      right: { hanzi: '如果下雨，我就不去了。', pinyin: 'Rúguǒ xiàyǔ, wǒ jiù bú qù le.', english: 'If it rains, I won’t go then.' },
    },
    teacherNote:
      'Contrast 只要…就 ("as long as [easy]") vs. 只有…才 ("ONLY IF [strict single condition]") at HSK 4+!',
    podcastSummary: 'Place 就 right after the subject in 如果 and 只要 conditional sentences.',
    audioScript: makePodcast(
      'gram-ruguo-zhiyao',
      'To build clear "if" conditions in Mandarin, start with rúguǒ, or upgrade to zhǐyào when saying "as long as this one condition holds". Then link the outcome using jiù!',
      [
        { hanzi: '如果周末不下雨，我们就去爬山。', pinyin: 'Rúguǒ zhōumò bú xiàyǔ, wǒmen jiù qù páshān.', english: "If it doesn't rain this weekend, we'll go hiking" },
        { hanzi: '只要敢开口说，中文就不难！', pinyin: 'Zhǐyào gǎn kāikǒu shuō, Zhōngwén jiù bù nán!', english: 'As long as you dare speak aloud, Chinese isn’t hard!' },
      ],
      'Golden placement rule: jiù ALWAYS stands directly after the subject in the second clause, never before it!',
      'Swap rúguǒ for zhǐyào whenever giving encouraging advice!'
    ),
  },
  {
    id: 'gram-bujin-erqie',
    title: '不仅…而且… — "Not Only..., But Also..."',
    hanziPattern: '不仅 A, 而且 (还/也) B',
    hskLevel: 4,
    category: 'Comparisons & Logic',
    emoji: '➕',
    subtitle: 'Adding layered reasons or compliments smoothly like a native.',
    matchPatterns: ['不仅', '不但', '而且', 'bùjǐn', 'érqiě'],
    whenToUse: {
      summary:
        'Use 不仅 (or 不但) in the first clause, then amplify with a stronger/richer point after 而且 ("and moreover / not only... also").',
      formulas: [
        'Same Subject: Subject + 不仅 A, 而且 B',
        'Two Subjects: 不仅 Subject1 A, 而且 Subject2 也 B',
      ],
      examples: [
        { hanzi: '这款词典不仅完全免费，而且离线也能查！', pinyin: 'Zhè kuǎn cídiǎn bùjǐn wánquán miǎnfèi, érqiě líxiàn yě néng chá!', english: 'Not only is this dictionary completely free, it also works offline!', highlightTag: 'Same subject' },
        { hanzi: '不仅我喜欢成都，我的家人也舍不得走！', pinyin: 'Bùjǐn wǒ xǐhuan Chéngdū, wǒ de jiārén yě shěbude zǒu!', english: "Not only do I love Chengdu, my family couldn't bear to leave either!", highlightTag: '2 subjects' },
      ],
    },
    commonTrap: {
      title: 'Move 不仅 AFTER the shared subject when there is only one subject!',
      explanation:
        'Same subject? Put Subject BEFORE 不仅: 他不仅会做饭，而且做得很香 (don’t say 不仅他会做饭，而且做得很香)!',
      wrong: { hanzi: '不仅她会说汉语，而且还会写毛笔字。', pinyin: 'Bùjǐn tā huì shuō..., érqiě hái...', english: 'Same subject trapped after 不仅' },
      right: { hanzi: '她不仅会说汉语，而且还会写毛笔字！', pinyin: 'Tā bùjǐn huì shuō Hànyǔ, érqiě hái huì xiě máobǐzì!', english: 'Not only does she speak Chinese, she writes calligraphy too!' },
    },
    teacherNote:
      'Same-subject rule holds across Chinese: ONE subject -> comes BEFORE the pair word (她虽然…, 她不仅…); TWO different subjects -> each stands AFTER its connector!',
    podcastSummary: 'Nail HSK 4 clause symmetry with 不仅…而且… and the shared-subject rule.',
    audioScript: makePodcast(
      'gram-bujin-erqie',
      'To stack impressive points in discussions or essays, pair bùjǐn with érqiě meaning not only, but also! Notice where the subject sits.',
      [
        { hanzi: '坐高铁不仅快，而且座位非常舒适。', pinyin: 'Zuò gāotiě bùjǐn kuài, érqiě zuòwèi fēicháng shūshì.', english: 'High-speed rail is not only fast, but seats are super comfortable' },
        { hanzi: '苏妍不仅懂电影，而且很擅长职场沟通。', pinyin: 'Sū Yán bùjǐn dǒng diànyǐng, érqiě hěn shàncháng zhíchǎng gōutōng.', english: 'Su Yan not only knows cinema, she excels at workplace communication' },
      ],
      'When both clauses share the same subject, always place that subject FIRST right in front of bùjǐn!',
      'Adding hái or yě inside the érqiě clause makes your rhythm effortless!'
    ),
  },
  {
    id: 'gram-chule-yiwai',
    title: '除了…以外 — "Except" vs. "In Addition To"',
    hanziPattern: '除了 X 以外，还/也 (also)  •  除了 X 以外，都 (except)',
    hskLevel: 4,
    category: 'Sentence Patterns',
    emoji: '🎯',
    subtitle: 'One starter phrase means two OPPOSITE things depending on 还/也 vs. 都!',
    matchPatterns: ['除了', '以外', 'chúle'],
    whenToUse: {
      summary:
        'Look at the second half of 除了 X 以外: If you put 还 or 也 ("also"), it means "Besides X, ALSO Y!" If you put 都 ("all") or 不 ("none"), it means "Except X, all others..."',
      formulas: [
        '除了 X (以外), 还 / 也 Y  ("In addition to X, also Y")',
        '除了 X (以外), 都 / 全 Y  ("Everyone/everything EXCEPT X")',
      ],
      examples: [
        { hanzi: '除了牛肉面以外，我还想尝尝煎饺！', pinyin: 'Chúle niúròumiàn yǐwài, wǒ hái xiǎng chángchang jiānjiǎo!', english: 'Besides beef noodles, I also want to try pan-fried dumplings!', highlightTag: '+ 还 = Also' },
        { hanzi: '除了周日以外，每天早晨六点开门。', pinyin: 'Chúle Zhōurì yǐwài, měitiān zǎochén liù diǎn kāimén.', english: 'Except Sunday, it opens at 6 AM every morning.', highlightTag: 'Except' },
      ],
    },
    commonTrap: {
      title: 'Never drop the second half marker (还/也 or 都)!',
      explanation:
        'Without 还/也 or 都, a listener might not tell immediately whether you are adding X or excluding X!',
      wrong: { hanzi: '除了王菲，大家去了。(Clear with 大家=都 implied? Better add 都!)', pinyin: 'Chúle Wáng Fēi, dàjiā qù le.', english: 'Ambiguous without 都' },
      right: { hanzi: '除了王菲以外，大家都去了。', pinyin: 'Chúle Wáng Fēi yǐwài, dàjiā dōu qù le.', english: 'Except for Wang Fei, everyone went.' },
    },
    teacherNote:
      'Think of it as a traffic signal: 还/也 = Green PLUS sign (+); 都/没 = Exclude X sign (−)!',
    podcastSummary: 'Decode 除了…以外 instantly by checking for 还/也 versus 都.',
    audioScript: makePodcast(
      'gram-chule-yiwai',
      'Here is one of Mandarin’s cleverest patterns: chúle X yǐwài can mean either "except X" OR "in addition to X"! The magic switch sits in the second clause.',
      [
        { hanzi: '除了英文以外，他还会说流利的中文。', pinyin: 'Chúle Yīngwén yǐwài, tā hái huì shuō liúlì de Zhōngwén.', english: 'Besides English, he also speaks fluent Chinese' },
        { hanzi: '除了这题以外，其他题目我都答对了。', pinyin: 'Chúle zhè tí yǐwài, qítā tímù wǒ dōu dáduì le.', english: 'Except for this question, I answered all others right' },
      ],
      'Always anchor the meaning cleanly with hái or yě when adding, and dōu when excluding!',
      'Listening for hái versus dōu makes understanding chúle effortless!'
    ),
  },
  {
    id: 'gram-jishi-wulun',
    title: '即使…也… & 无论…都… — High-Level Resilience',
    hanziPattern: '即使 + Hypothetical, 也 + Outcome  •  无论 + A/B, 都 + Same',
    hskLevel: 4,
    category: 'Comparisons & Logic',
    emoji: '🏔️',
    subtitle: 'Upgrading "Even if..." and "No matter what..." for HSK 4–6 debates.',
    matchPatterns: ['即使', '无论', '不管', 'jíshǐ', 'wúlùn'],
    whenToUse: {
      summary:
        'Use 虽然…但是 for real current facts ("Although it IS raining"). Switch to 即使…也 ("Even IF it rains tomorrow...") for hypothetical possibilities, and 无论…都 ("No matter who/how...") for zero-exception choices.',
      formulas: ['即使 [Hypothetical], 也 [Unchanged Result]', '无论 / 不管 [Question word / A 还是 B], 都 [Outcome]'],
      examples: [
        { hanzi: '即使遇到再大的困难，我们也不会放弃！', pinyin: 'Jíshǐ yùdào zài dà de kùnnan, wǒmen yě bú huì fàngqì!', english: 'Even if we face huge difficulties, we will not give up!', highlightTag: '即使…也' },
        { hanzi: '无论多忙，请每天给自己留十分钟阅读。', pinyin: 'Wúlùn duō máng, qǐng měitiān gěi zìjǐ liú shí fēnzhōng yuèdú.', english: 'No matter how busy, reserve ten minutes daily for reading.', highlightTag: '无论…都/请' },
      ],
    },
    commonTrap: {
      title: 'Never mix 无论 ("no matter...") with simple yes/no facts—include an open choice!',
      explanation:
        '无论 NEEDS either an A 还是 B choice, a question word (谁/怎么/多), or 不管怎么样 inside it—you can’t say 无论他去, say 无论他去不去!',
      wrong: { hanzi: '无论明天冷，我也去。', pinyin: 'Wúlùn míngtiān lěng, wǒ yě qù.', english: 'Missing choice after 无论 (needs 即使!)' },
      right: { hanzi: '无论明天冷不冷，我都要去。', pinyin: 'Wúlùn míngtiān lěng bu lěng, wǒ dōu yào qù.', english: 'Whether tomorrow is cold or not, I am going.' },
    },
    teacherNote:
      'Remember the three Cs: 虽然 (real fact) / 即使 (even if hypothetical) / 无论 ("no matter A or B")—mastering all three signals fluent HSK 4–5 mastery!',
    podcastSummary: 'Elevate your persuasive Mandarin using 即使…也 and 无论…都.',
    audioScript: makePodcast(
      'gram-jishi-wulun',
      'Ready to sound persuasive at HSK 4 and beyond? Use jíshǐ with yě for "even if" hypotheticals, and wúlùn with dōu for "no matter what".',
      [
        { hanzi: '即使坐错了站，再坐回来就行了！', pinyin: 'Jíshǐ zuòcuò le zhàn, zài zuò huílái jiù xíng le!', english: 'Even if you take the wrong stop, just ride back!' },
        { hanzi: '无论发生什么，我都会支持你。', pinyin: 'Wúlùn fāshēng shénme, wǒ dōu huì zhīchí nǐ.', english: 'No matter what happens, I will always support you' },
      ],
      'Check your wúlùn clause: it must hold an A-or-B choice or a question word like shénme or duō!',
      'Using jíshǐ... yě immediately brings warmth and grit to your Chinese!'
    ),
  },
  {
    id: 'gram-yuqi-ningke',
    title: '与其…不如… & 宁可…也… — Formal Trade-Offs',
    hanziPattern: '与其 [Worse option], 不如 [Better choice]  •  宁可 [Sacrifice], 也不 [Refusal]',
    hskLevel: 5,
    category: 'Comparisons & Logic',
    emoji: '🎓',
    subtitle: 'HSK 5–6 polished idioms for weighing tough choices thoughtfully.',
    matchPatterns: ['与其', '不如', '宁可', 'yǔqí', 'bùrú', 'nìngkě'],
    whenToUse: {
      summary:
        '与其 A, 不如 B gently recommends B ("Rather than wasting time on A, better to do B"). 宁可 A, 也不 B expresses firm moral/personal resolve ("I’d rather endure A than settle for B").',
      formulas: ['与其 [Less ideal], 不如 [Smarter option]', 'Subject + 宁可 [Costly choice], 也不 [Unacceptable thing]'],
      examples: [
        { hanzi: '与其在这里干等，不如先去喝杯热茶！', pinyin: 'Yǔqí zài zhèlǐ gānděng, bùrú xiān qù hē bēi rèchá!', english: 'Rather than waiting idly here, why not grab a hot cup of tea first!', highlightTag: '与其…不如' },
        { hanzi: '我宁可多花点时间反复核实，也不愿发布错误数据。', pinyin: 'Wǒ nìngkě duō huā diǎn shíjiān fǎnfù héshí, yě búyuàn fābù cuòwù shùjù.', english: 'I would rather spend extra time double-checking than publish flawed data.', highlightTag: '宁可…也不' },
      ],
    },
    commonTrap: {
      title: 'Never put the preferred option FIRST after 与其!',
      explanation:
        'Watch the polarity: in 与其 A 不如 B, the BETTER recommendation ALWAYS goes AFTER 不如! Whereas in 宁可 A 也不 B, your chosen sacrifice goes FIRST right after 宁可.',
      wrong: { hanzi: '与其自己做饭，不如吃外卖不健康。', pinyin: 'Reversed 与其…不如 order', english: 'Mixed up better vs worse slot' },
      right: { hanzi: '与其天天吃油腻外卖，不如周末自己做两道菜！', pinyin: 'Yǔqí tiāntiān chī yóunì wàimài, bùrú zhōumò zìjǐ zuò liǎng dào cài!', english: 'Rather than greasy takeout daily, better to cook two dishes yourself on weekends!' },
    },
    teacherNote:
      'Use 与其…不如 in debates and editorial suggestions; save 宁可…也不 for principled stances in interviews and storytelling!',
    podcastSummary: 'Weigh smart alternatives and firm principles fluently at HSK 5–6.',
    audioScript: makePodcast(
      'gram-yuqi-ningke',
      'At HSK 5 and 6, speakers express smart trade-offs smoothly with two signature frames: yǔqí... bùrú for recommending the smarter option, and nìngkě... yě bù for standing by a principle.',
      [
        { hanzi: '与其盲目背单词，不如结合故事句子复习。', pinyin: 'Yǔqí mángmù bèi dāncí, bùrú jiéhé gùshi jùzi fùxí.', english: 'Rather than memorizing words blindly, better to review them inside story sentences' },
        { hanzi: '她宁可多走十分钟，也要挑一条安静的林荫道。', pinyin: 'Tā nìngkě duō zǒu shí fēnzhōng, yě yào tiāo yì tiáo ānjìng de línyīndào.', english: 'She would rather walk ten extra minutes to take a quiet tree-lined path' },
      ],
      'Keep your ordering sharp: in yǔqí... bùrú, the better idea always stands second after bùrú!',
      'Using yǔqí... bùrú in conversation makes you sound instantly poised and articulate!'
    ),
  },
  {
    id: 'gram-haishi-vs-huozhe',
    title: '还是 vs. 或者 — Asking vs. Stating "Or"',
    hanziPattern: 'Question: A 还是 B?  •  Statement: A 或者 B',
    hskLevel: 2,
    category: 'Comparisons & Logic',
    emoji: '☕',
    subtitle: 'Why Mandarin uses two completely different words for English "or"!',
    matchPatterns: ['还是', '或者', 'háishi', 'huòzhě'],
    whenToUse: {
      summary:
        'Always use 还是 (háishi) when presenting an A-or-B QUESTION ("Tea or coffee?"). Use 或者 (huòzhě) inside a calm STATEMENT ("I drink tea or coffee on weekends").',
      formulas: ['Subject + Verb + A 还是 B？ (Choice question)', 'Subject + Verb + A 或者 B (Statement option)'],
      examples: [
        { hanzi: '你想喝绿茶还是美式咖啡？', pinyin: 'Nǐ xiǎng hē lǜchá háishi Měishì kāfēi?', english: 'Would you like green tea or Americano coffee?', highlightTag: 'Question 还是' },
        { hanzi: '周末我常在公园散步或者看书。', pinyin: 'Zhōumò wǒ cháng zài gōngyuán sànbù huòzhě kànshū.', english: 'On weekends I often stroll in the park or read.', highlightTag: 'Statement 或者' },
      ],
    },
    commonTrap: {
      title: 'Remember embedded questions inside "I don’t know whether..." STILL take 还是!',
      explanation:
        'Because 我不知道去还是不去 ("I don’t know whether to go or not") contains an indirect question, use 还是 rather than 或者!',
      wrong: { hanzi: '你喝茶或者咖啡？/ 我不知道买红的或者白的。', pinyin: 'Mixing 还是 & 或者', english: 'Wrong "or" in a question' },
      right: { hanzi: '你喝茶还是咖啡？/ 我不知道买红的还是白的。', pinyin: 'Nǐ hē chá háishi kāfēi?', english: 'Tea or coffee? / Not sure whether to buy red or white.' },
    },
    teacherNote:
      'Question mark or "don’t know whether"? Reach for 还是! Calm list of alternatives in a period statement? Choose 或者!',
    podcastSummary: 'Stop mixing up 还是 and 或者 whenever saying "or" in Mandarin.',
    audioScript: makePodcast(
      'gram-haishi-vs-huozhe',
      'Mandarin splits English "or" into two crystal-clear tools: use háishi inside direct or indirect questions, and use huòzhě inside normal statements!',
      [
        { hanzi: '咱们坐地铁还是骑单车去？', pinyin: 'Zánmen zuò dìtiě háishi qí dānchē qù?', english: 'Should we take the subway or ride bikes?' },
        { hanzi: '平时下午我喝红茶或者柠檬水。', pinyin: 'Píngshí xiàwǔ wǒ hē hóngchá huòzhě níngméngshuǐ.', english: 'In the afternoon I usually drink black tea or lemon water' },
      ],
      'When expressing uncertainty like wǒ bù zhīdào—whether A or B—still pick háishi, never add ma at the end!',
      'Question takes háishi, statement takes huòzhě—easy to remember every day!'
    ),
  },
  {
    id: 'gram-neng-hui-keyi',
    title: '会 / 能 / 可以 — Three Ways to Say "Can"',
    hanziPattern: '会 (learned skill)  •  能 (ability / possible)  •  可以 (permission)',
    hskLevel: 1,
    category: 'Core Basics',
    emoji: '🚦',
    subtitle: 'Distinguishing skills you studied, physical ability, and polite permission.',
    matchPatterns: ['会', '能', '可以', 'huì', 'néng', 'kěyǐ'],
    whenToUse: {
      summary:
        '会 (huì) = learned skill ("can speak Chinese, can swim"). 能 (néng) = physical/situational possibility ("can drink 3 cups, able to come at 7"). 可以 (kěyǐ) = polite permission ("May I sit here? You may scan QR").',
      formulas: ['会 + Learned Skill', '能 + Verb (Physical / situational capability)', '可以 + Verb? (Polite request / permission)'],
      examples: [
        { hanzi: '我会做西红柿炒鸡蛋！', pinyin: 'Wǒ huì zuò xīhóngshì chǎo jīdàn!', english: 'I know how to cook tomato scrambled eggs!', highlightTag: '会 Skill' },
        { hanzi: '请问，这儿可以扫码付款吗？', pinyin: 'Qǐngwèn, zhèr kěyǐ sǎomǎ fùkuǎn ma?', english: 'Excuse me, may I scan to pay here?', highlightTag: '可以 Permission' },
        { hanzi: '明天八点你能来地铁口吗？', pinyin: 'Míngtiān bā diǎn nǐ néng lái dìtiěkǒu ma?', english: 'Can you make it to the subway exit at 8 tomorrow?', highlightTag: '能 Capability' },
      ],
    },
    commonTrap: {
      title: 'NEVER refuse permission with 不可以 casually—use 不能!',
      explanation:
        'Wait: when politely declining or saying "No, not allowed here", say 不能 (or 不太方便), because 不可以 sounds like scolding a small child!',
      wrong: { hanzi: '我会写字在黑板上。(When asking permission)', pinyin: 'Using 会 for permission', english: 'Asking "Can I write here?" with 会' },
      right: { hanzi: '请问，我可以坐在这里吗？', pinyin: 'Qǐngwèn, wǒ kěyǐ zuò zài zhèlǐ ma?', english: 'Excuse me, may I sit here?' },
    },
    teacherNote:
      'Think: Did you STUDY it? 会! Asking PERMISSION nicely? 可以! Physically POSSIBLE / available? 能!',
    podcastSummary: 'Master 会, 能, and 可以 for skills, availability, and polite requests.',
    audioScript: makePodcast(
      'gram-neng-hui-keyi',
      'English uses "can" for everything, whereas Mandarin chooses among huì, néng, and kěyǐ! Use huì for learned skills, néng for whether something is possible or fits your schedule, and kěyǐ for polite permission.',
      [
        { hanzi: '她不仅会说英文，还会写毛笔字。', pinyin: 'Tā bùjǐn huì shuō Yīngwén, hái huì xiě máobǐzì.', english: 'Not only can she speak English, she knows calligraphy' },
        { hanzi: '不好意思，我能借你的笔用一下吗？', pinyin: 'Bù hǎoyìsi, wǒ néng jiè nǐ de bǐ yòng yíxià ma?', english: 'Excuse me, could I borrow your pen for a moment?' },
      ],
      'Careful: when refusing an action politely, avoid saying bù kěyǐ to adults—bù néng sounds much gentler and natural!',
      'Ask yourself: skill, possibility, or permission—you will nail the right "can" every time!'
    ),
  },
];

export function matchGrammarGuideForPattern(patternOrQuery: string): GrammarGuide | undefined {
  const q = patternOrQuery.toLowerCase();
  if (!q) return undefined;
  let best: { guide: GrammarGuide; score: number } | null = null;
  for (const guide of GRAMMAR_GUIDES) {
    let score = 0;
    for (const kw of guide.matchPatterns) {
      if (q.includes(kw.toLowerCase())) {
        score += kw.length + 2;
      }
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { guide, score };
    }
  }
  return best?.guide;
}
