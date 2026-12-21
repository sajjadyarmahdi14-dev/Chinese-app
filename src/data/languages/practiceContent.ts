import type { ActiveLanguageId, UILanguageId } from '../../types/app';

export type NonZhLanguageId = Exclude<ActiveLanguageId, 'zh'>;

type L = Record<UILanguageId, string>;

export interface PracticeFriendTurn {
  speaker: 'friend' | 'user';
  text: string;
  translit?: string;
  translation: L;
}

export interface PracticeFriend {
  id: string;
  name: string;
  city: string;
  level: string;
  emoji: string;
  accentColor: string;
  scenarioTitle: L;
  scenarioSubtitle: L;
  greeting: string;
  greetingTranslit?: string;
  greetingTranslation: L;
  turns: PracticeFriendTurn[];
  replyIdeas: { text: string; translit?: string; meaning: L }[];
}

export interface PracticeStoryLine {
  target: string;
  translit?: string;
  translation: L;
}

export interface PracticeStory {
  id: string;
  level: string;
  emoji: string;
  title: L;
  summary: L;
  lines: PracticeStoryLine[];
  vocab: { word: string; translit?: string; meaning: L }[];
  quiz: {
    question: L;
    options: L[];
    correctIndex: number;
  };
}

export interface PracticeGrammarCard {
  id: string;
  badge: string;
  title: L;
  summary: L;
  rule: L;
  examples: { target: string; translit?: string; meaning: L }[];
}

export interface PracticeLabItem {
  id: string;
  badge: string;
  title: string;
  subtitle?: string;
  detail: L;
  example: string;
  quizOptions?: string[];
  correctOption?: string;
}

export interface LanguagePracticePack {
  targetLang: NonZhLanguageId;
  ttsLang: string;
  friendsTitle: L;
  friendsSubtitle: L;
  labTabLabel: L;
  labTitle: L;
  labSubtitle: L;
  friends: PracticeFriend[];
  stories: PracticeStory[];
  grammar: PracticeGrammarCard[];
  labItems: PracticeLabItem[];
  aiStarterPrompts: { id: string; icon: string; title: L; starter: string; translation: L; goal: string }[];
}

export const PRACTICE_PACKS: Record<NonZhLanguageId, LanguagePracticePack> = {
  en: {
    targetLang: 'en',
    ttsLang: 'en-US',
    friendsTitle: { fa: 'با دوستان انگلیسی‌زبان چت کنید!', en: 'Chat with English Friends!', zh: '和英语朋友聊天！' },
    friendsSubtitle: {
      fa: 'پیام‌های صوتی طبیعی انگلیسی بشنوید و با یک لمس تمرین مکالمه کنید.',
      en: 'Hear natural English voice messages, practice speaking, or tap reply ideas anytime.',
      zh: '听地道英语语音，点击开口练习或使用回复提示。',
    },
    labTabLabel: { fa: 'اصطلاحات', en: 'Idioms Lab', zh: '短语与习语' },
    labTitle: { fa: 'آزمایشگاه افعال ترکیبی و اصطلاحات', en: 'Phrasal Verbs & Idioms Lab', zh: '短语动词与习语实验室' },
    labSubtitle: {
      fa: 'پرکاربردترین اصطلاحات انگلیسی روزمره با تلفظ و مثال.',
      en: 'Master high-frequency phrasal verbs and native idioms with audio.',
      zh: '掌握高频短语动词与地道习语。',
    },
    friends: [
      {
        id: 'en-maya',
        name: 'Maya',
        city: 'London',
        level: 'A1',
        emoji: '☕',
        accentColor: 'from-sky-500 to-blue-600',
        scenarioTitle: { fa: 'کافه و معرفی اول', en: 'Coffee Shop & First Chat', zh: '咖啡馆初次见面' },
        scenarioSubtitle: { fa: 'سفارش قهوه و احوال‌پرسی گرم', en: 'Ordering drinks & warm introductions', zh: '点饮料与热情问候' },
        greeting: 'Hey! Nice to meet you! Would you like coffee or tea?',
        greetingTranslation: { fa: 'سلام! از آشنایی خوشحالم! قهوه میل دارید یا چای؟', en: 'Hey! Nice to meet you! Would you like coffee or tea?', zh: '嗨！很高兴认识你！想喝咖啡还是茶？' },
        turns: [
          { speaker: 'friend', text: 'Hey! Nice to meet you! Would you like coffee or tea?', translation: { fa: 'سلام! از آشنایی خوشحالم! قهوه میل دارید یا چای؟', en: 'Hey! Nice to meet you! Would you like coffee or tea?', zh: '嗨！很高兴认识你！想喝咖啡还是茶？' } },
          { speaker: 'user', text: 'Nice to meet you, Maya! One hot tea, please.', translation: { fa: 'خوشبختم مایا! یک چای داغ لطفاً.', en: 'Nice to meet you, Maya! One hot tea, please.', zh: '很高兴认识你玛雅！请给我一杯热茶。' } },
          { speaker: 'friend', text: 'Coming right up! Are you visiting London for the first time?', translation: { fa: 'الان آماده می‌شود! اولین بار است که به لندن می‌آیید؟', en: 'Coming right up! Are you visiting London for the first time?', zh: '马上来！你是第一次来伦敦吗？' } },
        ],
        replyIdeas: [
          { text: 'One hot coffee, please!', meaning: { fa: 'لطفاً یک قهوه داغ!', en: 'One hot coffee, please!', zh: '请给我一杯热咖啡！' } },
          { text: 'Yes, it is my first trip here!', meaning: { fa: 'بله، اولین سفرم به اینجاست!', en: 'Yes, it is my first trip here!', zh: '是的，这是我第一次来这里！' } },
        ],
      },
      {
        id: 'en-liam',
        name: 'Liam',
        city: 'New York',
        level: 'A2',
        emoji: '✈️',
        accentColor: 'from-amber-500 to-orange-500',
        scenarioTitle: { fa: 'چک‌این فرودگاه', en: 'Airport Check-In', zh: '机场办理登机' },
        scenarioSubtitle: { fa: 'بلیط، گذرنامه و گیت پرواز', en: 'Tickets, passport, and boarding gate', zh: '机票、护照与登机口' },
        greeting: 'Hi there! May I see your passport and ticket, please?',
        greetingTranslation: { fa: 'سلام! می‌توانم گذرنامه و بلیطتان را ببینم؟', en: 'Hi there! May I see your passport and ticket, please?', zh: '你好！请出示您的护照和机票好吗？' },
        turns: [
          { speaker: 'friend', text: 'Hi there! May I see your passport and ticket, please?', translation: { fa: 'سلام! می‌توانم گذرنامه و بلیطتان را ببینم؟', en: 'Hi there! May I see your passport and ticket, please?', zh: '你好！请出示护照和机票。' } },
          { speaker: 'user', text: 'Sure, here you go. Where is boarding gate five?', translation: { fa: 'حتماً، بفرمایید. گیت پرواز پنج کجاست؟', en: 'Sure, here you go. Where is boarding gate five?', zh: '好的，给您。5号登机口在哪里？' } },
          { speaker: 'friend', text: 'Turn left after security. Have a safe flight!', translation: { fa: 'بعد از گیت بازرسی به چپ بپیچید. پرواز خوبی داشته باشید!', en: 'Turn left after security. Have a safe flight!', zh: '安检后左转，祝您旅途愉快！' } },
        ],
        replyIdeas: [
          { text: 'Here is my passport.', meaning: { fa: 'این گذرنامه من است.', en: 'Here is my passport.', zh: '这是我的护照。' } },
          { text: 'Thank you so much!', meaning: { fa: 'خیلی ممنونم!', en: 'Thank you so much!', zh: '非常感谢！' } },
        ],
      },
      {
        id: 'en-chloe',
        name: 'Chloe',
        city: 'Toronto',
        level: 'B1',
        emoji: '💼',
        accentColor: 'from-violet-500 to-purple-600',
        scenarioTitle: { fa: 'مصاحبه شغلی و معرفی مهارت', en: 'Job Interview Practice', zh: '求职面试练习' },
        scenarioSubtitle: { fa: 'معرفی تجربه کاری و نقاط قوت', en: 'Talking about strengths & goals', zh: '介绍经验与优势' },
        greeting: 'Welcome! Could you tell me a little about yourself?',
        greetingTranslation: { fa: 'خوش آمدید! می‌توانید کمی درباره خودتان بگویید؟', en: 'Welcome! Could you tell me a little about yourself?', zh: '欢迎！能简单介绍一下您自己吗？' },
        turns: [
          { speaker: 'friend', text: 'Welcome! Could you tell me a little about yourself?', translation: { fa: 'خوش آمدید! کمی درباره خودتان بگویید؟', en: 'Welcome! Could you tell me a little about yourself?', zh: '欢迎！能介绍一下自己吗？' } },
          { speaker: 'user', text: 'I love learning new skills and solving problems with a team.', translation: { fa: 'من یادگیری مهارت‌های جدید و حل مسئله در تیم را دوست دارم.', en: 'I love learning new skills and solving problems with a team.', zh: '我喜欢学习新技能并和团队一起解决问题。' } },
        ],
        replyIdeas: [
          { text: 'I am organized and love teamwork.', meaning: { fa: 'من منظم هستم و کار تیمی را دوست دارم.', en: 'I am organized and love teamwork.', zh: '我很有条理，喜欢团队合作。' } },
          { text: 'When is the project deadline?', meaning: { fa: 'مهلت تحویل پروژه کی است؟', en: 'When is the project deadline?', zh: '项目截止日期是什么时候？' } },
        ],
      },
      {
        id: 'en-sam',
        name: 'Sam',
        city: 'Sydney',
        level: 'B2–C1',
        emoji: '🌊',
        accentColor: 'from-emerald-500 to-teal-600',
        scenarioTitle: { fa: 'برنامه آخر هفته و اصطلاحات', en: 'Weekend Plans & Idioms', zh: '周末计划与习语' },
        scenarioSubtitle: { fa: 'مکالمه روان و طبیعی با دوستان', en: 'Casual fluent chats with idioms', zh: '自然流畅的日常聊天' },
        greeting: 'Hey! Let’s call it a day and grab dinner downtown!',
        greetingTranslation: { fa: 'سلام! بیایید برای امروز کار را تمام کنیم و برویم شام!', en: 'Hey! Let’s call it a day and grab dinner downtown!', zh: '嗨！今天就到这里，去市中心吃晚饭吧！' },
        turns: [
          { speaker: 'friend', text: 'Hey! Let’s call it a day and grab dinner downtown!', translation: { fa: 'بیایید امروز تمامش کنیم و برویم شام!', en: 'Let’s wrap up and get dinner!', zh: '今天先收工去吃饭吧！' } },
          { speaker: 'user', text: 'That makes total sense! Count me in.', translation: { fa: 'کاملاً منطقی است! روی من حساب کن.', en: 'That makes total sense! Count me in.', zh: '太合理了！算我一个。' } },
        ],
        replyIdeas: [
          { text: 'Sounds great, no worries!', meaning: { fa: 'عالیه، مشکلی نیست!', en: 'Sounds great, no worries!', zh: '听起来很棒，没问题！' } },
          { text: 'Glad we are on the same page.', meaning: { fa: 'خوشحالم هم‌نظریم.', en: 'Glad we are on the same page.', zh: '很高兴我们达成共识。' } },
        ],
      },
    ],
    stories: [
      {
        id: 'en-st-1',
        level: 'A1',
        emoji: '☕',
        title: { fa: 'صبح بارانی در لندن', en: 'A Rainy Morning in London', zh: '伦敦的雨天早晨' },
        summary: { fa: 'داستان کوتاه درباره سفارش قهوه در یک کافه دنج.', en: 'A short cafe story about ordering your first warm drink.', zh: '在温馨咖啡馆点第一杯热饮的小故事。' },
        lines: [
          { target: 'It is raining outside, so Sara enters a cozy cafe.', translation: { fa: 'بیرون باران می‌بارد، پس سارا وارد یک کافه دنج می‌شود.', en: 'It is raining outside, so Sara enters a cozy cafe.', zh: '外面在下雨，萨拉走进一家舒适的咖啡馆。' } },
          { target: '"Excuse me, one hot coffee and a croissant, please."', translation: { fa: '«ببخشید، لطفاً یک قهوه داغ و یک کروسان.»', en: '"Excuse me, one hot coffee and a croissant, please."', zh: '“打扰一下，请给我一杯热咖啡和一个羊角面包。”' } },
          { target: 'The barista smiles and says, "Coming right up!"', translation: { fa: 'باریستا لبخند می‌زند و می‌گوید: «الان آماده می‌شود!»', en: 'The barista smiles and says, "Coming right up!"', zh: '咖啡师微笑着说：“马上就好！”' } },
        ],
        vocab: [
          { word: 'cozy', meaning: { fa: 'دنج و گرم', en: 'warm & comfortable', zh: '温馨舒适' } },
          { word: 'barista', meaning: { fa: 'باریستا / قهوه‌ساز', en: 'coffee maker', zh: '咖啡师' } },
        ],
        quiz: {
          question: { fa: 'سارا چه چیزی سفارش داد؟', en: 'What did Sara order?', zh: '萨拉点了什么？' },
          options: [
            { fa: 'چای سرد', en: 'Cold tea', zh: '冰茶' },
            { fa: 'قهوه داغ و کروسان', en: 'Hot coffee and a croissant', zh: '热咖啡和羊角面包' },
            { fa: 'سوپ', en: 'Soup', zh: '汤' },
          ],
          correctIndex: 1,
        },
      },
      {
        id: 'en-st-2',
        level: 'A2–B1',
        emoji: '🚂',
        title: { fa: 'قطار گم‌شده', en: 'The Last Train', zh: '最后一班火车' },
        summary: { fa: 'پرسیدن مسیر در ایستگاه شلوغ.', en: 'Asking directions quickly at a busy station.', zh: '在繁忙车站快速问路。' },
        lines: [
          { target: 'Liam checks his schedule. The train leaves in ten minutes!', translation: { fa: 'لیام برنامه‌اش را چک می‌کند. قطار ده دقیقه دیگر حرکت می‌کند!', en: 'Liam checks his schedule. The train leaves in ten minutes!', zh: '利亚姆看了一下日程表，火车十分钟后就开了！' } },
          { target: 'He asks a guard, "Where is platform four?"', translation: { fa: 'او از نگهبان می‌پرسد: «سکوی چهار کجاست؟»', en: 'He asks a guard, "Where is platform four?"', zh: '他问工作人员：“4号站台在哪里？”' } },
          { target: '"Go straight ahead and turn left. You will make it!"', translation: { fa: '«مستقیم برو و به چپ بپیچ. می‌رسی!»', en: '"Go straight ahead and turn left. You will make it!"', zh: '“直走再左转，你来得及！”' } },
        ],
        vocab: [
          { word: 'schedule', meaning: { fa: 'برنامه زمانی', en: 'timetable', zh: '日程表' } },
          { word: 'make it', meaning: { fa: 'به‌موقع رسیدن', en: 'arrive in time', zh: '赶上' } },
        ],
        quiz: {
          question: { fa: 'لیام چند دقیقه وقت دارد؟', en: 'How many minutes does Liam have?', zh: '利亚姆还有几分钟？' },
          options: [
            { fa: 'پنج دقیقه', en: 'Five minutes', zh: '5分钟' },
            { fa: 'ده دقیقه', en: 'Ten minutes', zh: '10分钟' },
            { fa: 'سی دقیقه', en: 'Thirty minutes', zh: '30分钟' },
          ],
          correctIndex: 1,
        },
      },
      {
        id: 'en-st-3',
        level: 'B2',
        emoji: '🌟',
        title: { fa: 'یک ارائه بی‌دردسر', en: 'Piece of Cake', zh: '小菜一碟' },
        summary: { fa: 'داستان کوتاه درباره موفقیت با کمک اصطلاحات واقعی.', en: 'Using natural idioms during a big presentation.', zh: '在演讲中使用地道英语习语。' },
        lines: [
          { target: 'Before the meeting, Maya said, "Break a leg!"', translation: { fa: 'قبل از جلسه، مایا گفت: «موفق باشی!»', en: 'Before the meeting, Maya said, "Break a leg!"', zh: '会议开始前，玛雅说：“祝你好运！”' } },
          { target: 'The team was on the same page, so the talk felt like a piece of cake.', translation: { fa: 'تیم هم‌نظر بود، پس ارائه مثل آب خوردن گذشت.', en: 'Everyone agreed, so the talk felt very easy.', zh: '团队达成共识，演讲进行得非常轻松。' } },
        ],
        vocab: [
          { word: 'break a leg', meaning: { fa: 'موفق باشی', en: 'good luck', zh: '祝你好运' } },
          { word: 'piece of cake', meaning: { fa: 'بسیار آسان', en: 'very easy', zh: '小菜一碟' } },
        ],
        quiz: {
          question: { fa: '«Break a leg» یعنی چه؟', en: 'What does "Break a leg" mean?', zh: '“Break a leg” 是什么意思？' },
          options: [
            { fa: 'موفق باشی', en: 'Good luck', zh: '祝你好运' },
            { fa: 'آهسته‌تر', en: 'Slow down', zh: '慢一点' },
            { fa: 'دیر شد', en: 'Too late', zh: '太晚了' },
          ],
          correctIndex: 0,
        },
      },
    ],
    grammar: [
      {
        id: 'en-g1',
        badge: 'A1',
        title: { fa: 'حروف اضافه زمان و مکان (in / on / at)', en: 'Prepositions: in / on / at', zh: '介词 in / on / at' },
        summary: { fa: 'قانون هرم طلایی: از بزرگ‌ترین به کوچک‌ترین.', en: 'Golden pyramid: big → specific.', zh: '记忆口诀：大范围用 in，日期用 on，精确点用 at。' },
        rule: { fa: 'in (ماه/سال/شهر) · on (روز/تاریخ/سطح) · at (ساعت/نقطه دقیق)', en: 'in (months/years/cities) · on (days/dates/surfaces) · at (times/exact points)', zh: 'in（年月城市）· on（星期日期表面）· at（时刻具体点）' },
        examples: [
          { target: 'at 8:00 AM / at the station', meaning: { fa: 'ساعت ۸ صبح / در ایستگاه', en: 'exact time & place', zh: '在早上8点 / 在车站' } },
          { target: 'on Monday / on the table', meaning: { fa: 'روز دوشنبه / روی میز', en: 'day & surface', zh: '在周一 / 在桌上' } },
          { target: 'in London / in 2026', meaning: { fa: 'در لندن / در سال ۲۰۲۶', en: 'city & year', zh: '在伦敦 / 在2026年' } },
        ],
      },
      {
        id: 'en-g2',
        badge: 'A1–A2',
        title: { fa: 'حروف تعریف (a / an / the)', en: 'Articles: a / an / the', zh: '冠词 a / an / the' },
        summary: { fa: 'تفاوت اسم ناشناخته با اسم مشخص.', en: 'General mention vs specific item.', zh: '泛指用 a/an，特指用 the。' },
        rule: { fa: 'a + صامت · an + صدای مصوت · the = مشخص و شناخته‌شده', en: 'a + consonant sound · an + vowel sound · the = specific', zh: 'a+辅音音素 · an+元音音素 · the=特指双方都知道' },
        examples: [
          { target: 'a cup of tea · an apple', meaning: { fa: 'یک فنجان چای · یک سیب', en: 'first mention', zh: '一杯茶 · 一个苹果' } },
          { target: 'The tea is hot.', meaning: { fa: 'همان چای داغ است.', en: 'specific tea we mentioned', zh: '那杯茶很热。' } },
        ],
      },
      {
        id: 'en-g3',
        badge: 'B1',
        title: { fa: 'زمان‌ها: حال ساده در برابر حال استمراری', en: 'Present Simple vs Continuous', zh: '一般现在时 vs 现在进行时' },
        summary: { fa: 'عادت‌های همیشگی vs کاری که همین الان در حال انجام است.', en: 'Habits vs actions happening right now.', zh: '习惯规律 vs 此刻正在发生。' },
        rule: { fa: 'I drink (همیشه) · I am drinking (همین الان)', en: 'I work (routine) · I am working (right now)', zh: 'I work（经常）· I am working（正在）' },
        examples: [
          { target: 'She drinks tea every morning.', meaning: { fa: 'او هر صبح چای می‌نوشد.', en: 'daily habit', zh: '她每天早上喝茶。' } },
          { target: 'She is drinking tea right now.', meaning: { fa: 'او همین الان در حال چای نوشیدن است.', en: 'in progress now', zh: '她现在正在喝茶。' } },
        ],
      },
    ],
    labItems: [
      { id: 'en-lab-1', badge: 'Phrasal', title: 'follow up', detail: { fa: 'پیگیری کردن یک پیام یا کار', en: 'Check back on a message or task', zh: '跟进某事' }, example: 'I will follow up next Monday.', quizOptions: ['Follow up', 'Give up', 'Look out'], correctOption: 'Follow up' },
      { id: 'en-lab-2', badge: 'Idiom', title: 'piece of cake', detail: { fa: 'خیلی آسان (مثل آب خوردن)', en: 'Something extremely easy', zh: '小菜一碟' }, example: 'That quiz was a piece of cake!', quizOptions: ['Piece of cake', 'Break a leg', 'Call it a day'], correctOption: 'Piece of cake' },
      { id: 'en-lab-3', badge: 'Idiom', title: 'break a leg', detail: { fa: 'آرزوی موفقیت (مخصوصاً قبل از اجرا یا مصاحبه)', en: 'Good luck before a performance or interview', zh: '祝你好运' }, example: 'Break a leg today!', quizOptions: ['Break a leg', 'No worries', 'Try on'], correctOption: 'Break a leg' },
      { id: 'en-lab-4', badge: 'Phrasal', title: 'try on', detail: { fa: 'پرو کردن لباس', en: 'Put on clothes to check the size', zh: '试穿' }, example: 'Can I try this jacket on?', quizOptions: ['Try on', 'Call off', 'Run out'], correctOption: 'Try on' },
    ],
    aiStarterPrompts: [
      { id: 'en-ai-1', icon: '☕', title: { fa: 'سفارش در کافه', en: 'Coffee Shop', zh: '咖啡馆' }, starter: 'Hi! Welcome to our cafe. What can I get for you today?', translation: { fa: 'سلام! به کافه ما خوش آمدید. امروز چه میل دارید؟', en: 'Hi! Welcome to our cafe.', zh: '嗨！欢迎来到我们的咖啡馆。' }, goal: 'You are a friendly London barista practicing everyday English ordering.' },
      { id: 'en-ai-2', icon: '💼', title: { fa: 'مصاحبه کاری', en: 'Job Interview', zh: '工作面试' }, starter: 'Hello! Tell me about one project you are proud of.', translation: { fa: 'سلام! درباره یک پروژه که به آن افتخار می‌کنید بگویید.', en: 'Tell me about a project you are proud of.', zh: '请介绍一个让你自豪的项目。' }, goal: 'You are a supportive English interview coach giving gentle grammar tips.' },
    ],
  },

  de: {
    targetLang: 'de',
    ttsLang: 'de-DE',
    friendsTitle: { fa: 'با دوستان آلمانی‌زبان چت کنید!', en: 'Chat with German Friends!', zh: '和德语朋友聊天！' },
    friendsSubtitle: {
      fa: 'مکالمه واقعی با آلمانی‌زبانان برلین، مونیخ و وین همراه با آرتیکل‌های der/die/das.',
      en: 'Hear natural German voice messages with color-coded der/die/das tips.',
      zh: '体验柏林、慕尼黑与维也纳朋友的自然德语对话。',
    },
    labTabLabel: { fa: 'آرتیکل‌ها', en: 'der / die / das', zh: '冠词实验室' },
    labTitle: { fa: 'آزمایشگاه آرتیکل‌های der / die / das', en: 'German Article Gender Lab', zh: '德语 der/die/das 冠词练习' },
    labSubtitle: {
      fa: 'ترفندهای پسوندها و تمرین سریع جنسیت اسم‌ها در آلمانی.',
      en: 'Quick suffix tricks and instant drills for masculine, feminine & neuter nouns.',
      zh: '通过后缀规律快速掌握德语名词性属。',
    },
    friends: [
      {
        id: 'de-lukas',
        name: 'Lukas',
        city: 'Berlin',
        level: 'A1',
        emoji: '☕',
        accentColor: 'from-amber-500 to-orange-500',
        scenarioTitle: { fa: 'کافه و نانوایی در برلین', en: 'Berlin Café & Bakery', zh: '柏林咖啡馆' },
        scenarioSubtitle: { fa: 'سفارش قهوه و معرفی اول', en: 'Ordering coffee & greetings', zh: '点咖啡与自我介绍' },
        greeting: 'Hallo! Ich bin Lukas. Möchtest du einen Kaffee oder Tee?',
        greetingTranslation: { fa: 'سلام! من لوکاس هستم. قهوه می‌خواهی یا چای؟', en: 'Hi! I am Lukas. Would you like coffee or tea?', zh: '你好！我是卢卡斯。你想喝咖啡还是茶？' },
        turns: [
          { speaker: 'friend', text: 'Hallo! Ich bin Lukas. Möchtest du einen Kaffee oder Tee?', translation: { fa: 'سلام! من لوکاس هستم. قهوه می‌خواهی یا چای؟', en: 'Hi! I am Lukas. Coffee or tea?', zh: '你好！我是卢卡斯。咖啡还是茶？' } },
          { speaker: 'user', text: 'Hallo Lukas! Einen Kaffee mit Milch, bitte.', translation: { fa: 'سلام لوکاس! لطفاً یک قهوه با شیر.', en: 'Hi Lukas! A coffee with milk, please.', zh: '你好卢卡斯！请给我一杯加奶咖啡。' } },
        ],
        replyIdeas: [
          { text: 'Ein Glas Wasser, bitte.', meaning: { fa: 'یک لیوان آب لطفاً.', en: 'A glass of water, please.', zh: '请给我一杯水。' } },
          { text: 'Danke schön!', meaning: { fa: 'خیلی ممنون!', en: 'Thank you very much!', zh: '非常感谢！' } },
        ],
      },
      {
        id: 'de-hannah',
        name: 'Hannah',
        city: 'Munich',
        level: 'A2',
        emoji: '🚆',
        accentColor: 'from-sky-500 to-blue-600',
        scenarioTitle: { fa: 'ایستگاه قطار و مترو', en: 'Train & U-Bahn', zh: '火车与地铁' },
        scenarioSubtitle: { fa: 'پرسیدن مسیر و ساعت حرکت', en: 'Directions & departure times', zh: '问路与发车时间' },
        greeting: 'Entschuldigung, weißt du, wann der Zug abfährt?',
        greetingTranslation: { fa: 'ببخشید، می‌دانی قطار کی حرکت می‌کند؟', en: 'Excuse me, do you know when the train leaves?', zh: '打扰一下，你知道火车几点开吗？' },
        turns: [
          { speaker: 'friend', text: 'Entschuldigung, weißt du, wann der Zug abfährt?', translation: { fa: 'ببخشید، قطار کی حرکت می‌کند؟', en: 'When does the train leave?', zh: '火车什么时候开？' } },
          { speaker: 'user', text: 'Der Zug fährt um zehn Uhr ab.', translation: { fa: 'قطار ساعت ده حرکت می‌کند.', en: 'The train leaves at ten o’clock.', zh: '火车十点发车。' } },
        ],
        replyIdeas: [
          { text: 'Um zehn Uhr, glaube ich.', meaning: { fa: 'فکر کنم ساعت ده.', en: 'At ten o’clock, I think.', zh: '我想是十点。' } },
          { text: 'Immer geradeaus!', meaning: { fa: 'مستقیم جلو بروید!', en: 'Straight ahead!', zh: '一直直走！' } },
        ],
      },
      {
        id: 'de-jonas',
        name: 'Jonas',
        city: 'Hamburg',
        level: 'B1',
        emoji: '💼',
        accentColor: 'from-emerald-500 to-teal-600',
        scenarioTitle: { fa: 'دانشگاه و کار', en: 'Uni & Work', zh: '大学与工作' },
        scenarioSubtitle: { fa: 'جملات پیرو با weil و obwohl', en: 'Subordinate clauses with weil', zh: '练习 weil 从句语序' },
        greeting: 'Warum lernst du gerade Deutsch?',
        greetingTranslation: { fa: 'چرا الان داری آلمانی یاد می‌گیری؟', en: 'Why are you learning German right now?', zh: '你为什么现在在学德语？' },
        turns: [
          { speaker: 'friend', text: 'Warum lernst du gerade Deutsch?', translation: { fa: 'چرا آلمانی یاد می‌گیری؟', en: 'Why are you learning German?', zh: '你为什么学德语？' } },
          { speaker: 'user', text: 'Ich lerne Deutsch, weil ich in Berlin studieren möchte.', translation: { fa: 'آلمانی می‌خوانم چون می‌خواهم در برلین درس بخوانم.', en: 'Because I want to study in Berlin.', zh: '因为我想去柏林留学。' } },
        ],
        replyIdeas: [
          { text: 'Weil ich die Sprache mag!', meaning: { fa: 'چون این زبان را دوست دارم!', en: 'Because I like the language!', zh: '因为我喜欢这门语言！' } },
        ],
      },
      {
        id: 'de-mia',
        name: 'Mia',
        city: 'Vienna',
        level: 'B2–C1',
        emoji: '🎭',
        accentColor: 'from-violet-500 to-purple-600',
        scenarioTitle: { fa: 'فرهنگ، کافه‌های وین و Konjunktiv II', en: 'Culture & Polite Requests', zh: '维也纳文化与礼貌表达' },
        scenarioSubtitle: { fa: 'دعوت‌ها و بحث‌های طبیعی', en: 'Natural polite B2–C1 expressions', zh: '地道虚拟式礼貌表达' },
        greeting: 'Hättest du Lust, am Wochenende ins Museum zu gehen?',
        greetingTranslation: { fa: 'دوست داری آخر هفته برویم موزه؟', en: 'Would you feel like going to the museum this weekend?', zh: '周末想去博物馆吗？' },
        turns: [
          { speaker: 'friend', text: 'Hättest du Lust, am Wochenende ins Museum zu gehen?', translation: { fa: 'آخر هفته برویم موزه؟', en: 'Want to go to the museum?', zh: '周末去博物馆吗？' } },
          { speaker: 'user', text: 'Sehr gern! Das wäre eine tolle Idee.', translation: { fa: 'با کمال میل! ایده فوق‌العاده‌ای است.', en: 'Gladly! That would be a great idea.', zh: '非常乐意！真是个好主意。' } },
        ],
        replyIdeas: [
          { text: 'Das wäre wunderbar!', meaning: { fa: 'فوق‌العاده خواهد بود!', en: 'That would be wonderful!', zh: '那太棒了！' } },
        ],
      },
    ],
    stories: [
      {
        id: 'de-st-1',
        level: 'A1',
        emoji: '🥨',
        title: { fa: 'صبحانه در نانوایی', en: 'Morning at the Bakery', zh: '面包店的早晨' },
        summary: { fa: 'سفارش نان و قهوه با آرتیکل‌های درست.', en: 'Ordering fresh bread and coffee using der/die/das.', zh: '用正确冠词点面包和咖啡。' },
        lines: [
          { target: 'Guten Morgen! Ich hätte gern ein Brot und die Milch.', translation: { fa: 'صبح بخیر! یک نان و شیر می‌خواهم.', en: 'Good morning! I would like a loaf of bread and the milk.', zh: '早上好！我想要一个面包和牛奶。' } },
          { target: 'Der Kaffee ist heute sehr frisch!', translation: { fa: 'قهوه امروز خیلی تازه است!', en: 'The coffee is very fresh today!', zh: '今天的咖啡很新鲜！' } },
        ],
        vocab: [
          { word: 'der Kaffee', meaning: { fa: 'قهوه (مذکر)', en: 'coffee (masc.)', zh: '咖啡（阳性）' } },
          { word: 'die Milch', meaning: { fa: 'شیر (مؤنث)', en: 'milk (fem.)', zh: '牛奶（阴性）' } },
        ],
        quiz: {
          question: { fa: 'آرتیکل درست «Milch» کدام است؟', en: 'Correct article for Milch?', zh: 'Milch 的正确冠词？' },
          options: [{ fa: 'der', en: 'der', zh: 'der' }, { fa: 'die', en: 'die', zh: 'die' }, { fa: 'das', en: 'das', zh: 'das' }],
          correctIndex: 1,
        },
      },
      {
        id: 'de-st-2',
        level: 'B1',
        emoji: '🌧️',
        title: { fa: 'پیاده‌روی زیر باران', en: 'Walk in the Rain', zh: '雨中散步' },
        summary: { fa: 'تمرین جملات پیرو با obwohl و weil.', en: 'Practicing subordinate clauses with weil and obwohl.', zh: '练习 obwohl 与 weil 句末动词。' },
        lines: [
          { target: 'Obwohl es regnet, geht Jonas spazieren.', translation: { fa: 'با وجود اینکه باران می‌بارد، یوناس به پیاده‌روی می‌رود.', en: 'Although it rains, Jonas goes for a walk.', zh: '尽管在下雨，乔纳斯还是去散步。' } },
          { target: 'Er liebt die Luft, weil sie so klar ist.', translation: { fa: 'او هوا را دوست دارد چون خیلی تمیز است.', en: 'He loves the air because it is so clear.', zh: '他喜欢这空气，因为它很清新。' } },
        ],
        vocab: [
          { word: 'obwohl', meaning: { fa: 'با وجود اینکه', en: 'although', zh: '尽管' } },
          { word: 'spazieren gehen', meaning: { fa: 'پیاده‌روی کردن', en: 'to go for a walk', zh: '散步' } },
        ],
        quiz: {
          question: { fa: 'در جمله با weil فعل کجا قرار می‌گیرد؟', en: 'Where does the verb go in a weil clause?', zh: 'weil 从句中动词在哪里？' },
          options: [{ fa: 'جایگاه اول', en: 'Position 1', zh: '第一位' }, { fa: 'آخر جمله', en: 'End of the clause', zh: '句末' }, { fa: 'وسط جمله', en: 'Before subject', zh: '主语前' }],
          correctIndex: 1,
        },
      },
    ],
    grammar: [
      {
        id: 'de-g1',
        badge: 'A1',
        title: { fa: 'قانون V2 (جایگاه دوم فعل)', en: 'The V2 Verb Rule', zh: 'V2 动词第二位规则' },
        summary: { fa: 'در جملات خبری آلمانی فعل صرف‌شده همیشه نفر دوم است!', en: 'The conjugated verb always sits in slot 2.', zh: '陈述句中变位动词永远在第二位。' },
        rule: { fa: 'Heute [lerne] ich Deutsch. (نه: Heute ich lerne!)', en: 'Time/Place + [VERB] + Subject + Rest', zh: '时间/地点 + [动词] + 主语 + 其他' },
        examples: [
          { target: 'Ich wohne in Berlin.', meaning: { fa: 'من در برلین زندگی می‌کنم.', en: 'I live in Berlin.', zh: '我住在柏林。' } },
          { target: 'Morgen fahre ich nach München.', meaning: { fa: 'فردا به مونیخ می‌روم.', en: 'Tomorrow I go to Munich.', zh: '明天我去慕尼黑。' } },
        ],
      },
      {
        id: 'de-g2',
        badge: 'A1–A2',
        title: { fa: 'آرتیکل‌های der / die / das', en: 'Gender Suffix Tricks', zh: '名词性属后缀规律' },
        summary: { fa: 'رنگ‌بندی: آبی (der)، قرمز (die)، سبز (das).', en: 'Blue = der, Red = die, Green = das.', zh: '蓝色阳性 der，红色阴性 die，绿色中性 das。' },
        rule: { fa: '-ung / -heit / -keit / -tion → همیشه die · -chen / -lein → همیشه das', en: '-ung/-heit/-tion → die · -chen/-lein → das', zh: '-ung/-heit/-tion → die · -chen/-lein → das' },
        examples: [
          { target: 'die Zeitung · die Freiheit', meaning: { fa: 'روزنامه · آزادی (مؤنث)', en: 'always feminine', zh: '都是阴性' } },
          { target: 'das Mädchen · das Brötchen', meaning: { fa: 'دختر · نان کوچک (خنثی)', en: 'always neuter', zh: '都是中性' } },
        ],
      },
      {
        id: 'de-g3',
        badge: 'B2',
        title: { fa: 'Konjunktiv II (درخواست مؤدبانه)', en: 'Polite Konjunktiv II', zh: '虚拟式 II 礼貌请求' },
        summary: { fa: 'برای مؤدبانه‌تر شدن درخواست‌ها و آرزوها.', en: 'Use wäre, hätte, könnte for polite German.', zh: '用 wäre/hätte/könnte 让表达更委婉。' },
        rule: { fa: 'Ich hätte gern... / Könnten Sie mir helfen?', en: 'I would like... / Could you help me?', zh: '我想要…… / 您能帮我吗？' },
        examples: [
          { target: 'Ich hätte gern einen Tee.', meaning: { fa: 'لطفاً یک چای می‌خواهم.', en: 'I would like a tea.', zh: '我想要一杯茶。' } },
        ],
      },
    ],
    labItems: [
      { id: 'de-lab-1', badge: 'Masc', title: '___ Tisch', subtitle: 'table', detail: { fa: 'der Tisch (مذکر — آبی)', en: 'der Tisch (masculine)', zh: 'der Tisch（阳性）' }, example: 'Der Tisch ist groß.', quizOptions: ['der', 'die', 'das'], correctOption: 'der' },
      { id: 'de-lab-2', badge: 'Fem', title: '___ Zeitung', subtitle: 'newspaper (-ung)', detail: { fa: 'پسوند -ung همیشه die است!', en: '-ung nouns are always die!', zh: '-ung 结尾永远是 die！' }, example: 'Die Zeitung liegt hier.', quizOptions: ['der', 'die', 'das'], correctOption: 'die' },
      { id: 'de-lab-3', badge: 'Neuter', title: '___ Wasser', subtitle: 'water', detail: { fa: 'das Wasser (خنثی — سبز)', en: 'das Wasser (neuter)', zh: 'das Wasser（中性）' }, example: 'Das Wasser ist kalt.', quizOptions: ['der', 'die', 'das'], correctOption: 'das' },
      { id: 'de-lab-4', badge: 'Neuter', title: '___ Mädchen', subtitle: 'girl (-chen)', detail: { fa: 'پسوند -chen همیشه das است!', en: '-chen diminutives are always das!', zh: '-chen 结尾永远是 das！' }, example: 'Das Mädchen liest.', quizOptions: ['der', 'die', 'das'], correctOption: 'das' },
    ],
    aiStarterPrompts: [
      { id: 'de-ai-1', icon: '☕', title: { fa: 'کافه برلین', en: 'Berlin Café', zh: '柏林咖啡馆' }, starter: 'Hallo! Willkommen im Café. Was darf ich dir bringen?', translation: { fa: 'سلام! خوش آمدی، چه بیاورم؟', en: 'Welcome! What can I bring you?', zh: '欢迎！我能为您拿点什么？' }, goal: 'You are a friendly German barista helping practice der/die/das and V2.' },
      { id: 'de-ai-2', icon: '🚆', title: { fa: 'سفر با قطار', en: 'Train Trip', zh: '火车旅行' }, starter: 'Entschuldigung, wohin möchtest du heute fahren?', translation: { fa: 'ببخشید، امروز کجا می‌خواهی بروی؟', en: 'Where would you like to travel today?', zh: '您今天想去哪里？' }, goal: 'You are a helpful German travel buddy practicing A2–B1 conversation.' },
    ],
  },

  fr: {
    targetLang: 'fr',
    ttsLang: 'fr-FR',
    friendsTitle: { fa: 'با دوستان فرانسوی‌زبان چت کنید!', en: 'Chat with French Friends!', zh: '和法语朋友聊天！' },
    friendsSubtitle: {
      fa: 'مکالمه صوتی با دوستان پاریس، لیون و مونترآل با تمرین le/la/les و لیزون.',
      en: 'Hear natural French messages with le/la/les gender hints and liaison tips.',
      zh: '与巴黎、里昂和蒙特利尔的朋友自然练习法语。',
    },
    labTabLabel: { fa: 'آرتیکل و آوا', en: 'le / la & Sounds', zh: '冠词与发音' },
    labTitle: { fa: 'آزمایشگاه آرتیکل‌های le / la / les و تلفظ', en: 'French Articles & Sound Lab', zh: '法语冠词与发音实验室' },
    labSubtitle: {
      fa: 'تشخیص سریع جنسیت اسم‌ها و حروف صامت/خیشومی فرانسوی.',
      en: 'Quick gender drills plus nasal vowel & silent ending tips.',
      zh: '快速训练法语阴阳性与鼻元音、连诵。',
    },
    friends: [
      {
        id: 'fr-camille',
        name: 'Camille',
        city: 'Paris',
        level: 'A1',
        emoji: '🥐',
        accentColor: 'from-sky-500 to-indigo-600',
        scenarioTitle: { fa: 'نانوایی و کافه پاریس', en: 'Paris Boulangerie', zh: '巴黎面包店' },
        scenarioSubtitle: { fa: 'سفارش کروسان و باگت تازه', en: 'Ordering croissants & coffee', zh: '点羊角面包和咖啡' },
        greeting: 'Bonjour ! Tu veux un café ou un croissant ?',
        greetingTranslation: { fa: 'سلام! قهوه می‌خواهی یا کروسان؟', en: 'Hello! Would you like a coffee or a croissant?', zh: '你好！想喝咖啡还是吃羊角面包？' },
        turns: [
          { speaker: 'friend', text: 'Bonjour ! Tu veux un café ou un croissant ?', translation: { fa: 'سلام! قهوه می‌خواهی یا کروسان؟', en: 'Coffee or croissant?', zh: '咖啡还是羊角面包？' } },
          { speaker: 'user', text: "Un café et une baguette, s'il te plaît !", translation: { fa: 'لطفاً یک قهوه و یک باگت!', en: 'One coffee and a baguette, please!', zh: '请给我一杯咖啡和一根法棍！' } },
        ],
        replyIdeas: [
          { text: "Un café, s'il vous plaît.", meaning: { fa: 'لطفاً یک قهوه.', en: 'One coffee, please.', zh: '请给我一杯咖啡。' } },
          { text: 'Merci beaucoup !', meaning: { fa: 'خیلی ممنون!', en: 'Thank you very much!', zh: '非常感谢！' } },
        ],
      },
      {
        id: 'fr-theo',
        name: 'Théo',
        city: 'Lyon',
        level: 'A2',
        emoji: '🚇',
        accentColor: 'from-emerald-500 to-teal-600',
        scenarioTitle: { fa: 'مترو و مسیر در لیون', en: 'Métro & Directions', zh: '里昂地铁与问路' },
        scenarioSubtitle: { fa: 'پرسیدن مسیر ایستگاه', en: 'Finding stations & lines', zh: '问路与地铁线路' },
        greeting: 'Excuse-moi, la station de métro est loin d’ici ?',
        greetingTranslation: { fa: 'ببخشید، ایستگاه مترو از اینجا دور است؟', en: 'Excuse me, is the metro station far from here?', zh: '打扰一下，地铁站离这儿远吗？' },
        turns: [
          { speaker: 'friend', text: 'Excuse-moi, la station de métro est loin d’ici ?', translation: { fa: 'ایستگاه مترو دور است؟', en: 'Is the metro far?', zh: '地铁站远吗？' } },
          { speaker: 'user', text: 'Non, va tout droit et tourne à gauche.', translation: { fa: 'نه، مستقیم برو و به چپ بپیچ.', en: 'No, go straight and turn left.', zh: '不远，直走再左转。' } },
        ],
        replyIdeas: [
          { text: 'C’est juste à gauche !', meaning: { fa: 'درست سمت چپ است!', en: 'It is right on the left!', zh: '就在左边！' } },
        ],
      },
      {
        id: 'fr-lea',
        name: 'Léa',
        city: 'Marseille',
        level: 'B1',
        emoji: '☀️',
        accentColor: 'from-amber-500 to-orange-500',
        scenarioTitle: { fa: 'برنامه‌های تابستان و Imparfait', en: 'Summer Memories', zh: '夏日回忆' },
        scenarioSubtitle: { fa: 'گفتگو درباره سفر و خاطرات', en: 'Past stories & opinions', zh: '用过去时聊旅行' },
        greeting: 'Qu’est-ce que tu as fait le week-end dernier ?',
        greetingTranslation: { fa: 'آخر هفته گذشته چه کار کردی؟', en: 'What did you do last weekend?', zh: '你上周末做了什么？' },
        turns: [
          { speaker: 'friend', text: 'Qu’est-ce que tu as fait le week-end dernier ?', translation: { fa: 'آخر هفته گذشته چه کردی؟', en: 'What did you do?', zh: '你做了什么？' } },
          { speaker: 'user', text: 'J’ai visité un musée et il faisait très beau.', translation: { fa: 'از یک موزه دیدن کردم و هوا خیلی خوب بود.', en: 'I visited a museum and the weather was lovely.', zh: '我参观了博物馆，天气很好。' } },
        ],
        replyIdeas: [
          { text: 'C’était vraiment génial !', meaning: { fa: 'واقعاً عالی بود!', en: 'It was really awesome!', zh: '真的很棒！' } },
        ],
      },
      {
        id: 'fr-hugo',
        name: 'Hugo',
        city: 'Montréal',
        level: 'B2–C1',
        emoji: '🍁',
        accentColor: 'from-violet-500 to-purple-600',
        scenarioTitle: { fa: 'بحث و Subjonctif', en: 'Debate & Subjonctif', zh: '讨论与虚拟式' },
        scenarioSubtitle: { fa: 'بیان دیدگاه و پیشنهادهای پیشرفته', en: 'Nuanced opinions & polite debates', zh: '表达观点与高级句式' },
        greeting: 'Il faut que nous trouvions une solution ensemble.',
        greetingTranslation: { fa: 'باید با هم یک راه‌حل پیدا کنیم.', en: 'We must find a solution together.', zh: '我们必须一起找到解决办法。' },
        turns: [
          { speaker: 'friend', text: 'Il faut que nous trouvions une solution ensemble.', translation: { fa: 'باید با هم راه‌حلی پیدا کنیم.', en: 'We must find a solution together.', zh: '我们要一起找办法。' } },
          { speaker: 'user', text: 'Je suis tout à fait d’accord avec toi.', translation: { fa: 'کاملاً با تو موافقم.', en: 'I completely agree with you.', zh: '我完全同意你的看法。' } },
        ],
        replyIdeas: [
          { text: 'Bien que ce soit difficile, on va réussir.', meaning: { fa: 'هرچند سخت است، موفق می‌شویم.', en: 'Even though it is hard, we will succeed.', zh: '虽然很难，我们会成功的。' } },
        ],
      },
    ],
    stories: [
      {
        id: 'fr-st-1',
        level: 'A1',
        emoji: '🥖',
        title: { fa: 'باگت گرم در پاریس', en: 'The Warm Baguette', zh: '巴黎的热法棍' },
        summary: { fa: 'داستان کوتاه درباره خرید صبحانه فرانسوی.', en: 'Buying morning bread with polite French.', zh: '用法语礼貌购买早餐。' },
        lines: [
          { target: 'Bonjour Madame ! Une baguette chaude, s’il vous plaît.', translation: { fa: 'سلام خانم! لطفاً یک باگت گرم.', en: 'Hello ma’am! One warm baguette, please.', zh: '女士您好！请给我一根热法棍。' } },
          { target: 'Merci beaucoup et bonne journée !', translation: { fa: 'خیلی ممنون و روز خوبی داشته باشید!', en: 'Thank you very much and have a great day!', zh: '非常感谢，祝您今天愉快！' } },
        ],
        vocab: [
          { word: 'la baguette', meaning: { fa: 'نان باگت (مؤنث)', en: 'baguette (fem.)', zh: '法棍（阴性）' } },
          { word: 'chaude', meaning: { fa: 'گرم', en: 'warm', zh: '热的' } },
        ],
        quiz: {
          question: { fa: 'آرتیکل درست «baguette» چیست؟', en: 'Correct article for baguette?', zh: 'baguette 的冠词？' },
          options: [{ fa: 'le', en: 'le', zh: 'le' }, { fa: 'la', en: 'la', zh: 'la' }, { fa: 'les', en: 'les', zh: 'les' }],
          correctIndex: 1,
        },
      },
      {
        id: 'fr-st-2',
        level: 'B1',
        emoji: '🌧️',
        title: { fa: 'عصر بارانی در لیون', en: 'Evening in Lyon', zh: '里昂的雨夜' },
        summary: { fa: 'تفاوت Imparfait و Passé composé در یک خاطره.', en: 'Imparfait vs Passé composé in context.', zh: '体验未完成过去时与复合过去时。' },
        lines: [
          { target: 'Il pleuvait doucement quand je suis entré dans le café.', translation: { fa: 'وقتی وارد کافه شدم، آرام باران می‌بارید.', en: 'It was raining softly when I entered the café.', zh: '我走进咖啡馆时，外面正下着小雨。' } },
          { target: 'J’ai commandé un chocolat chaud délicieux.', translation: { fa: 'یک شکلات داغ خوشمزه سفارش دادم.', en: 'I ordered a delicious hot chocolate.', zh: '我点了一杯美味的热巧克力。' } },
        ],
        vocab: [
          { word: 'il pleuvait', meaning: { fa: 'باران می‌بارید (پس‌زمینه)', en: 'it was raining', zh: '当时正在下雨' } },
        ],
        quiz: {
          question: { fa: '«j’ai commandé» چه زمانی است؟', en: 'Which tense is "j’ai commandé"?', zh: '“j’ai commandé” 是什么时态？' },
          options: [{ fa: 'Passé composé', en: 'Passé composé', zh: '复合过去时' }, { fa: 'Futur simple', en: 'Futur simple', zh: '简单将来时' }, { fa: 'Subjonctif', en: 'Subjonctif', zh: '虚拟式' }],
          correctIndex: 0,
        },
      },
    ],
    grammar: [
      {
        id: 'fr-g1',
        badge: 'A1',
        title: { fa: 'آرتیکل‌های le / la / les و الیزین', en: 'Articles & Elision (l’)', zh: '冠词与省音 (l’)' },
        summary: { fa: 'قبل از حرف صدادار، le/la به l’ تبدیل می‌شوند!', en: 'Before a vowel or silent h, le/la becomes l’.', zh: '元音或哑音 h 前 le/la 省音为 l’。' },
        rule: { fa: 'le livre · la baguette · l’ami · les livres', en: 'masc. le · fem. la · vowel l’ · plural les', zh: '阳性 le · 阴性 la · 元音前 l’ · 复数 les' },
        examples: [
          { target: 'l’école (feminine) · l’hôtel (masculine)', meaning: { fa: 'مدرسه · هتل', en: 'vowel/silent-h elision', zh: '省音示例' } },
        ],
      },
      {
        id: 'fr-g2',
        badge: 'A1–A2',
        title: { fa: '۴ فعل طلایی: être / avoir / aller / faire', en: '4 Essential Verbs', zh: '四大核心动词' },
        summary: { fa: 'بیش از نیمی از مکالمات روزمره فرانسوی!', en: 'Used in over half of daily French sentences.', zh: '日常法语中最核心的四个动词。' },
        rule: { fa: 'je suis · j’ai · je vais · je fais', en: 'I am · I have · I go · I do', zh: '我是 · 我有 · 我去 · 我做' },
        examples: [
          { target: 'Je vais à Paris. J’ai un livre.', meaning: { fa: 'من به پاریس می‌روم. یک کتاب دارم.', en: 'I go to Paris. I have a book.', zh: '我去巴黎。我有一本书。' } },
        ],
      },
      {
        id: 'fr-g3',
        badge: 'B2',
        title: { fa: 'Subjonctif (پس از il faut que)', en: 'Subjonctif Basics', zh: '虚拟式基础' },
        summary: { fa: 'بیان ضرورت، احساس یا تردید بعد از que.', en: 'Triggered by necessity, emotion, or doubt.', zh: '在 il faut que、bien que 后使用虚拟式。' },
        rule: { fa: 'Il faut que tu parles français !', en: 'It is necessary that you speak French!', zh: '你必须说法语！' },
        examples: [
          { target: 'Bien que ce soit tard, merci !', meaning: { fa: 'با اینکه دیر است، ممنون!', en: 'Although it is late, thank you!', zh: '虽然已经很晚了，谢谢！' } },
        ],
      },
    ],
    labItems: [
      { id: 'fr-lab-1', badge: 'Masc', title: '___ livre', subtitle: 'book', detail: { fa: 'le livre (مذکر — آبی)', en: 'le livre (masculine)', zh: 'le livre（阳性）' }, example: 'Le livre est ici.', quizOptions: ['le', 'la', 'les'], correctOption: 'le' },
      { id: 'fr-lab-2', badge: 'Fem', title: '___ baguette', subtitle: '(-ette)', detail: { fa: 'پسوند -ette معمولاً مؤنث (la) است.', en: '-ette nouns are usually feminine (la).', zh: '-ette 结尾通常是阴性（la）。' }, example: 'La baguette est chaude.', quizOptions: ['le', 'la', 'les'], correctOption: 'la' },
      { id: 'fr-lab-3', badge: 'Sound', title: 'bon [bɔ̃]', subtitle: 'nasal vowel', detail: { fa: 'حرف n در پایان bon کامل تلفظ نمی‌شود و صدا خیشومی است.', en: 'The "on" is nasalized through the nose.', zh: '“on” 发鼻元音，不完全读出 n。' }, example: 'Bonjour !', quizOptions: ['le', 'la', 'les'], correctOption: 'le' },
      { id: 'fr-lab-4', badge: 'Plural', title: '___ amis', subtitle: 'friends (liaison)', detail: { fa: 'در les amis صدای z بین دو کلمه شنیده می‌شود (لیزون)!', en: 'Liaison creates a /z/ sound: [lez‿ami].', zh: '连诵读作 [lez‿ami]。' }, example: 'Mes amis arrivent.', quizOptions: ['le', 'la', 'les'], correctOption: 'les' },
    ],
    aiStarterPrompts: [
      { id: 'fr-ai-1', icon: '🥐', title: { fa: 'نانوایی پاریس', en: 'Paris Bakery', zh: '巴黎面包店' }, starter: 'Bonjour ! Que désirez-vous ce matin ?', translation: { fa: 'سلام! امروز صبح چه میل دارید؟', en: 'What would you like this morning?', zh: '今天早上您想点什么？' }, goal: 'You are a friendly Paris baker helping practice le/la/les and polite French.' },
      { id: 'fr-ai-2', icon: '💬', title: { fa: 'چت آزاد B1–B2', en: 'Casual French Chat', zh: '日常法语聊天' }, starter: 'Salut ! Qu’est-ce que tu aimes faire le week-end ?', translation: { fa: 'سلام! آخر هفته‌ها چه کاری دوست داری؟', en: 'What do you like doing on weekends?', zh: '你周末喜欢做什么？' }, goal: 'You are a warm Lyon friend chatting naturally in French.' },
    ],
  },

  fa: {
    targetLang: 'fa',
    ttsLang: 'fa-IR',
    friendsTitle: { fa: 'با دوستان فارسی‌زبان چت کنید!', en: 'Chat with Persian Friends!', zh: '和波斯语朋友聊天！' },
    friendsSubtitle: {
      fa: 'مکالمه واقعی با فارسی‌زبانان تهران، شیراز، اصفهان و مشهد همراه با خط فارسی و آوانویسی.',
      en: 'Practice warm Persian conversation with script, Latin transliteration & ta’arof tips.',
      zh: '练习波斯语日常会话，含波斯文字、拉丁转写与礼让文化。',
    },
    labTabLabel: { fa: 'الفبای فارسی', en: 'Alphabet Lab', zh: '波斯字母练习' },
    labTitle: { fa: 'آزمایشگاه الفبای فارسی', en: 'Persian Alphabet & Forms Lab', zh: '波斯字母字形实验室' },
    labSubtitle: {
      fa: 'آشنایی با شکل‌های چهارگانه حروف فارسی (تنها، اول، وسط، آخر) و تلفظ آن‌ها.',
      en: 'Learn isolated, initial, medial, and final shapes of key Persian letters.',
      zh: '学习常用波斯字母的独立、词首、词中与词尾形态。',
    },
    friends: [
      {
        id: 'fa-sara',
        name: 'سارا (Sara)',
        city: 'Tehran',
        level: 'A1',
        emoji: '🫖',
        accentColor: 'from-emerald-500 to-teal-600',
        scenarioTitle: { fa: 'چایخانه و سلام اول', en: 'Tea House Greeting', zh: '茶馆问候' },
        scenarioSubtitle: { fa: 'سلام، تعارف و سفارش چای', en: 'Hello, polite tea & hospitality', zh: '你好、茶与待客' },
        greeting: 'سلام! خوش آمدید! یک چای داغ میل دارید؟',
        greetingTranslit: 'Salām! Khosh āmadīd! Yek chāy-e dāgh meil dārīd?',
        greetingTranslation: { fa: 'سلام! خوش آمدید! چای داغ میل دارید؟', en: 'Hello! Welcome! Would you like hot tea?', zh: '你好！欢迎！想喝杯热茶吗？' },
        turns: [
          { speaker: 'friend', text: 'سلام! خوش آمدید! یک چای داغ میل دارید؟', translit: 'Salām! Khosh āmadīd! Yek chāy-e dāgh meil dārīd?', translation: { fa: 'چای داغ میل دارید؟', en: 'Would you like hot tea?', zh: '想喝热茶吗？' } },
          { speaker: 'user', text: 'ممنون سارا! بله، یک چای لطفاً.', translit: 'Mamnūn Sārā! Baleh, yek chāy lotfan.', translation: { fa: 'ممنون سارا! بله یک چای لطفاً.', en: 'Thanks Sara! Yes, one tea please.', zh: '谢谢萨拉！好的，请给我一杯茶。' } },
        ],
        replyIdeas: [
          { text: 'بله، خیلی ممنون!', translit: 'Baleh, kheili mamnūn!', meaning: { fa: 'بله، خیلی ممنون!', en: 'Yes, thank you very much!', zh: '好的，非常感谢！' } },
          { text: 'نوش جان!', translit: 'Nūsh-e jān!', meaning: { fa: 'نوش جان!', en: 'Enjoy!', zh: '慢用！' } },
        ],
      },
      {
        id: 'fa-amir',
        name: 'امیر (Amir)',
        city: 'Shiraz',
        level: 'A2',
        emoji: '🛍️',
        accentColor: 'from-amber-500 to-orange-500',
        scenarioTitle: { fa: 'بازار و پرسیدن قیمت', en: 'At the Bazaar', zh: '在巴扎购物' },
        scenarioSubtitle: { fa: 'خرید نان تازه و میوه', en: 'Fresh bread & bazaar prices', zh: '买新鲜面包与水果' },
        greeting: 'سلام دوست من! قیمت این نان تازه چقدر است؟',
        greetingTranslit: 'Salām dūst-e man! Gheymat-e īn nān-e tāzeh cheghadr ast?',
        greetingTranslation: { fa: 'قیمت این نان تازه چقدر است؟', en: 'How much is this fresh bread?', zh: '这新鲜面包多少钱？' },
        turns: [
          { speaker: 'friend', text: 'این میوه‌ها خیلی تازه هستند!', translit: 'Īn mīvehhā kheili tāzeh hastand!', translation: { fa: 'این میوه‌ها خیلی تازه‌اند!', en: 'These fruits are very fresh!', zh: '这些水果很新鲜！' } },
          { speaker: 'user', text: 'خیلی عالی! لطفاً یک کیلو.', translit: 'Kheili ālī! Lotfan yek kīlō.', translation: { fa: 'عالی! لطفاً یک کیلو.', en: 'Great! One kilo, please.', zh: '太好了！请给我一公斤。' } },
        ],
        replyIdeas: [
          { text: 'قیمت این چند است؟', translit: 'Gheymat-e īn chand ast?', meaning: { fa: 'قیمت این چند است؟', en: 'How much is this?', zh: '这个多少钱？' } },
        ],
      },
      {
        id: 'fa-niloofar',
        name: 'نیلوفر (Niloofar)',
        city: 'Isfahan',
        level: 'B1',
        emoji: '🕌',
        accentColor: 'from-sky-500 to-blue-600',
        scenarioTitle: { fa: 'سفر و آدرس‌پرسیدن', en: 'Exploring Isfahan', zh: '游览伊斯法罕' },
        scenarioSubtitle: { fa: 'تاکسی، خیابان و جهت‌ها', en: 'Directions & sightseeing', zh: '问路与观光' },
        greeting: 'اصفهان خیلی زیباست! تاکسی می‌خواهید؟',
        greetingTranslit: 'Esfahān kheili zībāst! Tāksī mīkhāhīd?',
        greetingTranslation: { fa: 'اصفهان خیلی زیباست! تاکسی می‌خواهید؟', en: 'Isfahan is so beautiful! Need a taxi?', zh: '伊斯法罕很美！需要出租车吗？' },
        turns: [
          { speaker: 'friend', text: 'اصفهان خیلی زیباست! تاکسی می‌خواهید؟', translit: 'Esfahān kheili zībāst! Tāksī mīkhāhīd?', translation: { fa: 'تاکسی می‌خواهید؟', en: 'Would you like a taxi?', zh: '需要出租车吗？' } },
          { speaker: 'user', text: 'بله، لطفاً برویم میدان نقش جهان.', translit: 'Baleh, lotfan beravīm Meidān-e Naghsh-e Jahān.', translation: { fa: 'بله، برویم میدان نقش جهان.', en: 'Yes, let’s go to Naqsh-e Jahan Square.', zh: '好的，请去伊玛目广场。' } },
        ],
        replyIdeas: [
          { text: 'خیابان اول سمت راست.', translit: 'Khīābān-e avval samt-e rāst.', meaning: { fa: 'خیابان اول سمت راست.', en: 'First street on the right.', zh: '右转第一条街。' } },
        ],
      },
      {
        id: 'fa-reza',
        name: 'رضا (Reza)',
        city: 'Mashhad',
        level: 'B2',
        emoji: '🌹',
        accentColor: 'from-rose-500 to-pink-600',
        scenarioTitle: { fa: 'تعارف و ادب فارسی', en: 'Warm Persian Ta’arof', zh: '波斯礼让与待客' },
        scenarioSubtitle: { fa: 'تکمیل مکالمه‌های صمیمی و محترمانه', en: 'Respectful everyday idioms', zh: '地道敬语与客套' },
        greeting: 'خسته نباشید! دست شما درد نکند.',
        greetingTranslit: 'Khasteh nabāshīd! Dast-e shomā dard nakonad.',
        greetingTranslation: { fa: 'خسته نباشید! سپاس از زحمت شما.', en: 'Great work! Thank you so much.', zh: '辛苦了！非常感谢！' },
        turns: [
          { speaker: 'friend', text: 'خسته نباشید! دست شما درد نکند.', translit: 'Khasteh nabāshīd! Dast-e shomā dard nakonad.', translation: { fa: 'سپاس از زحمت شما.', en: 'Thank you for your hard work.', zh: '辛苦了，谢谢！' } },
          { speaker: 'user', text: 'خواهش می‌کنم، سلامت باشید!', translit: 'Khāhesh mīkonam, salāmat bāshīd!', translation: { fa: 'خواهش می‌کنم، سلامت باشید!', en: 'You are welcome, stay healthy!', zh: '不客气，祝您健康！' } },
        ],
        replyIdeas: [
          { text: 'چشم، حتماً!', translit: 'Chashm, hatman!', meaning: { fa: 'حتماً، با کمال میل!', en: 'Certainly, gladly!', zh: '好的，没问题！' } },
        ],
      },
    ],
    stories: [
      {
        id: 'fa-st-1',
        level: 'A1',
        emoji: '🫖',
        title: { fa: 'چای و نان تازه', en: 'Tea & Fresh Bread', zh: '热茶与新鲜面包' },
        summary: { fa: 'داستان کوتاه درباره مهمان‌نوازی فارسی.', en: 'A warm Persian hospitality mini-story.', zh: '温暖的波斯待客小故事。' },
        lines: [
          { target: 'سارا به خانه دوستش می‌رود.', translit: 'Sārā beh khāneh-ye dūstash mī-ravad.', translation: { fa: 'سارا به خانه دوستش می‌رود.', en: 'Sara visits her friend’s house.', zh: '萨拉去朋友家做客。' } },
          { target: 'دوستش می‌گوید: «خوش آمدید! بفرمایید چای.»', translit: 'Dūstash mī-gūyad: «Khosh āmadīd! Befarmāyīd chāy.»', translation: { fa: '«خوش آمدید! بفرمایید چای.»', en: '"Welcome! Please have some tea."', zh: '“欢迎！请喝茶。”' } },
        ],
        vocab: [
          { word: 'خوش آمدید', translit: 'khosh āmadīd', meaning: { fa: 'خوش آمدید', en: 'Welcome', zh: '欢迎' } },
          { word: 'بفرمایید', translit: 'befarmāyīd', meaning: { fa: 'بفرمایید', en: 'Please go ahead', zh: '请 / 给您' } },
        ],
        quiz: {
          question: { fa: 'معنای «نوش جان» چیست؟', en: 'What does «نوش جان» mean?', zh: '“نوش جان” 是什么意思？' },
          options: [{ fa: 'خداحافظ', en: 'Goodbye', zh: '再见' }, { fa: 'گوارای وجود / لذت ببرید', en: 'Enjoy your meal!', zh: '慢用！' }, { fa: 'کجاست؟', en: 'Where is it?', zh: '在哪里？' }],
          correctIndex: 1,
        },
      },
      {
        id: 'fa-st-2',
        level: 'A2',
        emoji: '🧭',
        title: { fa: 'گردش در بازار بزرگ', en: 'A Walk in the Bazaar', zh: '逛大巴扎' },
        summary: { fa: 'پرسیدن قیمت و تشکر گرم.', en: 'Asking prices and polite bazaar replies.', zh: '在巴扎问价与礼貌道谢。' },
        lines: [
          { target: '«ببخشید، قیمت این چای چقدر است؟»', translit: '«Bebakhshīd, gheymat-e īn chāy cheghadr ast?»', translation: { fa: '«قیمت این چای چقدر است؟»', en: '"Excuse me, how much is this tea?"', zh: '“请问这茶多少钱？”' } },
          { target: 'فروشنده لبخند می‌زند: «قابلی ندارد، خوش آمدید!»', translit: 'Forūshandeh labkhand mī-zanad: «Ghābelī nadārad, khosh āmadīd!»', translation: { fa: '«قابلی ندارد!» (تعارف ایرانی)', en: '"It is nothing / welcome!" (classic ta’arof)', zh: '“没什么，欢迎！”（波斯礼让）' } },
        ],
        vocab: [
          { word: 'قیمت', translit: 'gheymat', meaning: { fa: 'قیمت', en: 'price', zh: '价格' } },
        ],
        quiz: {
          question: { fa: 'فعل در فارسی معمولاً کجای جمله است؟', en: 'Where does the Persian verb usually sit?', zh: '波斯语动词通常在句子的哪里？' },
          options: [{ fa: 'اول جمله', en: 'Beginning', zh: '句首' }, { fa: 'آخر جمله (SOV)', en: 'End of sentence (SOV)', zh: '句末（SOV）' }],
          correctIndex: 1,
        },
      },
    ],
    grammar: [
      {
        id: 'fa-g1',
        badge: 'A1',
        title: { fa: 'ساختار جمله (SOV)', en: 'SOV Word Order', zh: 'SOV 主宾谓语序' },
        summary: { fa: 'در فارسی فعل معمولاً در پایان جمله قرار می‌گیرد.', en: 'Persian puts the verb at the end of the clause.', zh: '波斯语动词通常放在句子末尾。' },
        rule: { fa: 'فاعل + مفعول + فعل (من چای می‌نوشم)', en: 'Subject + Object + Verb', zh: '主语 + 宾语 + 动词' },
        examples: [
          { target: 'من چای می‌نوشم.', translit: 'Man chāy mī-nūsham.', meaning: { fa: 'من چای می‌نوشم.', en: 'I drink tea.', zh: '我喝茶。' } },
        ],
      },
      {
        id: 'fa-g2',
        badge: 'A2',
        title: { fa: 'کسره اضافه (Ezāfe -e)', en: 'The Ezāfe (-e) Link', zh: '附加音 -e 连接词' },
        summary: { fa: 'صفت و مالک با صدای کوتاه -e به اسم متصل می‌شوند.', en: 'Connect nouns to adjectives/owners with "-e".', zh: '名词与形容词/所有者用短元音 -e 连接。' },
        rule: { fa: 'نانِ تازه = nān-e tāzeh · خانهِ من = khāneh-ye man', en: 'Noun + -e + Adjective/Owner', zh: '名词 + -e + 形容词/所有者' },
        examples: [
          { target: 'دوستِ خوبِ من', translit: 'dūst-e khūb-e man', meaning: { fa: 'دوست خوب من', en: 'my good friend', zh: '我的好朋友' } },
        ],
      },
      {
        id: 'fa-g3',
        badge: 'B1',
        title: { fa: 'نشانه مفعول معین (را / rā)', en: 'Definite Object Marker «را»', zh: '确指宾语标记 را (rā)' },
        summary: { fa: 'بعد از مفعول مشخص از «را» استفاده می‌کنیم.', en: 'Place «را» right after a specific direct object.', zh: '在特指直接宾语后加 را。' },
        rule: { fa: 'من کتاب را می‌خوانم.', en: 'I read THE book (specific).', zh: '我读那本书（特指）。' },
        examples: [
          { target: 'چای را دوست دارم.', translit: 'Chāy rā dūst dāram.', meaning: { fa: 'این چای را دوست دارم.', en: 'I like the tea.', zh: '我喜欢那杯茶。' } },
        ],
      },
    ],
    labItems: [
      { id: 'fa-lab-1', badge: 'Letter', title: 'ب  بـ  ـبـ  ـب', subtitle: 'b (/b/)', detail: { fa: 'حرف «ب» یک نقطه در پایین دارد (اتصال از دو طرف).', en: 'Letter "b" has 1 dot below and connects both sides.', zh: '字母 b 下方有一个点，可双向连写。' }, example: 'بازار (bāzār)', quizOptions: ['b', 'p', 't'], correctOption: 'b' },
      { id: 'fa-lab-2', badge: 'Letter', title: 'پ  پـ  ـپـ  ـپ', subtitle: 'p (/p/)', detail: { fa: 'حرف فارسی «پ» سه نقطه در پایین دارد.', en: 'Persian letter "p" has 3 dots below.', zh: '波斯特有字母 p 下方有三个点。' }, example: 'پدر (pedar)', quizOptions: ['b', 'p', 'ch'], correctOption: 'p' },
      { id: 'fa-lab-3', badge: 'Letter', title: 'چ  چـ  ـچـ  ـچ', subtitle: 'ch (/tʃ/)', detail: { fa: 'حرف فارسی «چ» سه نقطه زیر شکل خود دارد.', en: 'Persian letter "ch" has 3 dots inside/below.', zh: '波斯特有字母 ch 有三个点。' }, example: 'چای (chāy)', quizOptions: ['j', 'ch', 's'], correctOption: 'ch' },
      { id: 'fa-lab-4', badge: 'Letter', title: 'س  سـ  ـسـ  ـس', subtitle: 's (/s/)', detail: { fa: 'حرف «س» سه دندانه نرم دارد.', en: 'Letter "s" has three smooth teeth.', zh: '字母 s 有三个圆滑的齿。' }, example: 'سلام (salām)', quizOptions: ['s', 'sh', 'm'], correctOption: 's' },
    ],
    aiStarterPrompts: [
      { id: 'fa-ai-1', icon: '🫖', title: { fa: 'چایخانه تهران', en: 'Tehran Tea House', zh: '德黑兰茶馆' }, starter: 'سلام! خوش آمدید! یک چای داغ با نبات میل دارید؟', translation: { fa: 'سلام! خوش آمدید! چای با نبات میل دارید؟', en: 'Welcome! Would you like hot tea with rock candy?', zh: '欢迎！想喝杯加冰糖的热茶吗？' }, goal: 'You are a warm Persian host practicing greetings, ta’arof, and Latin transliteration.' },
      { id: 'fa-ai-2', icon: '🛍️', title: { fa: 'بازار شیراز', en: 'Shiraz Bazaar', zh: '设拉子巴扎' }, starter: 'بفرمایید! دنبال سوغاتی و زعفران هستید؟', translation: { fa: 'بفرمایید! دنبال سوغاتی و زعفران هستید؟', en: 'Welcome! Are you looking for souvenirs and saffron?', zh: '请进！您在找伴手礼和藏红花吗？' }, goal: 'You are a friendly Shiraz merchant practicing polite shopping phrases and numbers.' },
    ],
  },
};
