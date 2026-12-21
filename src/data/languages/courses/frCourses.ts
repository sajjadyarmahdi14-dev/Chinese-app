import { boostCourseUnits } from './exerciseBoost';
import type { UILanguageId } from '../../../types/app';
import type { CourseUnit, LanguagePairCourse } from '../types';

type L = Record<UILanguageId, string>;

function pick(lang: UILanguageId, text: L): string {
  return text[lang] ?? text.en;
}

function buildFrenchUnits(lang: UILanguageId): CourseUnit[] {
  return [
    // ==================== A1 ====================
    {
      id: 'fr-a1-1',
      cefrLevel: 'A1',
      title: pick(lang, {
        fa: 'A1.1 — سلام، معرفی و آرتیکل‌های le/la/les',
        en: 'A1.1 — Greetings, Introductions & le/la/les',
        zh: 'A1.1 — 问候、自我介绍与 le/la/les 冠词',
      }),
      description: pick(lang, {
        fa: 'عبارت‌های روزمره، تلفظ حروف صدادار خیشومی و جنسیت اسم‌ها در فرانسوی',
        en: 'Everyday phrases, nasal vowel tips, and masculine/feminine articles',
        zh: '日常表达、鼻元音发音技巧与名词阴阳性',
      }),
      colorTheme: 'sky',
      emoji: '🥐',
      lessons: [
        {
          id: 'fr-a1-l1',
          unitId: 'fr-a1-1',
          title: pick(lang, { fa: 'سلام و ادب فرانسوی', en: 'Hello & Politeness', zh: '问候与礼貌' }),
          subtitle: 'Bonjour · Merci · S’il vous plaît',
          xpReward: 25,
          estimatedMinutes: 3,
          icon: 'Sparkles',
          vocab: [
            { id: 'fr-v1', target: 'Bonjour', transliteration: '[bɔ̃.ʒuʁ]', native: pick(lang, { fa: 'سلام / روز بخیر', en: 'Hello / Good day', zh: '你好 / 日安' }), exampleTarget: 'Bonjour ! Comment allez-vous ?', exampleNative: pick(lang, { fa: 'سلام! حال شما چطور است؟', en: 'Hello! How are you?', zh: '你好！您最近好吗？' }), mnemonic: pick(lang, { fa: 'on در bon خیشومی (از بینی) تلفظ می‌شود.', en: 'The "on" in "bon" is nasalized.', zh: '“bon” 中的 “on” 发鼻元音。' }) },
            { id: 'fr-v2', target: 'Merci beaucoup', transliteration: '[mɛʁ.si bo.ku]', native: pick(lang, { fa: 'خیلی ممنون', en: 'Thank you very much', zh: '非常感谢' }), exampleTarget: 'Merci beaucoup pour votre aide !', exampleNative: pick(lang, { fa: 'خیلی ممنون از کمکتان!', en: 'Thank you very much for your help!', zh: '非常感谢您的帮助！' }) },
            { id: 'fr-v3', target: 'le livre', article: 'le', transliteration: '[lə livʁ]', native: pick(lang, { fa: 'کتاب (مذکر)', en: 'the book (masc.)', zh: '书（阳性）' }), exampleTarget: 'Le livre est intéressant.', exampleNative: pick(lang, { fa: 'کتاب جالب است.', en: 'The book is interesting.', zh: '这本书很有趣。' }) },
          ],
          exercises: [
            { id: `fr-a1l1-e1-${lang}`, type: 'flashcard', prompt: pick(lang, { fa: 'کارت لغت جدید (A1)', en: 'New Word (A1)', zh: '新单词 (A1)' }), targetText: 'Bonjour', transliteration: '[bɔ̃.ʒuʁ]', audioText: 'Bonjour', options: [pick(lang, { fa: 'سلام / روز بخیر', en: 'Hello / Good day', zh: '你好 / 日安' })], exampleTarget: 'Bonjour, je m’appelle Mina.', exampleNative: pick(lang, { fa: 'سلام، اسم من مینا است.', en: 'Hello, my name is Mina.', zh: '你好，我叫米娜。' }), mnemonic: pick(lang, { fa: 'عصر به بعد از Bonsoir استفاده می‌شود.', en: 'Use Bonsoir in the evening!', zh: '晚上问好用 Bonsoir！' }) },
            { id: `fr-a1l1-e2-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل درست «livre» (کتاب)؟', en: 'Pick the article for "livre" (book)', zh: '选择 “livre”（书）的冠词' }), targetText: '___ livre', audioText: 'le livre', articleOptions: ['le', 'la', 'les'], correctArticle: 'le' },
            { id: `fr-a1l1-e3-${lang}`, type: 'pair-match', prompt: pick(lang, { fa: 'جفت‌های فرانسوی را وصل کنید', en: 'Match French phrases', zh: '匹配法语短语' }), pairs: [
              { id: 'p1', target: 'Bonjour', native: pick(lang, { fa: 'سلام', en: 'Hello', zh: '你好' }), audioText: 'Bonjour' },
              { id: 'p2', target: 'Merci', native: pick(lang, { fa: 'ممنون', en: 'Thanks', zh: '谢谢' }), audioText: 'Merci' },
              { id: 'p3', target: 'Au revoir', native: pick(lang, { fa: 'خداحافظ', en: 'Goodbye', zh: '再见' }), audioText: 'Au revoir' },
              { id: 'p4', target: 'Pardon', native: pick(lang, { fa: 'ببخشید', en: 'Sorry', zh: '抱歉' }), audioText: 'Pardon' },
            ] },
            { id: `fr-a1l1-e4-${lang}`, type: 'word-bank', prompt: pick(lang, { fa: 'بسازید: «اسم من علی است»', en: 'Build: "My name is Ali"', zh: '组句：“我叫阿里”' }), targetText: "Je m'appelle Ali", audioText: "Je m'appelle Ali.", wordBank: ['Ali', "m'appelle", 'Je', 'Merci'], answerTokens: ['Je', "m'appelle", 'Ali'] },
          ],
        },
        {
          id: 'fr-a1-l2',
          unitId: 'fr-a1-1',
          title: pick(lang, { fa: 'کافه و جنسیت اسم‌ها', en: 'Cafe & Articles', zh: '咖啡馆与冠词' }),
          subtitle: 'le café · la baguette · un croissant',
          xpReward: 25,
          estimatedMinutes: 3,
          icon: 'Coffee',
          vocab: [
            { id: 'fr-v4', target: 'le café', article: 'le', native: pick(lang, { fa: 'قهوه', en: 'coffee', zh: '咖啡' }), exampleTarget: 'Un café, s’il vous plaît.', exampleNative: pick(lang, { fa: 'لطفاً یک قهوه.', en: 'One coffee, please.', zh: '请给我一杯咖啡。' }) },
            { id: 'fr-v5', target: 'la baguette', article: 'la', native: pick(lang, { fa: 'نان باگت', en: 'baguette', zh: '法棍面包' }), exampleTarget: 'La baguette est chaude.', exampleNative: pick(lang, { fa: 'باگت گرم است.', en: 'The baguette is warm.', zh: '法棍是热的。' }) },
          ],
          exercises: [
            { id: `fr-a1l2-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل درست «baguette»؟', en: 'Pick the article for "baguette"', zh: '选择 “baguette” 的冠词' }), targetText: '___ baguette', audioText: 'la baguette', articleOptions: ['le', 'la', 'les'], correctArticle: 'la', explanation: pick(lang, { fa: 'اسم‌های با پسوند -ette معمولاً مؤنث (la) هستند.', en: 'Nouns ending in -ette are usually feminine (la).', zh: '以 -ette 结尾的名词通常是阴性（la）。' }) },
            { id: `fr-a1l2-e2-${lang}`, type: 'speaking', prompt: pick(lang, { fa: 'بگویید: «Merci beaucoup»', en: 'Say "Merci beaucoup"', zh: '请说 “Merci beaucoup”' }), targetText: 'Merci beaucoup', expectedSpeech: 'Merci beaucoup', audioText: 'Merci beaucoup' },
          ],
        },
      ],
    },
    {
      id: 'fr-a1-2',
      cefrLevel: 'A1',
      title: pick(lang, {
        fa: 'A1.2 — اعداد، زمان و زندگی روزانه',
        en: 'A1.2 — Numbers, Time & Everyday Words',
        zh: 'A1.2 — 数字、时间与日常词汇',
      }),
      description: pick(lang, {
        fa: 'پرسیدن ساعت، شمردن و خرید نان و خوراکی در فرانسوی',
        en: 'Telling time, counting, and ordering everyday food',
        zh: '询问时间、数字与日常点餐',
      }),
      colorTheme: 'amber',
      emoji: '⏰',
      lessons: [
        {
          id: 'fr-a1-l3',
          unitId: 'fr-a1-2',
          title: pick(lang, { fa: 'ساعت و روزها', en: 'Time & Days', zh: '时间与星期' }),
          subtitle: 'Quelle heure est-il ? · aujourd’hui',
          xpReward: 25,
          estimatedMinutes: 3,
          icon: 'Clock',
          vocab: [
            { id: 'fr-a1-v6', target: "aujourd'hui", native: pick(lang, { fa: 'امروز', en: 'today', zh: '今天' }), exampleTarget: "Aujourd'hui, il fait beau.", exampleNative: pick(lang, { fa: 'امروز هوا خوب است.', en: 'Today the weather is nice.', zh: '今天天气很好。' }) },
          ],
          exercises: [
            { id: `fr-a1l3-e1-${lang}`, type: 'listening', prompt: pick(lang, { fa: 'گوش دهید و انتخاب کنید', en: 'Listen and choose', zh: '听音选择' }), audioText: 'Il est trois heures.', options: [pick(lang, { fa: 'ساعت سه است', en: "It is three o'clock", zh: '现在三点' }), pick(lang, { fa: 'ساعت پنج است', en: "It is five o'clock", zh: '现在五点' })], correctIndex: 0 },
          ],
        },
        {
          id: 'fr-a1-l4',
          unitId: 'fr-a1-2',
          title: pick(lang, { fa: 'خانواده و ضمایر ملکی', en: 'Family & Possessives', zh: '家庭与物主代词' }),
          subtitle: 'ma mère · mon père · la maison',
          xpReward: 25,
          estimatedMinutes: 3,
          icon: 'Users',
          vocab: [
            { id: 'fr-a1-v7', target: 'la maison', article: 'la', native: pick(lang, { fa: 'خانه', en: 'house / home', zh: '房子/家' }), exampleTarget: 'La maison est grande.', exampleNative: pick(lang, { fa: 'خانه بزرگ است.', en: 'The house is big.', zh: '房子很大。' }) },
          ],
          exercises: [
            { id: `fr-a1l4-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل درست «maison» (خانه)؟', en: 'Article for "maison" (house)?', zh: '“maison”（房子）的冠词是？' }), targetText: '___ maison', audioText: 'la maison', articleOptions: ['le', 'la', 'les'], correctArticle: 'la' },
          ],
        },
      ],
    },
    // ==================== A2 ====================
    {
      id: 'fr-a2-1',
      cefrLevel: 'A2',
      title: pick(lang, {
        fa: 'A2.1 — سفر و زمان گذشته (Passé composé)',
        en: 'A2.1 — Travel & Passé Composé',
        zh: 'A2.1 — 旅行与复合过去时',
      }),
      description: pick(lang, {
        fa: 'روایت کارهای دیروز، خرید بلیط و تلفظ پیوسته (Liaison)',
        en: 'Talking about past events, tickets, and smooth French liaisons',
        zh: '表达过去经历、购票与法语连诵',
      }),
      colorTheme: 'emerald',
      emoji: '🗼',
      lessons: [
        {
          id: 'fr-a2-l1',
          unitId: 'fr-a2-1',
          title: pick(lang, { fa: 'گذشته نقلی (Passé composé)', en: 'Past Tense (Passé composé)', zh: '复合过去时' }),
          subtitle: "J'ai mangé · Je suis allé(e)",
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'MapPin',
          vocab: [
            { id: 'fr-a2-v1', target: 'la gare', article: 'la', native: pick(lang, { fa: 'ایستگاه قطار', en: 'train station', zh: '火车站' }), exampleTarget: 'Où est la gare ?', exampleNative: pick(lang, { fa: 'ایستگاه قطار کجاست؟', en: 'Where is the station?', zh: '火车站在哪里？' }) },
          ],
          exercises: [
            { id: `fr-a2l1-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل درست «gare»؟', en: 'Article for "gare"?', zh: '“gare” 的冠词是？' }), targetText: '___ gare', audioText: 'la gare', articleOptions: ['le', 'la', 'les'], correctArticle: 'la' },
            { id: `fr-a2l1-e2-${lang}`, type: 'word-bank', prompt: pick(lang, { fa: 'بسازید: «پاریس را دیدم»', en: 'Build: "I visited Paris"', zh: '组句：“我游览了巴黎”' }), targetText: "J'ai visité Paris", audioText: "J'ai visité Paris.", wordBank: ['visité', 'Paris', "J'ai", 'demain'], answerTokens: ["J'ai", 'visité', 'Paris'] },
          ],
        },
        {
          id: 'fr-a2-l2',
          unitId: 'fr-a2-1',
          title: pick(lang, { fa: 'آینده نزدیک (Futur proche)', en: 'Near Future (Futur proche)', zh: '最近将来时' }),
          subtitle: 'aller + infinitif',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Plane',
          vocab: [
            { id: 'fr-a2-v2', target: 'je vais partir', native: pick(lang, { fa: 'قرار است حرکت کنم', en: 'I am going to leave', zh: '我马上要出发' }), exampleTarget: 'Je vais partir demain matin.', exampleNative: pick(lang, { fa: 'فردا صبح حرکت می‌کنم.', en: 'I am leaving tomorrow morning.', zh: '我明天早上出发。' }) },
          ],
          exercises: [
            { id: `fr-a2l2-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'فرمول ساخت آینده نزدیک (Futur proche) چیست؟', en: 'How is Futur proche formed?', zh: '最近将来时的构成是？' }), options: ['aller + مصدر (infinitif)', 'être + مصدر', 'avoir + مصدر'], correctIndex: 0 },
          ],
        },
      ],
    },
    {
      id: 'fr-a2-2',
      cefrLevel: 'A2',
      title: pick(lang, {
        fa: 'A2.2 — خرید، آدرس‌دهی و اتصال صداها (Liaison)',
        en: 'A2.2 — Shopping, Directions & Liaison',
        zh: 'A2.2 — 购物、问路与连诵规则',
      }),
      description: pick(lang, {
        fa: 'سؤالات مؤدبانه در مغازه و اتصال روان حروف صامت به مصوت',
        en: 'Polite shop questions and natural consonant-to-vowel liaison',
        zh: '商店礼貌提问与辅音连诵技巧',
      }),
      colorTheme: 'rose',
      emoji: '🛍️',
      lessons: [
        {
          id: 'fr-a2-l3',
          unitId: 'fr-a2-2',
          title: pick(lang, { fa: 'خرید و پرسیدن قیمت', en: 'Shopping & Prices', zh: '购物与询价' }),
          subtitle: 'Combien coûte ... ? · le prix',
          xpReward: 30,
          estimatedMinutes: 3,
          icon: 'ShoppingBag',
          vocab: [
            { id: 'fr-a2-v3', target: 'le prix', article: 'le', native: pick(lang, { fa: 'قیمت', en: 'price', zh: '价格' }), exampleTarget: 'Quel est le prix ?', exampleNative: pick(lang, { fa: 'قیمت چند است؟', en: 'What is the price?', zh: '价格是多少？' }) },
          ],
          exercises: [
            { id: `fr-a2l3-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل درست «prix» (قیمت)؟', en: 'Article for "prix" (price)?', zh: '“prix”（价格）的冠词是？' }), targetText: '___ prix', audioText: 'le prix', articleOptions: ['le', 'la', 'les'], correctArticle: 'le' },
          ],
        },
        {
          id: 'fr-a2-l4',
          unitId: 'fr-a2-2',
          title: pick(lang, { fa: 'مکان‌ها و مسیرها', en: 'Places & Directions', zh: '地点与指路' }),
          subtitle: 'à gauche · à droite · tout droit',
          xpReward: 30,
          estimatedMinutes: 3,
          icon: 'Navigation',
          vocab: [
            { id: 'fr-a2-v4', target: 'tout droit', native: pick(lang, { fa: 'مستقیم', en: 'straight ahead', zh: '直走' }), exampleTarget: 'Allez tout droit !', exampleNative: pick(lang, { fa: 'مستقیم بروید!', en: 'Go straight ahead!', zh: '直走！' }) },
          ],
          exercises: [
            { id: `fr-a2l4-e1-${lang}`, type: 'pair-match', prompt: pick(lang, { fa: 'جهت‌ها را جفت کنید', en: 'Match directions', zh: '匹配方向' }), pairs: [
              { id: 'p1', target: 'à gauche', native: pick(lang, { fa: 'به چپ', en: 'left', zh: '向左' }), audioText: 'à gauche' },
              { id: 'p2', target: 'à droite', native: pick(lang, { fa: 'به راست', en: 'right', zh: '向右' }), audioText: 'à droite' },
              { id: 'p3', target: 'tout droit', native: pick(lang, { fa: 'مستقیم', en: 'straight', zh: '直走' }), audioText: 'tout droit' },
            ] },
          ],
        },
      ],
    },
    // ==================== B1 ====================
    {
      id: 'fr-b1-1',
      cefrLevel: 'B1',
      title: pick(lang, {
        fa: 'B1.1 — بیان نظر و زمان گذشته استمراری (Imparfait)',
        en: 'B1.1 — Opinions & Imparfait vs Passé Composé',
        zh: 'B1.1 — 观点表达与未完成过去时',
      }),
      description: pick(lang, {
        fa: 'تفاوت توصیف پس‌زمینه (Imparfait) با رویداد ناگهانی (Passé composé)',
        en: 'Distinguishing background descriptions (Imparfait) from completed events',
        zh: '区分背景描写（未完成过去时）与瞬间完成事件',
      }),
      colorTheme: 'violet',
      emoji: '💭',
      lessons: [
        {
          id: 'fr-b1-l1',
          unitId: 'fr-b1-1',
          title: pick(lang, { fa: 'استدلال و بیان دیدگاه', en: 'Giving Opinions', zh: '表达看法' }),
          subtitle: 'À mon avis · parce que · la liberté',
          xpReward: 35,
          estimatedMinutes: 4,
          icon: 'MessageCircle',
          vocab: [
            { id: 'fr-b1-v1', target: 'la liberté', article: 'la', native: pick(lang, { fa: 'آزادی', en: 'freedom', zh: '自由' }), exampleTarget: 'La liberté est essentielle.', exampleNative: pick(lang, { fa: 'آزادی حیاتی است.', en: 'Freedom is essential.', zh: '自由至关重要。' }) },
          ],
          exercises: [
            { id: `fr-b1l1-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل پسوند -té (liberté)؟', en: 'Article for -té suffix (liberté)?', zh: '以 -té 结尾的名词冠词是？' }), targetText: '___ liberté', audioText: 'la liberté', articleOptions: ['le', 'la', 'les'], correctArticle: 'la' },
          ],
        },
        {
          id: 'fr-b1-l2',
          unitId: 'fr-b1-1',
          title: pick(lang, { fa: 'Imparfait در برابر Passé composé', en: 'Imparfait vs Passé composé', zh: '未完成过去时对比复合过去时' }),
          subtitle: 'Quand j’étais petit...',
          xpReward: 35,
          estimatedMinutes: 4,
          icon: 'History',
          vocab: [
            { id: 'fr-b1-v2', target: "j'étais", native: pick(lang, { fa: 'بودم (استمراری)', en: 'I used to be / was', zh: '我过去是' }), exampleTarget: "Quand j'étais enfant, je lisais beaucoup.", exampleNative: pick(lang, { fa: 'وقتی بچه بودم زیاد کتاب می‌خواندم.', en: 'When I was a child, I read a lot.', zh: '我小时候读很多书。' }) },
          ],
          exercises: [
            { id: `fr-b1l2-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'برای بیان عادت‌های گذشته کدام زمان به کار می‌رود؟', en: 'Which tense describes past habits?', zh: '哪个时态用来描述过去的习惯？' }), options: ['Imparfait', 'Passé composé', 'Futur simple'], correctIndex: 0 },
          ],
        },
      ],
    },
    {
      id: 'fr-b1-2',
      cefrLevel: 'B1',
      title: pick(lang, {
        fa: 'B1.2 — آینده ساده و ضمایر y / en',
        en: 'B1.2 — Simple Future & Pronouns y / en',
        zh: 'B1.2 — 简单将来时与代词 y / en',
      }),
      description: pick(lang, {
        fa: 'پرهیز از تکرار اسم با ضمایر پرکاربرد y و en در مکالمات روزمره',
        en: 'Avoiding repetition with natural y and en pronouns',
        zh: '在口语中自然运用 y 和 en 避免重复',
      }),
      colorTheme: 'sky',
      emoji: '🔮',
      lessons: [
        {
          id: 'fr-b1-l3',
          unitId: 'fr-b1-2',
          title: pick(lang, { fa: 'کاربرد ضمیر y و en', en: 'Using y and en', zh: '代词 y 与 en 的用法' }),
          subtitle: "J'y vais · J'en veux",
          xpReward: 35,
          estimatedMinutes: 4,
          icon: 'Sparkles',
          vocab: [
            { id: 'fr-b1-v3', target: "j'y vais", native: pick(lang, { fa: 'می‌روم آنجا', en: 'I am going there', zh: '我去那里' }), exampleTarget: 'Tu vas à Lyon ? Oui, j’y vais.', exampleNative: pick(lang, { fa: 'می‌روی لیون؟ بله، می‌روم آنجا.', en: 'Going to Lyon? Yes, I am heading there.', zh: '你去里昂吗？是的，我去那里。' }) },
          ],
          exercises: [
            { id: `fr-b1l3-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'برای جایگزینی مکان با à (مثل à Paris) از کدام ضمیر استفاده می‌شود؟', en: 'Which pronoun replaces à + place (e.g. à Paris)?', zh: '哪个代词替代 à + 地点？' }), options: ['y', 'en', 'lui'], correctIndex: 0 },
          ],
        },
        {
          id: 'fr-b1-l4',
          unitId: 'fr-b1-2',
          title: pick(lang, { fa: 'آینده ساده (Futur simple)', en: 'Simple Future', zh: '简单将来时' }),
          subtitle: 'je parlerai · nous irons',
          xpReward: 35,
          estimatedMinutes: 4,
          icon: 'FastForward',
          vocab: [
            { id: 'fr-b1-v4', target: "l'avenir", article: 'le', native: pick(lang, { fa: 'آینده', en: 'the future', zh: '未来' }), exampleTarget: "L'avenir nous le dira.", exampleNative: pick(lang, { fa: 'آینده به ما خواهد گفت.', en: 'The future will tell.', zh: '时间会告诉我们答案。' }) },
          ],
          exercises: [
            { id: `fr-b1l4-e1-${lang}`, type: 'listening', prompt: pick(lang, { fa: 'گوش دهید', en: 'Listen carefully', zh: '仔细听' }), audioText: 'Demain, je partirai tôt.', options: [pick(lang, { fa: 'فردا زود حرکت خواهم کرد', en: 'Tomorrow I will leave early', zh: '明天我将早早出发' }), pick(lang, { fa: 'دیروز زود حرکت کردم', en: 'Yesterday I left early', zh: '昨天我早早出发了' })], correctIndex: 0 },
          ],
        },
      ],
    },
    // ==================== B2 ====================
    {
      id: 'fr-b2-1',
      cefrLevel: 'B2',
      title: pick(lang, {
        fa: 'B2.1 — بحث و وجه التزامی (Subjonctif)',
        en: 'B2.1 — Debate & the Subjunctive (Subjonctif)',
        zh: 'B2.1 — 辩论与虚拟式 (Subjonctif)',
      }),
      description: pick(lang, {
        fa: 'کاربرد Il faut que، bien que و ساختارهای حرفه‌ای در گفتگو',
        en: 'Mastering Il faut que, bien que, and polished debate phrases',
        zh: '掌握 Il faut que、bien que 与辩论句型',
      }),
      colorTheme: 'amber',
      emoji: '🎭',
      lessons: [
        {
          id: 'fr-b2-l1',
          unitId: 'fr-b2-1',
          title: pick(lang, { fa: 'الزام و پیشنهاد (Subjonctif)', en: 'Necessity & Subjunctive', zh: '必要性与虚拟式' }),
          subtitle: 'Il faut que tu saches · bien que',
          xpReward: 40,
          estimatedMinutes: 4,
          icon: 'Briefcase',
          vocab: [
            { id: 'fr-b2-v1', target: 'Il faut que', native: pick(lang, { fa: 'لازم است که...', en: 'It is necessary that...', zh: '必须/需要……' }), exampleTarget: 'Il faut que nous agissions maintenant.', exampleNative: pick(lang, { fa: 'لازم است همین الان اقدام کنیم.', en: 'We must act now.', zh: '我们现在必须采取行动。' }) },
          ],
          exercises: [
            { id: `fr-b2l1-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'بعد از «Il faut que» چه وجهی می‌آید؟', en: 'Which mood follows "Il faut que"?', zh: '“Il faut que” 后接哪种动词语气？' }), options: ['Subjonctif', 'Impératif', 'Infinitif'], correctIndex: 0 },
          ],
        },
        {
          id: 'fr-b2-l2',
          unitId: 'fr-b2-1',
          title: pick(lang, { fa: 'مخالفت مؤدبانه (bien que)', en: 'Polite Concession (bien que)', zh: '礼貌让步（bien que）' }),
          subtitle: 'bien que · quoique',
          xpReward: 40,
          estimatedMinutes: 4,
          icon: 'Scale',
          vocab: [
            { id: 'fr-b2-v2', target: 'bien que', native: pick(lang, { fa: 'با وجود اینکه', en: 'even though / although', zh: '尽管' }), exampleTarget: 'Bien qu’il soit tard, nous continuons.', exampleNative: pick(lang, { fa: 'با اینکه دیر است، ادامه می‌دهیم.', en: 'Even though it is late, we continue.', zh: '尽管已经很晚了，我们还是继续。' }) },
          ],
          exercises: [
            { id: `fr-b2l2-e1-${lang}`, type: 'speaking', prompt: pick(lang, { fa: 'بخوانید: «Bien qu’il soit tard»', en: 'Read: "Bien qu’il soit tard"', zh: '朗读 “Bien qu’il soit tard”' }), targetText: 'Bien qu’il soit tard', expectedSpeech: 'Bien quil soit tard', audioText: "Bien qu'il soit tard." },
          ],
        },
      ],
    },
    {
      id: 'fr-b2-2',
      cefrLevel: 'B2',
      title: pick(lang, {
        fa: 'B2.2 — شرطی (Conditionnel) و ماضی بعید (Plus-que-parfait)',
        en: 'B2.2 — Conditionnel & Plus-que-parfait',
        zh: 'B2.2 — 条件式与愈过去时',
      }),
      description: pick(lang, {
        fa: 'فرضیه‌های پیچیده با Si و بیان ادب در ایمیل‌های رسمی',
        en: 'Hypothetical Si-clauses and formal workplace politeness',
        zh: '复杂 Si 条件句与正式礼貌表达',
      }),
      colorTheme: 'emerald',
      emoji: '✉️',
      lessons: [
        {
          id: 'fr-b2-l3',
          unitId: 'fr-b2-2',
          title: pick(lang, { fa: 'ادب حرفه‌ای با Conditionnel', en: 'Polite Conditionnel', zh: '条件式礼貌请求' }),
          subtitle: 'Je voudrais · Pourriez-vous',
          xpReward: 40,
          estimatedMinutes: 4,
          icon: 'Mail',
          vocab: [
            { id: 'fr-b2-v3', target: 'Pourriez-vous', native: pick(lang, { fa: 'آیا ممکن است...', en: 'Could you please...', zh: '您能否……' }), exampleTarget: 'Pourriez-vous me rappeler demain ?', exampleNative: pick(lang, { fa: 'ممکن است فردا دوباره تماس بگیرید؟', en: 'Could you call me back tomorrow?', zh: '您明天能给我回电话吗？' }) },
          ],
          exercises: [
            { id: `fr-b2l3-e1-${lang}`, type: 'word-bank', prompt: pick(lang, { fa: 'بسازید: «آیا می‌توانید به من کمک کنید؟»', en: 'Build: "Could you help me?"', zh: '组句：“您能帮我吗？”' }), targetText: "Pourriez-vous m'aider", audioText: "Pourriez-vous m'aider ?", wordBank: ["m'aider ?", 'Pourriez-vous', 'demain'], answerTokens: ['Pourriez-vous', "m'aider ?"] },
          ],
        },
        {
          id: 'fr-b2-l4',
          unitId: 'fr-b2-2',
          title: pick(lang, { fa: 'ماضی بعید (Plus-que-parfait)', en: 'Pluperfect (Plus-que-parfait)', zh: '愈过去时' }),
          subtitle: "J'avais déjà fini",
          xpReward: 40,
          estimatedMinutes: 4,
          icon: 'Clock',
          vocab: [
            { id: 'fr-b2-v4', target: "j'avais déjà", native: pick(lang, { fa: 'من قبلاً ... کرده بودم', en: 'I had already...', zh: '我之前已经……' }), exampleTarget: "J'avais déjà fini avant son arrivée.", exampleNative: pick(lang, { fa: 'قبل از رسیدن او کارم را تمام کرده بودم.', en: 'I had already finished before his arrival.', zh: '在他到来之前我就已经完成了。' }) },
          ],
          exercises: [
            { id: `fr-b2l4-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'Plus-que-parfait چه زمانی را نشان می‌دهد؟', en: 'When is Plus-que-parfait used?', zh: '愈过去时用于表示？' }), options: [pick(lang, { fa: 'اتفاقی قبل از یک اتفاق گذشته دیگر', en: 'An action before another past action', zh: '过去的过去' }), pick(lang, { fa: 'آینده نزدیک', en: 'Near future', zh: '最近将来' })], correctIndex: 0 },
          ],
        },
      ],
    },
    // ==================== C1 ====================
    {
      id: 'fr-c1-1',
      cefrLevel: 'C1',
      title: pick(lang, {
        fa: 'C1.1 — بیان آکادمیک و پیونددهنده‌های پیشرفته',
        en: 'C1.1 — Academic Style & Advanced Connectors',
        zh: 'C1.1 — 学术语体与高级连接词',
      }),
      description: pick(lang, {
        fa: 'کاربرد néanmoins، toutefois و دقت در نگارش رسمی فرانسوی',
        en: 'Mastering néanmoins, toutefois, and nuanced formal prose',
        zh: '掌握 néanmoins、toutefois 等书面衔接词',
      }),
      colorTheme: 'rose',
      emoji: '🎓',
      lessons: [
        {
          id: 'fr-c1-l1',
          unitId: 'fr-c1-1',
          title: pick(lang, { fa: 'انسجام متن و تضاد', en: 'Nuance & Contrast', zh: '语篇转折与微差' }),
          subtitle: 'néanmoins · toutefois · la problématique',
          xpReward: 45,
          estimatedMinutes: 5,
          icon: 'GraduationCap',
          vocab: [
            { id: 'fr-c1-v1', target: 'néanmoins', transliteration: '[ne.ɑ̃.mwɛ̃]', native: pick(lang, { fa: 'با این حال', en: 'nevertheless', zh: '然而/尽管如此' }), exampleTarget: 'La solution est complexe ; néanmoins, elle reste réalisable.', exampleNative: pick(lang, { fa: 'راه‌حل پیچیده است؛ با این حال همچنان عملی است.', en: 'The solution is complex; nevertheless, it remains feasible.', zh: '方案虽复杂，但仍具可行性。' }) },
          ],
          exercises: [
            { id: `fr-c1l1-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'مترادف دقیق «néanmoins» کدام است؟', en: 'Exact synonym of "néanmoins"?', zh: '“néanmoins” 的近义词是？' }), options: ['toutefois', 'parce que', 'enfin'], correctIndex: 0 },
          ],
        },
        {
          id: 'fr-c1-l2',
          unitId: 'fr-c1-1',
          title: pick(lang, { fa: 'سبک تحلیلی و اسمی‌سازی', en: 'Analytical Nominalization', zh: '分析体与名词化' }),
          subtitle: 'la mise en œuvre · la durabilité',
          xpReward: 45,
          estimatedMinutes: 5,
          icon: 'FileText',
          vocab: [
            { id: 'fr-c1-v2', target: 'la durabilité', article: 'la', native: pick(lang, { fa: 'پایداری', en: 'sustainability', zh: '可持续性' }), exampleTarget: 'La durabilité guide nos décisions.', exampleNative: pick(lang, { fa: 'پایداری راهنمای تصمیمات ماست.', en: 'Sustainability guides our decisions.', zh: '可持续性指导着我们的决策。' }) },
          ],
          exercises: [
            { id: `fr-c1l2-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل «durabilité»؟', en: 'Article for "durabilité"?', zh: '“durabilité” 的冠词是？' }), targetText: '___ durabilité', audioText: 'la durabilité', articleOptions: ['le', 'la', 'les'], correctArticle: 'la' },
          ],
        },
      ],
    },
    {
      id: 'fr-c1-2',
      cefrLevel: 'C1',
      title: pick(lang, {
        fa: 'C1.2 — دیپلماسی، جامعه و سبک رسمی',
        en: 'C1.2 — Diplomacy, Society & Formal Register',
        zh: 'C1.2 — 外交、社会与正式语体',
      }),
      description: pick(lang, {
        fa: 'استدلال چندلایه، لحن دیپلماتیک و ساختارهای مجهول پیشرفته',
        en: 'Layered argumentation, diplomatic phrasing, and formal passive structures',
        zh: '多层次论证、外交措辞与高级被动表达',
      }),
      colorTheme: 'violet',
      emoji: '🌍',
      lessons: [
        {
          id: 'fr-c1-l3',
          unitId: 'fr-c1-2',
          title: pick(lang, { fa: 'واژگان دیپلماتیک', en: 'Diplomatic Phrasing', zh: '外交措辞' }),
          subtitle: 'en revanche · par conséquent',
          xpReward: 45,
          estimatedMinutes: 5,
          icon: 'Globe',
          vocab: [
            { id: 'fr-c1-v3', target: 'par conséquent', native: pick(lang, { fa: 'در نتیجه / از این رو', en: 'consequently / therefore', zh: '因此/结果' }), exampleTarget: 'Par conséquent, nous adoptons ce plan.', exampleNative: pick(lang, { fa: 'در نتیجه این برنامه را تصویب می‌کنیم.', en: 'Consequently, we adopt this plan.', zh: '因此，我们采纳这一计划。' }) },
          ],
          exercises: [
            { id: `fr-c1l3-e1-${lang}`, type: 'pair-match', prompt: pick(lang, { fa: 'پیونددهنده‌های رسمی را وصل کنید', en: 'Match formal connectors', zh: '匹配正式连接词' }), pairs: [
              { id: 'p1', target: 'par conséquent', native: pick(lang, { fa: 'در نتیجه', en: 'consequently', zh: '因此' }) },
              { id: 'p2', target: 'en revanche', native: pick(lang, { fa: 'در مقابل', en: 'on the other hand', zh: '相反/另一方面' }) },
              { id: 'p3', target: 'néanmoins', native: pick(lang, { fa: 'با این حال', en: 'nevertheless', zh: '然而' }) },
            ] },
          ],
        },
        {
          id: 'fr-c1-l4',
          unitId: 'fr-c1-2',
          title: pick(lang, { fa: 'واژگان آکادمیک و نقد', en: 'Academic Critique', zh: '学术评论词汇' }),
          subtitle: 'nuancer · remettre en question',
          xpReward: 45,
          estimatedMinutes: 5,
          icon: 'BookOpen',
          vocab: [
            { id: 'fr-c1-v4', target: 'remettre en question', native: pick(lang, { fa: 'به چالش کشیدن / بازنگری کردن', en: 'to call into question', zh: '质疑/重新审视' }), exampleTarget: 'Cette étude remet en question une idée reçue.', exampleNative: pick(lang, { fa: 'این پژوهش یک باور رایج را به چالش می‌کشد.', en: 'This study questions a received idea.', zh: '这项研究质疑了一个固有观念。' }) },
          ],
          exercises: [
            { id: `fr-c1l4-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'معنای «remettre en question»؟', en: 'Meaning of "remettre en question"?', zh: '“remettre en question” 的意思是？' }), options: [pick(lang, { fa: 'به چالش کشیدن', en: 'To call into question', zh: '质疑' }), pick(lang, { fa: 'موافقت کردن', en: 'To agree', zh: '同意' })], correctIndex: 0 },
          ],
        },
      ],
    },
    // ==================== C2 ====================
    {
      id: 'fr-c2-1',
      cefrLevel: 'C2',
      title: pick(lang, {
        fa: 'C2.1 — تسلط بومی و اصطلاحات اصیل فرانسوی',
        en: 'C2.1 — Native Fluency & Authentic Idioms',
        zh: 'C2.1 — 母语级表达与地道法语习语',
      }),
      description: pick(lang, {
        fa: 'اصطلاحات اصیل فرانسوی و تفاوت‌های ظریف لحن در سطح استادانه',
        en: 'Authentic French idioms and razor-sharp tonal nuance',
        zh: '地道法语习语与精妙语感辨析',
      }),
      colorTheme: 'sky',
      emoji: '👑',
      lessons: [
        {
          id: 'fr-c2-l1',
          unitId: 'fr-c2-1',
          title: pick(lang, { fa: 'اصطلاحات اصیل فرانسوی', en: 'Authentic Idioms', zh: '地道法语习语' }),
          subtitle: 'avoir le coup de foudre',
          xpReward: 50,
          estimatedMinutes: 5,
          icon: 'Crown',
          vocab: [
            { id: 'fr-c2-v1', target: 'avoir le coup de foudre', native: pick(lang, { fa: 'در نگاه اول عاشق شدن', en: 'love at first sight', zh: '一见钟情' }), exampleTarget: 'Ils ont eu le coup de foudre à Paris.', exampleNative: pick(lang, { fa: 'آن‌ها در پاریس در نگاه اول عاشق هم شدند.', en: 'They fell in love at first sight in Paris.', zh: '他们在巴黎一见钟情。' }) },
          ],
          exercises: [
            { id: `fr-c2l1-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'معنای «avoir le coup de foudre» چیست؟', en: 'What does "avoir le coup de foudre" mean?', zh: '习语 “avoir le coup de foudre” 什么意思？' }), options: [pick(lang, { fa: 'در نگاه اول عاشق شدن', en: 'Love at first sight', zh: '一见钟情' }), pick(lang, { fa: 'عصبانی شدن', en: 'To get angry', zh: '生气' }), pick(lang, { fa: 'تغییر نظر دادن', en: 'To change one’s mind', zh: '改变主意' })], correctIndex: 0 },
          ],
        },
        {
          id: 'fr-c2-l2',
          unitId: 'fr-c2-1',
          title: pick(lang, { fa: 'اصطلاحات زندگی و طنز فرانسوی', en: 'Everyday Wit & Idioms', zh: '生活机智与习语' }),
          subtitle: 'coûter les yeux de la tête',
          xpReward: 50,
          estimatedMinutes: 5,
          icon: 'Sparkles',
          vocab: [
            { id: 'fr-c2-v2', target: 'coûter les yeux de la tête', native: pick(lang, { fa: 'خیلی گران بودن', en: 'to cost an arm and a leg', zh: '贵得离谱' }), exampleTarget: 'Cet appartement coûte les yeux de la tête.', exampleNative: pick(lang, { fa: 'این آپارتمان بسیار گران است.', en: 'This apartment costs a fortune.', zh: '这套公寓贵得离谱。' }) },
          ],
          exercises: [
            { id: `fr-c2l2-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'معنای «coûter les yeux de la tête» چیست؟', en: 'Meaning of "coûter les yeux de la tête"?', zh: '“coûter les yeux de la tête” 什么意思？' }), options: [pick(lang, { fa: 'خیلی گران بودن', en: 'To cost a fortune', zh: '非常昂贵' }), pick(lang, { fa: 'ارزان بودن', en: 'To be cheap', zh: '非常便宜' })], correctIndex: 0 },
          ],
        },
      ],
    },
    {
      id: 'fr-c2-2',
      cefrLevel: 'C2',
      title: pick(lang, {
        fa: 'C2.2 — سبک ادبی، بلاغت و دقت مفهومی',
        en: 'C2.2 — Literary Style, Eloquence & Precision',
        zh: 'C2.2 — 文学语体、修辞与精准辨析',
      }),
      description: pick(lang, {
        fa: 'واژگان ادبی، لحن فصیح (soutenu) و تفاوت‌های ریز معنایی',
        en: 'Literary diction, elevated register (soutenu), and subtle distinctions',
        zh: '文学措辞、典雅语体与细微词义辨析',
      }),
      colorTheme: 'amber',
      emoji: '📜',
      lessons: [
        {
          id: 'fr-c2-l3',
          unitId: 'fr-c2-2',
          title: pick(lang, { fa: 'واژگان فصیح و ادبی', en: 'Elevated Literary Diction', zh: '典雅文学词汇' }),
          subtitle: "l'épanouissement · incontournable",
          xpReward: 50,
          estimatedMinutes: 5,
          icon: 'Feather',
          vocab: [
            { id: 'fr-c2-v3', target: 'incontournable', native: pick(lang, { fa: 'اجتناب‌ناپذیر و ضروری', en: 'unmissable / essential', zh: '不可或缺的' }), exampleTarget: 'C’est une référence incontournable.', exampleNative: pick(lang, { fa: 'این یک مرجع ضروری و بی‌بدیل است.', en: 'It is an essential reference.', zh: '这是一部不可或缺的参考文献。' }) },
          ],
          exercises: [
            { id: `fr-c2l3-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'معنای «incontournable»؟', en: 'Meaning of "incontournable"?', zh: '“incontournable” 的意思是？' }), options: [pick(lang, { fa: 'ضروری و غیرقابل چشم‌پوشی', en: 'Essential / unmissable', zh: '不可或缺的' }), pick(lang, { fa: 'بی‌اهمیت', en: 'Trivial', zh: '无关紧要的' })], correctIndex: 0 },
          ],
        },
        {
          id: 'fr-c2-l4',
          unitId: 'fr-c2-2',
          title: pick(lang, { fa: 'بلاغت و سبک استادانه', en: 'Eloquence & Mastery', zh: '修辞与大师级表达' }),
          subtitle: 'la subtilité · indéniable',
          xpReward: 50,
          estimatedMinutes: 5,
          icon: 'Award',
          vocab: [
            { id: 'fr-c2-v4', target: 'la subtilité', article: 'la', native: pick(lang, { fa: 'ظرافت (فکری/بیانی)', en: 'subtlety / nuance', zh: '精妙/微妙之处' }), exampleTarget: 'J’admire la subtilité de son écriture.', exampleNative: pick(lang, { fa: 'ظرافت نوشتاری او را تحسین می‌کنم.', en: 'I admire the subtlety of his writing.', zh: '我欣赏他文字的精妙之处。' }) },
          ],
          exercises: [
            { id: `fr-c2l4-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل «subtilité»؟', en: 'Article for "subtilité"?', zh: '“subtilité” 的冠词是？' }), targetText: '___ subtilité', audioText: 'la subtilité', articleOptions: ['le', 'la', 'les'], correctArticle: 'la' },
          ],
        },
      ],
    },
  ];
}

export const FA_TO_FR_COURSE: LanguagePairCourse = {
  id: 'fa->fr',
  nativeLang: 'fa',
  targetLang: 'fr',
  title: 'فرانسوی جامع (A1 تا C2 — ۱۲ بخش / ۲۴ درس)',
  subtitle: 'دوره کامل CEFR با تمرین آرتیکل le/la/les، Imparfait، Subjonctif، Conditionnel و اصطلاحات C2',
  units: boostCourseUnits(buildFrenchUnits('fa'), 'fa', 'fr', 7),
};

export const EN_TO_FR_COURSE: LanguagePairCourse = {
  id: 'en->fr',
  nativeLang: 'en',
  targetLang: 'fr',
  title: 'French Mastery (CEFR A1–C2 · 12 Units)',
  subtitle: 'Deep A1–C2 path with le/la/les trainers, Subjonctif, Conditionnel & C2 idioms',
  units: boostCourseUnits(buildFrenchUnits('en'), 'en', 'fr', 7),
};

export const ZH_TO_FR_COURSE: LanguagePairCourse = {
  id: 'zh->fr',
  nativeLang: 'zh',
  targetLang: 'fr',
  title: '法语全程进阶（A1–C2 · 12单元 / 24课）',
  subtitle: '覆盖冠词阴阳性、复合过去时、虚拟式、条件式与母语级习语',
  units: boostCourseUnits(buildFrenchUnits('zh'), 'zh', 'fr', 7),
};
