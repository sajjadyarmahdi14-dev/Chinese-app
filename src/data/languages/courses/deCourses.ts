import { boostCourseUnits } from './exerciseBoost';
import type { UILanguageId } from '../../../types/app';
import type { CourseUnit, LanguagePairCourse } from '../types';

type L = Record<UILanguageId, string>;

function pick(lang: UILanguageId, text: L): string {
  return text[lang] ?? text.en;
}

function buildGermanUnits(lang: UILanguageId): CourseUnit[] {
  return [
    // ==================== A1 ====================
    {
      id: 'de-a1-1',
      cefrLevel: 'A1',
      title: pick(lang, {
        fa: 'A1.1 — سلام، معرفی و آرتیکل‌های پایه',
        en: 'A1.1 — Greetings, Introductions & Basic Articles',
        zh: 'A1.1 — 问候、自我介绍与基础冠词',
      }),
      description: pick(lang, {
        fa: 'مکالمات روزمره، رنگ‌بندی der/die/das و قانون جایگاه دوم فعل (V2)',
        en: 'Everyday greetings, color-coded der/die/das genders, and the V2 verb rule',
        zh: '日常问候、der/die/das 词性区分与动词第二位规则（V2）',
      }),
      colorTheme: 'emerald',
      emoji: '👋',
      lessons: [
        {
          id: 'de-a1-l1',
          unitId: 'de-a1-1',
          title: pick(lang, { fa: 'سلام و معرفی', en: 'Hello & Name', zh: '你好与名字' }),
          subtitle: 'Hallo · Ich heiße · Danke',
          xpReward: 25,
          estimatedMinutes: 3,
          icon: 'Sparkles',
          vocab: [
            { id: 'de-v1', target: 'Hallo', transliteration: '[ˈhalo]', native: pick(lang, { fa: 'سلام', en: 'Hello', zh: '你好' }), exampleTarget: 'Hallo! Ich heiße Sara.', exampleNative: pick(lang, { fa: 'سلام! اسم من سارا است.', en: 'Hello! My name is Sara.', zh: '你好！我叫萨拉。' }), audioText: 'Hallo! Ich heiße Sara.' },
            { id: 'de-v2', target: 'Danke schön', transliteration: '[ˈdaŋkə ʃøːn]', native: pick(lang, { fa: 'خیلی ممنون', en: 'Thank you very much', zh: '非常感谢' }), exampleTarget: 'Danke schön für Ihre Hilfe!', exampleNative: pick(lang, { fa: 'از کمکتان خیلی ممنونم!', en: 'Thank you very much for your help!', zh: '非常感谢您的帮助！' }) },
            { id: 'de-v3', target: 'der Tisch', article: 'der', transliteration: '[deːɐ̯ tɪʃ]', native: pick(lang, { fa: 'میز (مذکر)', en: 'the table (masc.)', zh: '桌子（阳性）' }), exampleTarget: 'Der Tisch ist groß.', exampleNative: pick(lang, { fa: 'میز بزرگ است.', en: 'The table is big.', zh: '这张桌子很大。' }) },
          ],
          exercises: [
            { id: `de-a1l1-e1-${lang}`, type: 'flashcard', prompt: pick(lang, { fa: 'کارت لغت جدید (A1)', en: 'New Word (A1)', zh: '新单词 (A1)' }), targetText: 'der Tisch', article: 'der', transliteration: '[deːɐ̯ tɪʃ]', audioText: 'der Tisch', options: [pick(lang, { fa: 'میز (مذکر — آبی)', en: 'the table (masculine)', zh: '桌子（阳性）' })], exampleTarget: 'Der Tisch ist groß.', exampleNative: pick(lang, { fa: 'میز بزرگ است.', en: 'The table is big.', zh: '桌子很大。' }), mnemonic: pick(lang, { fa: 'همه اسم‌های آلمانی با حرف بزرگ نوشته می‌شوند.', en: 'ALL German nouns are capitalized!', zh: '德语所有名词首字母都要大写！' }) },
            { id: `de-a1l1-e2-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل درست «Tisch» (میز) کدام است؟', en: 'Pick the article for "Tisch" (table)', zh: '选择 “Tisch”（桌子）的冠词' }), targetText: '___ Tisch', audioText: 'der Tisch', articleOptions: ['der', 'die', 'das'], correctArticle: 'der', explanation: pick(lang, { fa: '«der Tisch» اسم مذکر است.', en: '"der Tisch" is masculine.', zh: '“der Tisch” 是阳性名词。' }) },
            { id: `de-a1l1-e3-${lang}`, type: 'pair-match', prompt: pick(lang, { fa: 'جفت‌های آلمانی را وصل کنید', en: 'Match German phrases', zh: '匹配德语短语' }), pairs: [
              { id: 'p1', target: 'Hallo', native: pick(lang, { fa: 'سلام', en: 'Hello', zh: '你好' }), audioText: 'Hallo' },
              { id: 'p2', target: 'Danke', native: pick(lang, { fa: 'ممنون', en: 'Thanks', zh: '谢谢' }), audioText: 'Danke' },
              { id: 'p3', target: 'Bitte', native: pick(lang, { fa: 'لطفاً / خواهش می‌کنم', en: "Please / You're welcome", zh: '请 / 不客气' }), audioText: 'Bitte' },
              { id: 'p4', target: 'Tschüss', native: pick(lang, { fa: 'خداحافظ', en: 'Bye', zh: '再见' }), audioText: 'Tschüss' },
            ] },
            { id: `de-a1l1-e4-${lang}`, type: 'word-bank', prompt: pick(lang, { fa: 'جمله را بسازید: «اسم من علی است»', en: 'Build: "My name is Ali"', zh: '组句：“我叫阿里”' }), targetText: 'Ich heiße Ali', audioText: 'Ich heiße Ali.', wordBank: ['heiße', 'Ich', 'Ali', 'Danke'], answerTokens: ['Ich', 'heiße', 'Ali'], hint: pick(lang, { fa: 'قانون V2: فعل صرف‌شده همیشه جایگاه دوم جمله است.', en: 'V2 Rule: Conjugated verb always sits in position 2.', zh: 'V2规则：变位动词始终在第二位。' }) },
          ],
        },
        {
          id: 'de-a1-l2',
          unitId: 'de-a1-1',
          title: pick(lang, { fa: 'کافه و جنسیت اسم‌ها', en: 'Cafe & Noun Genders', zh: '咖啡馆与词性' }),
          subtitle: 'der Kaffee · die Milch · das Wasser',
          xpReward: 25,
          estimatedMinutes: 3,
          icon: 'Coffee',
          vocab: [
            { id: 'de-v4', target: 'der Kaffee', article: 'der', native: pick(lang, { fa: 'قهوه', en: 'coffee', zh: '咖啡' }), exampleTarget: 'Ich trinke Kaffee.', exampleNative: pick(lang, { fa: 'من قهوه می‌نوشم.', en: 'I drink coffee.', zh: '我喝咖啡。' }) },
            { id: 'de-v5', target: 'die Milch', article: 'die', native: pick(lang, { fa: 'شیر', en: 'milk', zh: '牛奶' }), exampleTarget: 'Kaffee mit Milch, bitte.', exampleNative: pick(lang, { fa: 'لطفاً قهوه با شیر.', en: 'Coffee with milk, please.', zh: '请给我加奶咖啡。' }) },
            { id: 'de-v6', target: 'das Wasser', article: 'das', native: pick(lang, { fa: 'آب', en: 'water', zh: '水' }), exampleTarget: 'Ein Glas Wasser, bitte.', exampleNative: pick(lang, { fa: 'لطفاً یک لیوان آب.', en: 'A glass of water, please.', zh: '请给我一杯水。' }) },
          ],
          exercises: [
            { id: `de-a1l2-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل درست «Wasser» (آب) کدام است؟', en: 'Pick the article for "Wasser" (water)', zh: '选择 “Wasser”（水）的冠词' }), targetText: '___ Wasser', audioText: 'das Wasser', articleOptions: ['der', 'die', 'das'], correctArticle: 'das', explanation: pick(lang, { fa: '«das Wasser» اسم خنثی است.', en: '"das Wasser" is neuter.', zh: '“das Wasser” 是中性名词。' }) },
            { id: `de-a1l2-e2-${lang}`, type: 'listening', prompt: pick(lang, { fa: 'گوش دهید و معنی را انتخاب کنید', en: 'Listen and pick the meaning', zh: '听音选择正确释义' }), audioText: 'Ein Glas Wasser, bitte.', options: [pick(lang, { fa: 'یک فنجان چای لطفاً', en: 'A cup of tea, please', zh: '请给我一杯茶' }), pick(lang, { fa: 'یک لیوان آب لطفاً', en: 'A glass of water, please', zh: '请给我一杯水' }), pick(lang, { fa: 'صورتحساب لطفاً', en: 'The bill, please', zh: '请结账' })], correctIndex: 1 },
            { id: `de-a1l2-e3-${lang}`, type: 'speaking', prompt: pick(lang, { fa: 'بگویید: «Guten Morgen!»', en: 'Say "Guten Morgen!"', zh: '请说 “Guten Morgen!”' }), targetText: 'Guten Morgen', expectedSpeech: 'Guten Morgen', audioText: 'Guten Morgen' },
          ],
        },
      ],
    },
    {
      id: 'de-a1-2',
      cefrLevel: 'A1',
      title: pick(lang, {
        fa: 'A1.2 — اعداد، زمان و خانواده',
        en: 'A1.2 — Numbers, Time & Family',
        zh: 'A1.2 — 数字、时间与家庭',
      }),
      description: pick(lang, {
        fa: 'پرسیدن ساعت، شمردن و معرفی اعضای خانواده در آلمانی',
        en: 'Telling time, counting, and introducing family members',
        zh: '询问时间、数字与介绍家庭成员',
      }),
      colorTheme: 'amber',
      emoji: '⏰',
      lessons: [
        {
          id: 'de-a1-l3',
          unitId: 'de-a1-2',
          title: pick(lang, { fa: 'ساعت و روزهای هفته', en: 'Clock & Weekdays', zh: '时间与星期' }),
          subtitle: 'Wie spät ist es? · heute · morgen',
          xpReward: 25,
          estimatedMinutes: 3,
          icon: 'Clock',
          vocab: [
            { id: 'de-a1-v7', target: 'die Zeit', article: 'die', native: pick(lang, { fa: 'زمان / وقت', en: 'time', zh: '时间' }), exampleTarget: 'Ich habe heute keine Zeit.', exampleNative: pick(lang, { fa: 'امروز وقت ندارم.', en: 'I have no time today.', zh: '我今天没有时间。' }) },
            { id: 'de-a1-v8', target: 'der Tag', article: 'der', native: pick(lang, { fa: 'روز', en: 'day', zh: '天' }), exampleTarget: 'Guten Tag!', exampleNative: pick(lang, { fa: 'روز بخیر!', en: 'Good day!', zh: '日安！' }) },
          ],
          exercises: [
            { id: `de-a1l3-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل درست «Zeit» (زمان) چیست؟', en: 'Pick the article for "Zeit" (time)', zh: '选择 “Zeit”（时间）的冠词' }), targetText: '___ Zeit', audioText: 'die Zeit', articleOptions: ['der', 'die', 'das'], correctArticle: 'die' },
            { id: `de-a1l3-e2-${lang}`, type: 'word-bank', prompt: pick(lang, { fa: 'بپرسید: «ساعت چند است؟»', en: 'Ask: "What time is it?"', zh: '询问：“现在几点了？”' }), targetText: 'Wie spät ist es', audioText: 'Wie spät ist es?', wordBank: ['es?', 'ist', 'spät', 'Wie'], answerTokens: ['Wie', 'spät', 'ist', 'es?'] },
          ],
        },
        {
          id: 'de-a1-l4',
          unitId: 'de-a1-2',
          title: pick(lang, { fa: 'خانواده و ضمایر ملکی', en: 'Family & Possessives', zh: '家庭与物主代词' }),
          subtitle: 'die Familie · mein Bruder · meine Schwester',
          xpReward: 25,
          estimatedMinutes: 3,
          icon: 'Users',
          vocab: [
            { id: 'de-a1-v9', target: 'der Bruder', article: 'der', native: pick(lang, { fa: 'برادر', en: 'brother', zh: '兄弟' }), exampleTarget: 'Das ist mein Bruder.', exampleNative: pick(lang, { fa: 'این برادر من است.', en: 'This is my brother.', zh: '这是我的兄弟。' }) },
            { id: 'de-a1-v10', target: 'die Schwester', article: 'die', native: pick(lang, { fa: 'خواهر', en: 'sister', zh: '姐妹' }), exampleTarget: 'Meine Schwester wohnt in Berlin.', exampleNative: pick(lang, { fa: 'خواهرم در برلین زندگی می‌کند.', en: 'My sister lives in Berlin.', zh: '我姐妹住在柏林。' }) },
          ],
          exercises: [
            { id: `de-a1l4-e1-${lang}`, type: 'pair-match', prompt: pick(lang, { fa: 'اعضای خانواده را جفت کنید', en: 'Match family members', zh: '匹配家庭成员' }), pairs: [
              { id: 'p1', target: 'der Vater', native: pick(lang, { fa: 'پدر', en: 'father', zh: '父亲' }), audioText: 'der Vater' },
              { id: 'p2', target: 'die Mutter', native: pick(lang, { fa: 'مادر', en: 'mother', zh: '母亲' }), audioText: 'die Mutter' },
              { id: 'p3', target: 'der Bruder', native: pick(lang, { fa: 'برادر', en: 'brother', zh: '兄弟' }), audioText: 'der Bruder' },
              { id: 'p4', target: 'die Schwester', native: pick(lang, { fa: 'خواهر', en: 'sister', zh: '姐妹' }), audioText: 'die Schwester' },
            ] },
            { id: `de-a1l4-e2-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل درست «Familie» (خانواده)؟', en: 'Article for "Familie" (family)?', zh: '“Familie”（家庭）的冠词是？' }), targetText: '___ Familie', audioText: 'die Familie', articleOptions: ['der', 'die', 'das'], correctArticle: 'die' },
          ],
        },
      ],
    },
    // ==================== A2 ====================
    {
      id: 'de-a2-1',
      cefrLevel: 'A2',
      title: pick(lang, {
        fa: 'A2.1 — سفر و زمان گذشته (Perfekt)',
        en: 'A2.1 — Travel & Past Tense (Perfekt)',
        zh: 'A2.1 — 旅行与现在完成时 (Perfekt)',
      }),
      description: pick(lang, {
        fa: 'بلیط قطار، مسیرها و ساختار کمان جمله در گذشته',
        en: 'Train tickets, directions, and the Perfekt sentence bracket',
        zh: '火车票、问路与完成时框型结构',
      }),
      colorTheme: 'sky',
      emoji: '🚆',
      lessons: [
        {
          id: 'de-a2-l1',
          unitId: 'de-a2-1',
          title: pick(lang, { fa: 'ایستگاه قطار و گذشته', en: 'Station & Past Tense', zh: '火车站与过去时' }),
          subtitle: 'der Bahnhof · Ich habe gekauft',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'MapPin',
          vocab: [
            { id: 'de-a2-v1', target: 'der Bahnhof', article: 'der', native: pick(lang, { fa: 'ایستگاه قطار', en: 'train station', zh: '火车站' }), exampleTarget: 'Wo ist der Bahnhof?', exampleNative: pick(lang, { fa: 'ایستگاه قطار کجاست؟', en: 'Where is the train station?', zh: '火车站在哪里？' }) },
            { id: 'de-a2-v2', target: 'die Fahrkarte', article: 'die', native: pick(lang, { fa: 'بلیط', en: 'ticket', zh: '车票' }), exampleTarget: 'Ich habe eine Fahrkarte gekauft.', exampleNative: pick(lang, { fa: 'من یک بلیط خریدم.', en: 'I bought a ticket.', zh: '我买了一张票。' }) },
          ],
          exercises: [
            { id: `de-a2l1-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل درست «Fahrkarte» (بلیط)؟', en: 'Pick the article for "Fahrkarte"', zh: '选择 “Fahrkarte” 的冠词' }), targetText: '___ Fahrkarte', audioText: 'die Fahrkarte', articleOptions: ['der', 'die', 'das'], correctArticle: 'die', explanation: pick(lang, { fa: 'اسم مرکب آلمانی جنسیت کلمه آخر را می‌گیرد (die Karte).', en: 'Compound nouns take the gender of their LAST word (die Karte).', zh: '复合名词的词性取决于最后一个词。' }) },
            { id: `de-a2l1-e2-${lang}`, type: 'word-bank', prompt: pick(lang, { fa: 'بسازید: «من یک بلیط خریدم»', en: 'Build: "I bought a ticket"', zh: '组句：“我买了一张票”' }), targetText: 'Ich habe ein Ticket gekauft', audioText: 'Ich habe ein Ticket gekauft.', wordBank: ['gekauft', 'habe', 'ein Ticket', 'Ich'], answerTokens: ['Ich', 'habe', 'ein Ticket', 'gekauft'], hint: pick(lang, { fa: 'اسم مفعول (gekauft) همیشه در انتهای جمله می‌آید.', en: 'Past participle (gekauft) goes at the very end.', zh: '过去分词放在句末。' }) },
          ],
        },
        {
          id: 'de-a2-l2',
          unitId: 'de-a2-1',
          title: pick(lang, { fa: 'گذشته با sein (حرکت)', en: 'Perfekt with sein (Motion)', zh: 'sein 助动词完成时' }),
          subtitle: 'Ich bin gefahren · Ich bin gegangen',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Compass',
          vocab: [
            { id: 'de-a2-v3', target: 'fahren', native: pick(lang, { fa: 'سفر کردن (با وسیله)', en: 'to drive / travel', zh: '乘车/行驶' }), exampleTarget: 'Wir sind nach München gefahren.', exampleNative: pick(lang, { fa: 'ما به مونیخ سفر کردیم.', en: 'We traveled to Munich.', zh: '我们去了慕尼黑。' }) },
          ],
          exercises: [
            { id: `de-a2l2-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'برای افعال حرکتی (مثل gehen, fahren) کدام فعل کمکی می‌آید؟', en: 'Which auxiliary is used for motion verbs (gehen, fahren)?', zh: '表位移的动词（gehen, fahren）用哪个助动词？' }), options: ['sein', 'haben', 'werden'], correctIndex: 0, explanation: pick(lang, { fa: 'تغییر مکان یا حالت در Perfekt با sein ساخته می‌شود.', en: 'Change of location or state uses sein in Perfekt.', zh: '位置或状态变化用 sein 构成完成时。' }) },
            { id: `de-a2l2-e2-${lang}`, type: 'speaking', prompt: pick(lang, { fa: 'بگویید: «Ich bin in Berlin»', en: 'Say "Ich bin in Berlin"', zh: '请说 “Ich bin in Berlin”' }), targetText: 'Ich bin in Berlin', expectedSpeech: 'Ich bin in Berlin', audioText: 'Ich bin in Berlin.' },
          ],
        },
      ],
    },
    {
      id: 'de-a2-2',
      cefrLevel: 'A2',
      title: pick(lang, {
        fa: 'A2.2 — خرید و حالت‌های Akkusativ / Dativ',
        en: 'A2.2 — Shopping & Akkusativ / Dativ',
        zh: 'A2.2 — 购物与第三/第四格',
      }),
      description: pick(lang, {
        fa: 'تغییر آرتیکل در مفعول مستقیم و غیرمستقیم و خرید پوشاک',
        en: 'Article shifts in direct/indirect objects and clothes shopping',
        zh: '直接/间接宾语冠词变化与购物表达',
      }),
      colorTheme: 'emerald',
      emoji: '🛍️',
      lessons: [
        {
          id: 'de-a2-l3',
          unitId: 'de-a2-2',
          title: pick(lang, { fa: 'مفعول مستقیم (Akkusativ)', en: 'Direct Objects (Akkusativ)', zh: '第四格（Akkusativ）' }),
          subtitle: 'der → den · ein → einen',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'ShoppingBag',
          vocab: [
            { id: 'de-a2-v4', target: 'der Apfel', article: 'der', native: pick(lang, { fa: 'سیب', en: 'apple', zh: '苹果' }), exampleTarget: 'Ich kaufe den Apfel.', exampleNative: pick(lang, { fa: 'من سیب را می‌خرم.', en: 'I buy the apple.', zh: '我买这个苹果。' }) },
          ],
          exercises: [
            { id: `de-a2l3-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'در Akkusativ، تنها کدام جنس تغییر می‌کند؟', en: 'In Akkusativ, which gender changes?', zh: '在第四格中，哪个词性的冠词会变化？' }), options: ['der → den (مذکر)', 'die → der (مؤنث)', 'das → dem (خنثی)'], correctIndex: 0, explanation: pick(lang, { fa: 'فقط مذکر مفرد در Akkusativ از der به den (و ein به einen) تغییر می‌کند!', en: 'Only masculine singular changes: der → den (ein → einen).', zh: '只有阳性单数会变为 den（einen）。' }) },
          ],
        },
        {
          id: 'de-a2-l4',
          unitId: 'de-a2-2',
          title: pick(lang, { fa: 'مفعول غیرمستقیم (Dativ)', en: 'Indirect Objects (Dativ)', zh: '第三格（Dativ）' }),
          subtitle: 'dem · der · dem · den + n',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Gift',
          vocab: [
            { id: 'de-a2-v5', target: 'helfen (+ Dativ)', native: pick(lang, { fa: 'کمک کردن به', en: 'to help (+ Dativ)', zh: '帮助（+第三格）' }), exampleTarget: 'Ich helfe dem Freund.', exampleNative: pick(lang, { fa: 'من به دوست کمک می‌کنم.', en: 'I help the friend.', zh: '我帮助这位朋友。' }) },
          ],
          exercises: [
            { id: `de-a2l4-e1-${lang}`, type: 'listening', prompt: pick(lang, { fa: 'گوش دهید و انتخاب کنید', en: 'Listen and choose', zh: '听音选择' }), audioText: 'Ich helfe meinem Bruder.', options: [pick(lang, { fa: 'به برادرم کمک می‌کنم', en: 'I help my brother', zh: '我帮助我的兄弟' }), pick(lang, { fa: 'برادرم به من کمک می‌کند', en: 'My brother helps me', zh: '我兄弟帮助我' })], correctIndex: 0 },
          ],
        },
      ],
    },
    // ==================== B1 ====================
    {
      id: 'de-b1-1',
      cefrLevel: 'B1',
      title: pick(lang, {
        fa: 'B1.1 — بیان نظر، دلیل و جملات پیرو',
        en: 'B1.1 — Opinions, Reasons & Subordinate Clauses',
        zh: 'B1.1 — 表达观点、原因与从句',
      }),
      description: pick(lang, {
        fa: 'استفاده طبیعی از weil / dass / obwohl (فعل به آخر جمله می‌رود)',
        en: 'Using weil / dass / obwohl (verb moves to the end)',
        zh: '掌握 weil / dass / obwohl 从句（动词移至句末）',
      }),
      colorTheme: 'violet',
      emoji: '💬',
      lessons: [
        {
          id: 'de-b1-l1',
          unitId: 'de-b1-1',
          title: pick(lang, { fa: 'چون که... (weil)', en: 'Because... (weil)', zh: '因为... (weil)' }),
          subtitle: 'Meiner Meinung nach · weil · dass',
          xpReward: 35,
          estimatedMinutes: 4,
          icon: 'MessageCircle',
          vocab: [
            { id: 'de-b1-v1', target: 'weil', native: pick(lang, { fa: 'چون که', en: 'because', zh: '因为' }), exampleTarget: 'Ich lerne Deutsch, weil es Spaß macht.', exampleNative: pick(lang, { fa: 'آلمانی یاد می‌گیرم چون لذت‌بخش است.', en: 'I learn German because it is fun.', zh: '我学德语因为它很有趣。' }) },
            { id: 'de-b1-v2', target: 'die Erfahrung', article: 'die', native: pick(lang, { fa: 'تجربه', en: 'experience', zh: '经验' }), exampleTarget: 'Das ist eine gute Erfahrung.', exampleNative: pick(lang, { fa: 'این تجربه خوبی است.', en: 'That is a good experience.', zh: '这是一次很好的经验。' }) },
          ],
          exercises: [
            { id: `de-b1l1-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل «Erfahrung» (پسوند -ung) چیست؟', en: 'Article for "Erfahrung" (-ung suffix)?', zh: '“Erfahrung”（-ung 后缀）的冠词是？' }), targetText: '___ Erfahrung', audioText: 'die Erfahrung', articleOptions: ['der', 'die', 'das'], correctArticle: 'die', explanation: pick(lang, { fa: 'قانون طلایی: همه اسم‌های آلمانی با پسوند -ung مؤنث (die) هستند!', en: 'Golden rule: 100% of -ung nouns are feminine (die)!', zh: '所有以 -ung 结尾的名词均为阴性（die）。' }) },
            { id: `de-b1l1-e2-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'کدام ترتیب کلمات با «weil» صحیح است؟', en: 'Which word order with "weil" is correct?', zh: '哪句使用 “weil” 的语序正确？' }), options: ['..., weil ich habe Zeit.', '..., weil ich Zeit habe.', '..., weil habe ich Zeit.'], correctIndex: 1 },
          ],
        },
        {
          id: 'de-b1-l2',
          unitId: 'de-b1-1',
          title: pick(lang, { fa: 'اگرچه (obwohl) و رغم آن', en: 'Although (obwohl)', zh: '虽然（obwohl）' }),
          subtitle: 'obwohl · trotzdem',
          xpReward: 35,
          estimatedMinutes: 4,
          icon: 'Scale',
          vocab: [
            { id: 'de-b1-v3', target: 'obwohl', native: pick(lang, { fa: 'با اینکه / اگرچه', en: 'although / even though', zh: '虽然/尽管' }), exampleTarget: 'Obwohl es regnet, gehen wir spazieren.', exampleNative: pick(lang, { fa: 'با اینکه باران می‌بارد، پیاده‌روی می‌رویم.', en: 'Although it is raining, we go for a walk.', zh: '虽然下雨，我们还是去散步。' }) },
          ],
          exercises: [
            { id: `de-b1l2-e1-${lang}`, type: 'word-bank', prompt: pick(lang, { fa: 'بسازید: «با اینکه خسته‌ام، درس می‌خوانم»', en: 'Build: "Although I am tired, I study"', zh: '组句：“虽然我累了，我还是学习”' }), targetText: 'Obwohl ich müde bin', audioText: 'Obwohl ich müde bin, lerne ich.', wordBank: ['bin', 'müde', 'ich', 'Obwohl'], answerTokens: ['Obwohl', 'ich', 'müde', 'bin'] },
          ],
        },
      ],
    },
    {
      id: 'de-b1-2',
      cefrLevel: 'B1',
      title: pick(lang, {
        fa: 'B1.2 — افعال جداشدنی و سلامت',
        en: 'B1.2 — Separable Verbs & Health',
        zh: 'B1.2 — 可分动词与健康生活',
      }),
      description: pick(lang, {
        fa: 'افعال جداشدنی پرکاربرد مانند aufstehen، einkaufen و انعکاسی‌ها',
        en: 'High-frequency separable verbs (aufstehen, einkaufen) and reflexives',
        zh: '高频可分动词（aufstehen, einkaufen）与反身动词',
      }),
      colorTheme: 'rose',
      emoji: '🏃',
      lessons: [
        {
          id: 'de-b1-l3',
          unitId: 'de-b1-2',
          title: pick(lang, { fa: 'روزمره با افعال جداشدنی', en: 'Daily Separable Verbs', zh: '日常可分动词' }),
          subtitle: 'aufstehen · anrufen · einkaufen',
          xpReward: 35,
          estimatedMinutes: 4,
          icon: 'Sun',
          vocab: [
            { id: 'de-b1-v4', target: 'aufstehen', native: pick(lang, { fa: 'بیدار شدن / بلند شدن', en: 'to wake up / get up', zh: '起床' }), exampleTarget: 'Ich stehe um sieben Uhr auf.', exampleNative: pick(lang, { fa: 'ساعت هفت بیدار می‌شوم.', en: 'I get up at seven.', zh: '我七点起床。' }) },
          ],
          exercises: [
            { id: `de-b1l3-e1-${lang}`, type: 'word-bank', prompt: pick(lang, { fa: 'بسازید: «من ساعت هفت بیدار می‌شوم»', en: 'Build: "I get up at seven"', zh: '组句：“我七点起床”' }), targetText: 'Ich stehe um sieben auf', audioText: 'Ich stehe um sieben auf.', wordBank: ['auf', 'um sieben', 'stehe', 'Ich'], answerTokens: ['Ich', 'stehe', 'um sieben', 'auf'], hint: pick(lang, { fa: 'پیشوند auf در انتهای جمله اصلی قرار می‌گیرد.', en: 'The prefix "auf" separates and moves to the end.', zh: '前缀 auf 分离并置于句末。' }) },
          ],
        },
        {
          id: 'de-b1-l4',
          unitId: 'de-b1-2',
          title: pick(lang, { fa: 'سلامت و مراجعه به پزشک', en: 'Health & Doctor Visits', zh: '健康与看医生' }),
          subtitle: 'die Gesundheit · der Termin',
          xpReward: 35,
          estimatedMinutes: 4,
          icon: 'Heart',
          vocab: [
            { id: 'de-b1-v5', target: 'die Gesundheit', article: 'die', native: pick(lang, { fa: 'سلامتی', en: 'health', zh: '健康' }), exampleTarget: 'Gesundheit ist am wichtigsten.', exampleNative: pick(lang, { fa: 'سلامتی از همه چیز مهم‌تر است.', en: 'Health is most important.', zh: '健康最重要。' }) },
          ],
          exercises: [
            { id: `de-b1l4-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل «Gesundheit» (-heit)؟', en: 'Article for "Gesundheit" (-heit)?', zh: '“Gesundheit”（-heit 后缀）的冠词是？' }), targetText: '___ Gesundheit', audioText: 'die Gesundheit', articleOptions: ['der', 'die', 'das'], correctArticle: 'die' },
          ],
        },
      ],
    },
    // ==================== B2 ====================
    {
      id: 'de-b2-1',
      cefrLevel: 'B2',
      title: pick(lang, {
        fa: 'B2.1 — کار، ایمیل رسمی و Konjunktiv II',
        en: 'B2.1 — Work, Formal Email & Konjunktiv II',
        zh: 'B2.1 — 职场、正式邮件与第二虚拟式',
      }),
      description: pick(lang, {
        fa: 'درخواست‌های مؤدبانه، شرطی‌های غیرواقعی و واژگان حرفه‌ای',
        en: 'Polite requests, unreal conditionals, and business vocabulary',
        zh: '礼貌请求、虚拟条件句与商务词汇',
      }),
      colorTheme: 'amber',
      emoji: '💼',
      lessons: [
        {
          id: 'de-b2-l1',
          unitId: 'de-b2-1',
          title: pick(lang, { fa: 'درخواست مؤدبانه (Konjunktiv II)', en: 'Polite Requests (Konjunktiv II)', zh: '礼貌请求（第二虚拟式）' }),
          subtitle: 'könnte · wäre · hätte',
          xpReward: 40,
          estimatedMinutes: 4,
          icon: 'Briefcase',
          vocab: [
            { id: 'de-b2-v1', target: 'die Herausforderung', article: 'die', native: pick(lang, { fa: 'چالش', en: 'challenge', zh: '挑战' }), exampleTarget: 'Das Projekt ist eine große Herausforderung.', exampleNative: pick(lang, { fa: 'این پروژه چالش بزرگی است.', en: 'This project is a big challenge.', zh: '这个项目是一个巨大挑战。' }) },
          ],
          exercises: [
            { id: `de-b2l1-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'مؤدبانه‌ترین درخواست در ایمیل کاری کدام است؟', en: 'Most polite request in a work email?', zh: '商务邮件中最礼貌的表达是？' }), options: ['Schicken Sie mir die Datei.', 'Könnten Sie mir bitte die Datei schicken?', 'Ich will die Datei jetzt.'], correctIndex: 1 },
          ],
        },
        {
          id: 'de-b2-l2',
          unitId: 'de-b2-1',
          title: pick(lang, { fa: 'مذاکره و شرطی غیرواقعی', en: 'Negotiation & Unreal Conditionals', zh: '谈判与非真实条件句' }),
          subtitle: 'Wenn ich mehr Zeit hätte, würde ich...',
          xpReward: 40,
          estimatedMinutes: 4,
          icon: 'Handshake',
          vocab: [
            { id: 'de-b2-v2', target: 'der Kompromiss', article: 'der', native: pick(lang, { fa: 'مصالحه / توافق', en: 'compromise', zh: '妥协/折中' }), exampleTarget: 'Wir haben einen fairen Kompromiss gefunden.', exampleNative: pick(lang, { fa: 'به یک توافق منصفانه رسیدیم.', en: 'We found a fair compromise.', zh: '我们达成了公平的妥协。' }) },
          ],
          exercises: [
            { id: `de-b2l2-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل «Kompromiss» چیست؟', en: 'Article for "Kompromiss"?', zh: '“Kompromiss” 的冠词是？' }), targetText: '___ Kompromiss', audioText: 'der Kompromiss', articleOptions: ['der', 'die', 'das'], correctArticle: 'der' },
          ],
        },
      ],
    },
    {
      id: 'de-b2-2',
      cefrLevel: 'B2',
      title: pick(lang, {
        fa: 'B2.2 — جامعه، رسانه و مجهول (Passiv)',
        en: 'B2.2 — Society, Media & Passive Voice',
        zh: 'B2.2 — 社会、媒体与被动语态',
      }),
      description: pick(lang, {
        fa: 'ساختار مجهول با werden و توصیف روندها و اخبار',
        en: 'Forming Vorgangspassiv with werden and describing trends',
        zh: '使用 werden 构成过程被动态并描述趋势',
      }),
      colorTheme: 'sky',
      emoji: '📰',
      lessons: [
        {
          id: 'de-b2-l3',
          unitId: 'de-b2-2',
          title: pick(lang, { fa: 'مجهول حال و گذشته (Passiv)', en: 'Passive Voice (werden + Partizip II)', zh: '被动态（werden + 过去分词）' }),
          subtitle: 'Das Buch wird gelesen · wurde gebaut',
          xpReward: 40,
          estimatedMinutes: 4,
          icon: 'FileText',
          vocab: [
            { id: 'de-b2-v3', target: 'die Gesellschaft', article: 'die', native: pick(lang, { fa: 'جامعه', en: 'society', zh: '社会' }), exampleTarget: 'Die Gesellschaft verändert sich schnell.', exampleNative: pick(lang, { fa: 'جامعه به‌سرعت تغییر می‌کند.', en: 'Society changes rapidly.', zh: '社会变化迅速。' }) },
          ],
          exercises: [
            { id: `de-b2l3-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل پسوند -schaft (Gesellschaft)؟', en: 'Article for -schaft suffix (Gesellschaft)?', zh: '以 -schaft 结尾的名词冠词是？' }), targetText: '___ Gesellschaft', audioText: 'die Gesellschaft', articleOptions: ['der', 'die', 'das'], correctArticle: 'die' },
          ],
        },
        {
          id: 'de-b2-l4',
          unitId: 'de-b2-2',
          title: pick(lang, { fa: 'ساختارهای دوگانه (entweder...oder)', en: 'Two-part Connectors', zh: '成对连接词' }),
          subtitle: 'nicht nur ... sondern auch · sowohl ... als auch',
          xpReward: 40,
          estimatedMinutes: 4,
          icon: 'Link',
          vocab: [
            { id: 'de-b2-v4', target: 'sowohl ... als auch', native: pick(lang, { fa: 'هم ... و هم ...', en: 'both ... and ...', zh: '既……又……' }), exampleTarget: 'Er spricht sowohl Deutsch als auch Persisch.', exampleNative: pick(lang, { fa: 'او هم آلمانی و هم فارسی صحبت می‌کند.', en: 'He speaks both German and Persian.', zh: '他既会说德语也会说波斯语。' }) },
          ],
          exercises: [
            { id: `de-b2l4-e1-${lang}`, type: 'pair-match', prompt: pick(lang, { fa: 'پیونددهنده‌های دوگانه را وصل کنید', en: 'Match two-part connectors', zh: '匹配成对连接词' }), pairs: [
              { id: 'p1', target: 'entweder ... oder', native: pick(lang, { fa: 'یا ... یا ...', en: 'either ... or', zh: '要么……要么……' }) },
              { id: 'p2', target: 'weder ... noch', native: pick(lang, { fa: 'نه ... و نه ...', en: 'neither ... nor', zh: '既不……也不……' }) },
              { id: 'p3', target: 'sowohl ... als auch', native: pick(lang, { fa: 'هم ... و هم ...', en: 'both ... and', zh: '既……又……' }) },
            ] },
          ],
        },
      ],
    },
    // ==================== C1 ====================
    {
      id: 'de-c1-1',
      cefrLevel: 'C1',
      title: pick(lang, {
        fa: 'C1.1 — آکادمیک، استدلال و اسمی‌سازی',
        en: 'C1.1 — Academic Discourse & Nominalization',
        zh: 'C1.1 — 学术论证与名词化表达',
      }),
      description: pick(lang, {
        fa: 'پیونددهنده‌های پیشرفته infolgedessen، dennoch و سبک علمی',
        en: 'Advanced connectors like infolgedessen, dennoch, and academic style',
        zh: '高级连接词 infolgedessen、dennoch 与学术写作',
      }),
      colorTheme: 'rose',
      emoji: '🎓',
      lessons: [
        {
          id: 'de-c1-l1',
          unitId: 'de-c1-1',
          title: pick(lang, { fa: 'انسجام متن و اسمی‌سازی', en: 'Cohesion & Nominalization', zh: '语篇衔接与名词化' }),
          subtitle: 'infolgedessen · dennoch · die Nachhaltigkeit',
          xpReward: 45,
          estimatedMinutes: 5,
          icon: 'GraduationCap',
          vocab: [
            { id: 'de-c1-v1', target: 'die Nachhaltigkeit', article: 'die', native: pick(lang, { fa: 'پایداری بلندمدت', en: 'sustainability', zh: '可持续性' }), exampleTarget: 'Die Nachhaltigkeit spielt eine zentrale Rolle.', exampleNative: pick(lang, { fa: 'پایداری نقشی محوری ایفا می‌کند.', en: 'Sustainability plays a central role.', zh: '可持续性起着核心作用。' }) },
          ],
          exercises: [
            { id: `de-c1l1-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل پسوند -keit (Nachhaltigkeit)؟', en: 'Article for -keit suffix (Nachhaltigkeit)?', zh: '以 -keit 结尾的名词冠词是？' }), targetText: '___ Nachhaltigkeit', audioText: 'die Nachhaltigkeit', articleOptions: ['der', 'die', 'das'], correctArticle: 'die' },
          ],
        },
        {
          id: 'de-c1-l2',
          unitId: 'de-c1-1',
          title: pick(lang, { fa: 'افعال ثابت رسمی (Nomen-Verb-Verbindungen)', en: 'Formal Fixed Expressions', zh: '正式功能动词结构' }),
          subtitle: 'eine Entscheidung treffen · zur Verfügung stehen',
          xpReward: 45,
          estimatedMinutes: 5,
          icon: 'BookOpen',
          vocab: [
            { id: 'de-c1-v2', target: 'eine Entscheidung treffen', native: pick(lang, { fa: 'تصمیم گرفتن (رسمی)', en: 'to make a decision', zh: '做出决定' }), exampleTarget: 'Wir müssen eine fundierte Entscheidung treffen.', exampleNative: pick(lang, { fa: 'باید تصمیمی مستدل بگیریم.', en: 'We must make a well-founded decision.', zh: '我们必须做出有依据的决定。' }) },
          ],
          exercises: [
            { id: `de-c1l2-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'کدام فعل با «eine Entscheidung» می‌آید؟', en: 'Which verb pairs with "eine Entscheidung"?', zh: '哪个动词与 “eine Entscheidung” 搭配？' }), options: ['treffen', 'machen', 'geben'], correctIndex: 0 },
          ],
        },
      ],
    },
    {
      id: 'de-c1-2',
      cefrLevel: 'C1',
      title: pick(lang, {
        fa: 'C1.2 — نقل قول غیرمستقیم (Konjunktiv I) و Genitiv',
        en: 'C1.2 — Indirect Speech (Konjunktiv I) & Genitiv',
        zh: 'C1.2 — 间接引语（第一虚拟式）与第二格',
      }),
      description: pick(lang, {
        fa: 'سبک خبرنگاری آلمانی و حروف اضافه Genitiv (trotz, wegen, während)',
        en: 'German news reporting style and Genitiv prepositions',
        zh: '德语新闻报道体与第二格介词',
      }),
      colorTheme: 'violet',
      emoji: '⚖️',
      lessons: [
        {
          id: 'de-c1-l3',
          unitId: 'de-c1-2',
          title: pick(lang, { fa: 'حروف اضافه Genitiv', en: 'Genitiv Prepositions', zh: '第二格介词' }),
          subtitle: 'trotz · wegen · während · aufgrund',
          xpReward: 45,
          estimatedMinutes: 5,
          icon: 'Scale',
          vocab: [
            { id: 'de-c1-v3', target: 'aufgrund (+ Genitiv)', native: pick(lang, { fa: 'به دلیل / به خاطر', en: 'due to / on account of', zh: '由于' }), exampleTarget: 'Aufgrund des Wetters wurde der Flug verschoben.', exampleNative: pick(lang, { fa: 'به دلیل شرایط جوی پرواز به تعویق افتاد.', en: 'Due to the weather, the flight was postponed.', zh: '由于天气原因，航班推迟了。' }) },
          ],
          exercises: [
            { id: `de-c1l3-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'در Genitiv، آرتیکل اسم مذکر (der) و خنثی (das) چه می‌شود؟', en: 'In Genitiv, what do masculine (der) and neuter (das) become?', zh: '第二格中阳性与中性冠词变为？' }), options: ['des (+ -s/-es on noun)', 'dem', 'den'], correctIndex: 0 },
          ],
        },
        {
          id: 'de-c1-l4',
          unitId: 'de-c1-2',
          title: pick(lang, { fa: 'گزارشگری با Konjunktiv I', en: 'Reporting with Konjunktiv I', zh: '第一虚拟式报道体' }),
          subtitle: 'er sei · sie habe · es werde',
          xpReward: 45,
          estimatedMinutes: 5,
          icon: 'Mic',
          vocab: [
            { id: 'de-c1-v4', target: 'er sei', native: pick(lang, { fa: 'گفته می‌شود او هست', en: 'he is said to be', zh: '据称他是' }), exampleTarget: 'Die Ministerin sagte, die Lage sei stabil.', exampleNative: pick(lang, { fa: 'وزیر گفت وضعیت پایدار است.', en: 'The minister said the situation is stable.', zh: '部长表示局势稳定。' }) },
          ],
          exercises: [
            { id: `de-c1l4-e1-${lang}`, type: 'speaking', prompt: pick(lang, { fa: 'بخوانید: «Die Lage sei stabil»', en: 'Read: "Die Lage sei stabil"', zh: '朗读 “Die Lage sei stabil”' }), targetText: 'Die Lage sei stabil', expectedSpeech: 'Die Lage sei stabil', audioText: 'Die Lage sei stabil.' },
          ],
        },
      ],
    },
    // ==================== C2 ====================
    {
      id: 'de-c2-1',
      cefrLevel: 'C2',
      title: pick(lang, {
        fa: 'C2.1 — تسلط بومی، ظرایف و اصطلاحات',
        en: 'C2.1 — Native Nuance, Particles & Idioms',
        zh: 'C2.1 — 母语级小品词与地道习语',
      }),
      description: pick(lang, {
        fa: 'تغییر ظریف لحن با Modalpartikeln (doch, mal, halt) و اصطلاحات اصیل',
        en: 'Subtle tonal shifts with modal particles and authentic idioms',
        zh: '情态小品词（doch, mal, halt）与地道习语',
      }),
      colorTheme: 'emerald',
      emoji: '👑',
      lessons: [
        {
          id: 'de-c2-l1',
          unitId: 'de-c2-1',
          title: pick(lang, { fa: 'اصطلاحات اصیل آلمانی', en: 'Authentic German Idioms', zh: '地道德语习语' }),
          subtitle: 'den Nagel auf den Kopf treffen',
          xpReward: 50,
          estimatedMinutes: 5,
          icon: 'Crown',
          vocab: [
            { id: 'de-c2-v1', target: 'den Nagel auf den Kopf treffen', native: pick(lang, { fa: 'دقیقاً به هدف زدن', en: 'to hit the nail on the head', zh: '一针见血' }), exampleTarget: 'Mit dieser Analyse haben Sie den Nagel auf den Kopf getroffen.', exampleNative: pick(lang, { fa: 'با این تحلیل دقیقاً به هدف زدید.', en: 'With this analysis you hit the nail on the head.', zh: '这一分析一针见血。' }) },
          ],
          exercises: [
            { id: `de-c2l1-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'معنای «den Nagel auf den Kopf treffen» چیست؟', en: 'What does "den Nagel auf den Kopf treffen" mean?', zh: '习语 “den Nagel auf den Kopf treffen” 什么意思？' }), options: [pick(lang, { fa: 'دقیقاً به هدف زدن', en: 'To hit the nail on the head', zh: '一针见血' }), pick(lang, { fa: 'اشتباه کردن', en: 'To make a mistake', zh: '犯错' }), pick(lang, { fa: 'به تعویق انداختن', en: 'To procrastinate', zh: '拖延' })], correctIndex: 0 },
          ],
        },
        {
          id: 'de-c2-l2',
          unitId: 'de-c2-1',
          title: pick(lang, { fa: 'ذرات لحنی (Modalpartikeln)', en: 'Modal Particles (doch, mal, halt)', zh: '情态小品词' }),
          subtitle: 'Komm mal her! · Das ist halt so.',
          xpReward: 50,
          estimatedMinutes: 5,
          icon: 'Sparkles',
          vocab: [
            { id: 'de-c2-v2', target: 'halt / eben', native: pick(lang, { fa: 'دیگر همین است که هست', en: 'just / simply (resignation)', zh: '就是这样（无可奈何）' }), exampleTarget: 'Das Leben ist halt nicht immer einfach.', exampleNative: pick(lang, { fa: 'زندگی دیگر همیشه ساده نیست.', en: 'Life is just not always simple.', zh: '生活就是不总是简单的。' }) },
          ],
          exercises: [
            { id: `de-c2l2-e1-${lang}`, type: 'pair-match', prompt: pick(lang, { fa: 'لحن هر ذره را جفت کنید', en: 'Match each particle to its tone', zh: '匹配小品词的语气' }), pairs: [
              { id: 'p1', target: 'mal', native: pick(lang, { fa: 'نرم و دوستانه کردن درخواست', en: 'softens a request', zh: '使请求更委婉' }) },
              { id: 'p2', target: 'doch', native: pick(lang, { fa: 'یادآوری یا تأکید ملایم', en: 'reminder / gentle emphasis', zh: '提醒/缓和强调' }) },
              { id: 'p3', target: 'halt', native: pick(lang, { fa: 'پذیرش واقعیت اجتناب‌ناپذیر', en: 'acceptance / resignation', zh: '表示无可奈何' }) },
            ] },
          ],
        },
      ],
    },
    {
      id: 'de-c2-2',
      cefrLevel: 'C2',
      title: pick(lang, {
        fa: 'C2.2 — بلاغت، سبک ادبی و واژگان عالی',
        en: 'C2.2 — Rhetoric, Literary Style & Precision',
        zh: 'C2.2 — 修辞、文学风格与精准表达',
      }),
      description: pick(lang, {
        fa: 'تفاوت دقیق سبک گفتاری، مطبوعاتی و ادبی در سطح استادانه',
        en: 'Mastering subtle differences across spoken, journalistic, and literary registers',
        zh: '掌握口语、新闻与文学语体间的精妙差异',
      }),
      colorTheme: 'amber',
      emoji: '📜',
      lessons: [
        {
          id: 'de-c2-l3',
          unitId: 'de-c2-2',
          title: pick(lang, { fa: 'واژگان فلسفی و فرهنگی', en: 'Cultural & Literary Concepts', zh: '文化与哲学词汇' }),
          subtitle: 'der Zeitgeist · die Weltanschauung',
          xpReward: 50,
          estimatedMinutes: 5,
          icon: 'Feather',
          vocab: [
            { id: 'de-c2-v3', target: 'der Zeitgeist', article: 'der', native: pick(lang, { fa: 'روح زمانه', en: 'spirit of the age', zh: '时代精神' }), exampleTarget: 'Der Roman fängt den Zeitgeist präzise ein.', exampleNative: pick(lang, { fa: 'رمان روح زمانه را با دقت به تصویر می‌کشد.', en: 'The novel captures the zeitgeist precisely.', zh: '这部小说精准地捕捉了时代精神。' }) },
          ],
          exercises: [
            { id: `de-c2l3-e1-${lang}`, type: 'article-trainer', prompt: pick(lang, { fa: 'آرتیکل «Zeitgeist» چیست؟', en: 'Article for "Zeitgeist"?', zh: '“Zeitgeist” 的冠词是？' }), targetText: '___ Zeitgeist', audioText: 'der Zeitgeist', articleOptions: ['der', 'die', 'das'], correctArticle: 'der' },
          ],
        },
        {
          id: 'de-c2-l4',
          unitId: 'de-c2-2',
          title: pick(lang, { fa: 'استعاره و دقت در بیان', en: 'Precision & Rhetoric', zh: '修辞与精准表达' }),
          subtitle: 'unabdingbar · vielschichtig · nachhaltig',
          xpReward: 50,
          estimatedMinutes: 5,
          icon: 'Award',
          vocab: [
            { id: 'de-c2-v4', target: 'unabdingbar', native: pick(lang, { fa: 'ضروری و چشم‌پوشی‌ناپذیر', en: 'indispensable', zh: '不可或缺的' }), exampleTarget: 'Kritische Reflexion ist unabdingbar.', exampleNative: pick(lang, { fa: 'تفکر انتقادی ضروری است.', en: 'Critical reflection is indispensable.', zh: '批判性反思不可或缺。' }) },
          ],
          exercises: [
            { id: `de-c2l4-e1-${lang}`, type: 'multiple-choice', prompt: pick(lang, { fa: 'مترادف دقیق «unabdingbar» کدام است؟', en: 'Closest synonym to "unabdingbar"?', zh: '“unabdingbar” 的近义词是？' }), options: ['unerlässlich', 'überflüssig', 'zufällig'], correctIndex: 0 },
          ],
        },
      ],
    },
  ];
}

export const FA_TO_DE_COURSE: LanguagePairCourse = {
  id: 'fa->de',
  nativeLang: 'fa',
  targetLang: 'de',
  title: 'آلمانی جامع (A1 تا C2 — ۱۲ بخش / ۲۴ درس)',
  subtitle: 'دوره کامل CEFR با تمرین آرتیکل der/die/das، V2، Passiv، Konjunktiv I/II و اصطلاحات C2',
  units: boostCourseUnits(buildGermanUnits('fa'), 'fa', 'de', 7),
};

export const EN_TO_DE_COURSE: LanguagePairCourse = {
  id: 'en->de',
  nativeLang: 'en',
  targetLang: 'de',
  title: 'German Mastery (CEFR A1–C2 · 12 Units)',
  subtitle: 'Deep A1–C2 path with der/die/das trainers, cases, Konjunktiv I/II & C2 idioms',
  units: boostCourseUnits(buildGermanUnits('en'), 'en', 'de', 7),
};

export const ZH_TO_DE_COURSE: LanguagePairCourse = {
  id: 'zh->de',
  nativeLang: 'zh',
  targetLang: 'de',
  title: '德语全程进阶（A1–C2 · 12单元 / 24课）',
  subtitle: '覆盖词性冠词、变格、被动态、虚拟式 I/II 与母语级习语',
  units: boostCourseUnits(buildGermanUnits('zh'), 'zh', 'de', 7),
};
