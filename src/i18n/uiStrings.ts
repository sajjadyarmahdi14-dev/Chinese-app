import type { UILanguageId } from '../types/app';

export interface UIStrings {
  appSubtitle: string;
  offline: string;
  dictShort: string;
  install: string;
  navLearn: string;
  navPractice: string;
  navReview: string;
  navTutor: string;
  navProfile: string;
  dailyGoal: string;
  xpLabel: string;
  streakLabel: string;
  heartsLabel: string;
  unlimited: string;
  switchToHsk: string;
  switchToGamified: string;
  jumpToUnit: string;
  startLesson: string;
  practiceAgain: string;
  locked: string;
  unitLabel: string;
  minutesShort: string;
  comingSoon: string;
  loading: string;
  soundOn: string;
  soundOff: string;
  // First-Launch Intro (v3.1)
  introSlide1Title: string;
  introSlide1Desc: string;
  introSlide2Title: string;
  introSlide2Desc: string;
  introSlide3Title: string;
  introSlide3Desc: string;
  introNext: string;
  introStart: string;
  introSkip: string;
  // Onboarding
  welcomeTitle: string;
  welcomeSubtitle: string;
  nativeLangLabel: string;
  targetLangLabel: string;
  sameLangError: string;
  startJourney: string;
  skip: string;
  beginnerOption: string;
  beginnerDesc: string;
  basicsOption: string;
  basicsDesc: string;
  intermediateOption: string;
  intermediateDesc: string;
  // Lesson Player
  check: string;
  continueBtn: string;
  correctTitle: string;
  wrongTitle: string;
  correctAnswerLabel: string;
  listenNormal: string;
  listenSlow: string;
  tapToFlip: string;
  hardBtn: string;
  goodBtn: string;
  easyBtn: string;
  matchPairsHint: string;
  matchedCount: string;
  buildSentenceHint: string;
  clearTiles: string;
  pickToneHint: string;
  toneLabel: (n: number) => string;
  pickArticleHint: string;
  tapToSpeak: string;
  listeningNow: string;
  skipSpeaking: string;
  typeAnswerFallback: string;
  strokePracticeBtn: string;
  comboLabel: (n: number) => string;
  lessonComplete: string;
  accuracyLabel: string;
  xpEarnedLabel: string;
  heartsEmptyTitle: string;
  heartsEmptyDesc: string;
  refillHearts: string;
  backToPath: string;
  exitLesson: string;
  // Settings / Profile
  languageSettingsTitle: string;
  languageSettingsDesc: string;
  activeLanguagesCountLabel: string;
  futureLanguagesTitle: string;
  futureLanguagesDesc: string;
}

const EN: UIStrings = {
  appSubtitle: 'Gamified Multi-Language Studio',
  offline: 'Offline',
  dictShort: 'Dict',
  install: 'Install',
  navLearn: 'Learn',
  navPractice: 'Practice',
  navReview: 'Review',
  navTutor: 'AI Tutor',
  navProfile: 'Profile',
  dailyGoal: 'Daily Goal',
  xpLabel: 'XP',
  streakLabel: 'Streak',
  heartsLabel: 'Hearts',
  unlimited: 'Unlimited',
  switchToHsk: 'Full HSK 1–9 Tree',
  switchToGamified: 'Game Path',
  jumpToUnit: 'Jump to Unit',
  startLesson: 'Start',
  practiceAgain: 'Replay',
  locked: 'Complete previous lesson',
  unitLabel: 'Unit',
  minutesShort: 'min',
  comingSoon: 'Coming Soon',
  loading: 'Loading...',
  soundOn: 'Sound On',
  soundOff: 'Muted',
  introSlide1Title: 'Learn Languages Like a Game',
  introSlide1Desc: 'Bite-sized 3-minute lessons with matching games, word builders, gender/article drills, and tone trainers.',
  introSlide2Title: 'Listen, Speak & Remember',
  introSlide2Desc: 'Real pronunciation audio (normal & 0.7× slow), mic practice, and 3D flip flashcards that stick.',
  introSlide3Title: '5 Active Languages, Offline-First',
  introSlide3Desc: 'Master Chinese, German (A1–C2), French (A1–C2), English & Persian — earn streaks, stars, and XP anywhere.',
  introNext: 'Next',
  introStart: 'Get Started',
  introSkip: 'Skip',
  welcomeTitle: 'Choose Your Languages',
  welcomeSubtitle: 'Pick your native language and the language you want to learn. You can switch anytime in Settings.',
  nativeLangLabel: 'My native language',
  targetLangLabel: 'I want to learn',
  sameLangError: 'Native and target languages must be different.',
  startJourney: 'Start Learning',
  skip: 'Skip',
  beginnerOption: 'Complete Beginner',
  beginnerDesc: 'Start with sounds, tones, and friendly bite-sized games.',
  basicsOption: 'Know the Basics',
  basicsDesc: 'Jump straight into greetings, food, travel, and daily sentences.',
  intermediateOption: 'Intermediate / A2–C2',
  intermediateDesc: 'Explore deeper lessons, stories, and the full curriculum.',
  check: 'Check',
  continueBtn: 'Continue',
  correctTitle: 'Awesome!',
  wrongTitle: 'Not quite — keep going!',
  correctAnswerLabel: 'Correct answer',
  listenNormal: 'Play',
  listenSlow: '0.7× Slow',
  tapToFlip: 'Tap card to reveal meaning',
  hardBtn: 'Hard',
  goodBtn: 'Good',
  easyBtn: 'Easy',
  matchPairsHint: 'Tap matching pairs from both columns',
  matchedCount: 'Matched',
  buildSentenceHint: 'Tap words below to build the translation (tap a chosen word to remove it)',
  clearTiles: 'Clear',
  pickToneHint: 'Listen carefully and choose the tone contour',
  toneLabel: (n) => (n === 5 ? 'Neutral' : `Tone ${n}`),
  pickArticleHint: 'Pick the correct article / gender',
  tapToSpeak: 'Tap to speak',
  listeningNow: 'Listening...',
  skipSpeaking: 'Skip for now',
  typeAnswerFallback: 'Or type your answer',
  strokePracticeBtn: 'Trace Character',
  comboLabel: (n) => `${n}× COMBO`,
  lessonComplete: 'Lesson Complete!',
  accuracyLabel: 'Accuracy',
  xpEarnedLabel: 'XP Earned',
  heartsEmptyTitle: 'Out of hearts!',
  heartsEmptyDesc: 'Take a breather or refill your hearts for free to keep practicing.',
  refillHearts: 'Free Refill & Continue',
  backToPath: 'Back to Path',
  exitLesson: 'Exit',
  languageSettingsTitle: 'Language Pair (Native → Target)',
  languageSettingsDesc: 'Switch your interface language and active course anytime. Progress is saved separately for each pair.',
  activeLanguagesCountLabel: '5 active target languages',
  futureLanguagesTitle: 'All Active Languages',
  futureLanguagesDesc: 'Chinese, English, Persian, German (A1–C2), and French (A1–C2) are live and ready!',
};

const FA: UIStrings = {
  appSubtitle: 'استودیو بازی‌محور یادگیری زبان',
  offline: 'آفلاین',
  dictShort: 'دیکشنری',
  install: 'نصب',
  navLearn: 'یادگیری',
  navPractice: 'تمرین',
  navReview: 'مرور',
  navTutor: 'معلم AI',
  navProfile: 'پروفایل',
  dailyGoal: 'هدف روزانه',
  xpLabel: 'XP',
  streakLabel: 'استریک',
  heartsLabel: 'قلب',
  unlimited: 'نامحدود',
  switchToHsk: 'درخت کامل HSK 1–9',
  switchToGamified: 'مسیر بازی‌محور',
  jumpToUnit: 'پرش به بخش',
  startLesson: 'شروع',
  practiceAgain: 'مرور مجدد',
  locked: 'ابتدا درس قبلی را کامل کنید',
  unitLabel: 'بخش',
  minutesShort: 'دقیقه',
  comingSoon: 'به‌زودی',
  loading: 'در حال بارگذاری...',
  soundOn: 'صدا روشن',
  soundOff: 'بی‌صدا',
  introSlide1Title: 'یادگیری زبان مثل یک بازی جذاب',
  introSlide1Desc: 'درس‌های کوتاه ۳ دقیقه‌ای با بازی جفت‌سازی، جمله‌سازی، تمرین جنسیت/آرتیکل و آموزش تون‌ها.',
  introSlide2Title: 'گوش بده، صحبت کن و به خاطر بسپار',
  introSlide2Desc: 'پخش تلفظ واقعی (عادی و آهسته ۰.۷×)، تمرین با میکروفون و فلش‌کارت‌های سه‌بعدی ماندگار.',
  introSlide3Title: '۵ زبان فعال، رایگان و آفلاین',
  introSlide3Desc: 'چینی، آلمانی (A1–C2)، فرانسوی (A1–C2)، انگلیسی و فارسی — با استریک، ستاره و XP همیشه ذخیره!',
  introNext: 'بعدی',
  introStart: 'شروع کنیم!',
  introSkip: 'رد شدن',
  welcomeTitle: 'زبان‌های خود را انتخاب کنید',
  welcomeSubtitle: 'زبان مادری و زبان مقصد را انتخاب کنید. هر زمان خواستید از تنظیمات قابل تغییر است.',
  nativeLangLabel: 'زبان مادری من',
  targetLangLabel: 'می‌خواهم یاد بگیرم',
  sameLangError: 'زبان مادری و زبان مقصد نمی‌توانند یکسان باشند.',
  startJourney: 'شروع یادگیری',
  skip: 'رد شدن',
  beginnerOption: 'کاملاً مبتدی',
  beginnerDesc: 'شروع با تلفظ، تون‌ها و بازی‌های کوتاه و جذاب.',
  basicsOption: 'آشنا با مبانی',
  basicsDesc: 'ورود مستقیم به سلام و احوال‌پرسی، غذا، سفر و جملات روزمره.',
  intermediateOption: 'متوسط / A2–C2',
  intermediateDesc: 'دسترسی به درس‌های پیشرفته‌تر، داستان‌ها و برنامه کامل.',
  check: 'بررسی',
  continueBtn: 'ادامه',
  correctTitle: 'عالی بود!',
  wrongTitle: 'نزدیک بود — ادامه بده!',
  correctAnswerLabel: 'پاسخ صحیح',
  listenNormal: 'پخش',
  listenSlow: 'آهسته ۰.۷×',
  tapToFlip: 'برای دیدن معنی روی کارت بزنید',
  hardBtn: 'سخت',
  goodBtn: 'خوب',
  easyBtn: 'آسان',
  matchPairsHint: 'جفت‌های مرتبط را از دو ستون انتخاب کنید',
  matchedCount: 'جفت‌شده',
  buildSentenceHint: 'روی کلمات بزنید تا جمله ساخته شود (برای حذف، دوباره روی کلمه انتخاب‌شده بزنید)',
  clearTiles: 'پاک کردن',
  pickToneHint: 'با دقت گوش دهید و نمودار تون درست را انتخاب کنید',
  toneLabel: (n) => (n === 5 ? 'خنثی' : `تون ${n}`),
  pickArticleHint: 'آرتیکل / جنسیت درست را انتخاب کنید',
  tapToSpeak: 'برای صحبت بزنید',
  listeningNow: 'در حال شنیدن...',
  skipSpeaking: 'فعلاً رد شو',
  typeAnswerFallback: 'یا پاسخ را تایپ کنید',
  strokePracticeBtn: 'تمرین خط‌به‌خط نویسه',
  comboLabel: (n) => `کمبو ${n}×`,
  lessonComplete: 'درس کامل شد!',
  accuracyLabel: 'دقت',
  xpEarnedLabel: 'XP دریافتی',
  heartsEmptyTitle: 'قلب‌هایتان تمام شد!',
  heartsEmptyDesc: 'کمی نفس بگیرید یا رایگان قلب‌هایتان را پر کنید و به تمرین ادامه دهید.',
  refillHearts: 'پر کردن رایگان و ادامه',
  backToPath: 'بازگشت به مسیر',
  exitLesson: 'خروج',
  languageSettingsTitle: 'جفت زبان (مادری ← مقصد)',
  languageSettingsDesc: 'زبان رابط کاربری و دوره فعال را هر زمان تغییر دهید. پیشرفت هر جفت زبان جداگانه ذخیره می‌شود.',
  activeLanguagesCountLabel: '۵ زبان فعال برای یادگیری',
  futureLanguagesTitle: 'همه زبان‌های فعال',
  futureLanguagesDesc: 'چینی، انگلیسی، فارسی، آلمانی (A1–C2) و فرانسوی (A1–C2) هم‌اکنون فعال هستند!',
};

const ZH: UIStrings = {
  appSubtitle: '趣味多语言学习工作室',
  offline: '离线',
  dictShort: '词典',
  install: '安装',
  navLearn: '学习',
  navPractice: '练习',
  navReview: '复习',
  navTutor: 'AI 导师',
  navProfile: '我的',
  dailyGoal: '每日目标',
  xpLabel: 'XP',
  streakLabel: '连胜',
  heartsLabel: '红心',
  unlimited: '无限',
  switchToHsk: '完整 HSK 1–9',
  switchToGamified: '闯关路线',
  jumpToUnit: '跳转单元',
  startLesson: '开始',
  practiceAgain: '再练一次',
  locked: '请先完成上一课',
  unitLabel: '单元',
  minutesShort: '分钟',
  comingSoon: '敬请期待',
  loading: '加载中...',
  soundOn: '音效开启',
  soundOff: '已静音',
  introSlide1Title: '像玩游戏一样学外语',
  introSlide1Desc: '3分钟短课：配对游戏、组句挑战、冠词/阴阳性训练和声调练习。',
  introSlide2Title: '听、说、记全方位提升',
  introSlide2Desc: '原声朗读（常速与0.7×慢速）、麦克风跟读与3D翻转记忆卡。',
  introSlide3Title: '5门活跃语言，离线随时学',
  introSlide3Desc: '中文、德语（A1–C2）、法语（A1–C2）、英语与波斯语，进度实时自动保存！',
  introNext: '下一步',
  introStart: '开始体验',
  introSkip: '跳过',
  welcomeTitle: '选择你的语言',
  welcomeSubtitle: '选择你的母语和想学习的语言，随时可在设置中更改。',
  nativeLangLabel: '我的母语',
  targetLangLabel: '我想学习',
  sameLangError: '母语和目标语言不能相同。',
  startJourney: '开始学习',
  skip: '跳过',
  beginnerOption: '零基础入门',
  beginnerDesc: '从发音、声调和轻松的小游戏开始。',
  basicsOption: '有基础',
  basicsDesc: '直接学习问候、点餐、旅行和日常句子。',
  intermediateOption: '进阶 / A2–C2',
  intermediateDesc: '进入进阶课程、分级故事与完整体系。',
  check: '检查',
  continueBtn: '继续',
  correctTitle: '太棒了！',
  wrongTitle: '差一点，继续加油！',
  correctAnswerLabel: '正确答案',
  listenNormal: '播放',
  listenSlow: '0.7× 慢速',
  tapToFlip: '点击卡片查看释义',
  hardBtn: '困难',
  goodBtn: '不错',
  easyBtn: '简单',
  matchPairsHint: '从两列中点击匹配的词组',
  matchedCount: '已配对',
  buildSentenceHint: '点击下方词语组成句子（再次点击已选词语可撤销）',
  clearTiles: '清空',
  pickToneHint: '仔细听并选择正确的声调曲线',
  toneLabel: (n) => (n === 5 ? '轻声' : `第${n}声`),
  pickArticleHint: '选择正确的冠词 / 词性',
  tapToSpeak: '点击跟读',
  listeningNow: '正在听...',
  skipSpeaking: '暂时跳过',
  typeAnswerFallback: '或直接输入答案',
  strokePracticeBtn: '练习笔顺',
  comboLabel: (n) => `${n}× 连击`,
  lessonComplete: '课程完成！',
  accuracyLabel: '准确率',
  xpEarnedLabel: '获得 XP',
  heartsEmptyTitle: '红心用完了！',
  heartsEmptyDesc: '休息一下或免费补满红心继续练习。',
  refillHearts: '免费补满并继续',
  backToPath: '返回路线',
  exitLesson: '退出',
  languageSettingsTitle: '语言组合（母语 → 目标语）',
  languageSettingsDesc: '随时切换界面语言与当前课程，每个组合的进度独立保存。',
  activeLanguagesCountLabel: '5门活跃目标语言',
  futureLanguagesTitle: '全部活跃语言',
  futureLanguagesDesc: '中文、英语、波斯语、德语（A1–C2）和法语（A1–C2）现已上线！',
};

export const UI_STRINGS: Record<UILanguageId, UIStrings> = {
  en: EN,
  fa: FA,
  zh: ZH,
};

export function getUIStrings(lang: UILanguageId): UIStrings {
  return UI_STRINGS[lang] ?? EN;
}
