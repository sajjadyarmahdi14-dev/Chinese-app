import type { UILanguageId } from '../../../types/app';
import type { CourseUnit, LanguagePairCourse } from '../types';
import { boostCourseUnits } from './exerciseBoost';

type L = Record<UILanguageId, string>;

function pick(lang: UILanguageId, text: L): string {
  return text[lang] ?? text.en;
}

function buildPersianUnits(lang: 'en' | 'zh'): CourseUnit[] {
  return [
    {
      id: 'fa-u1',
      title: pick(lang, { fa: 'سلام و تعارف', en: "Greetings & Ta'arof", zh: '日常问候与礼节' }),
      description: pick(lang, {
        fa: 'سلام، تشکر و عبارت‌های مودبانه روزمره',
        en: 'Warm everyday Persian expressions and polite replies',
        zh: '学习最常用的波斯语问候与礼貌回应',
      }),
      colorTheme: 'emerald',
      emoji: '🌿',
      lessons: [
        {
          id: 'fa-u1-l1',
          unitId: 'fa-u1',
          title: pick(lang, { fa: 'سلام و تشکر', en: 'Hello & Thank You', zh: '你好与谢谢' }),
          subtitle: 'سلام · ممنون · لطفاً · خداحافظ',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Sparkles',
          vocab: [
            { id: 'fa-v1', target: 'سلام', transliteration: 'salām', native: pick(lang, { fa: 'سلام', en: 'Hello', zh: '你好' }), exampleTarget: 'سلام، حالت چطور است؟', exampleTranslit: 'Salām, hālet chetor ast?', exampleNative: pick(lang, { fa: 'سلام، حالت چطور است؟', en: 'Hello, how are you?', zh: '你好，你好吗？' }) },
            { id: 'fa-v2', target: 'ممنون', transliteration: 'mamnūn', native: pick(lang, { fa: 'ممنون', en: 'Thank you', zh: '谢谢' }), exampleTarget: 'خیلی ممنون!', exampleTranslit: 'Kheili mamnūn!', exampleNative: pick(lang, { fa: 'خیلی ممنون!', en: 'Thank you very much!', zh: '非常感谢！' }) },
            { id: 'fa-v3', target: 'لطفاً', transliteration: 'lotfan', native: pick(lang, { fa: 'لطفاً', en: 'Please', zh: '请' }), exampleTarget: 'یک چای، لطفاً.', exampleTranslit: 'Yek chāy, lotfan.', exampleNative: pick(lang, { fa: 'یک چای، لطفاً.', en: 'One tea, please.', zh: '请给我一杯茶。' }) },
            { id: 'fa-v4', target: 'خداحافظ', transliteration: 'khodāhāfez', native: pick(lang, { fa: 'خداحافظ', en: 'Goodbye', zh: '再见' }), exampleTarget: 'خداحافظ، فردا می‌بینمت!', exampleTranslit: 'Khodāhāfez, fardā mī-bīnamet!', exampleNative: pick(lang, { fa: 'خداحافظ، فردا می‌بینمت!', en: 'Goodbye, see you tomorrow!', zh: '再见，明天见！' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u1l1-e1`,
              type: 'flashcard',
              prompt: pick(lang, { fa: 'کارت سلام', en: 'Persian Greeting', zh: '新词汇卡片' }),
              targetText: 'سلام',
              transliteration: 'salām',
              audioText: 'سلام',
              options: [pick(lang, { fa: 'سلام', en: 'Hello / Peace', zh: '你好' })],
              exampleTarget: 'سلام، حالت چطور است؟',
              exampleTranslit: 'Salām, hālet chetor ast?',
              exampleNative: pick(lang, { fa: 'سلام، حالت چطور است؟', en: 'Hello, how are you?', zh: '你好，你好吗？' }),
            },
          ],
        },
        {
          id: 'fa-u1-l2',
          unitId: 'fa-u1',
          title: pick(lang, { fa: 'تعارف و ادب ایرانی', en: "Politeness & Ta'arof", zh: '波斯礼让与客气' }),
          subtitle: 'خواهش می‌کنم · تعارف نکنید · خسته نباشید',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Heart',
          vocab: [
            { id: 'fa-v5', target: 'خواهش می‌کنم', transliteration: 'khāhesh mīkonam', native: pick(lang, { fa: 'خواهش می‌کنم', en: "You're welcome", zh: '不客气' }), exampleTarget: 'خواهش می‌کنم، قابلی ندارد.', exampleTranslit: 'Khāhesh mīkonam, ghābelī nadārad.', exampleNative: pick(lang, { fa: 'خواهش می‌کنم، قابلی ندارد.', en: "You're welcome, think nothing of it.", zh: '不客气，没什么。' }) },
            { id: 'fa-v6', target: 'تعارف نکنید', transliteration: "ta'ārof nakonīd", native: pick(lang, { fa: 'تعارف نکنید', en: "Don't hesitate / be shy", zh: '别客气' }), exampleTarget: 'بفرمایید، تعارف نکنید.', exampleTranslit: "Befarmāyīd, ta'ārof nakonīd.", exampleNative: pick(lang, { fa: 'بفرمایید، تعارف نکنید.', en: "Please help yourself, don't be shy.", zh: '请用，别客气。' }) },
            { id: 'fa-v7', target: 'خسته نباشید', transliteration: 'khasteh nabāshīd', native: pick(lang, { fa: 'خسته نباشید', en: 'Thank you for your hard work', zh: '辛苦了' }), exampleTarget: 'سلام، خسته نباشید!', exampleTranslit: 'Salām, khasteh nabāshīd!', exampleNative: pick(lang, { fa: 'سلام، خسته نباشید!', en: 'Hello, great work!', zh: '你好，辛苦了！' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u1l2-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: 'معنای «خسته نباشید» چیست؟', en: 'What does «خسته نباشید» mean?', zh: '“خسته نباشید” 是什么意思？' }),
              options: [
                pick(lang, { fa: 'شب بخیر', en: 'Good night', zh: '晚安' }),
                pick(lang, { fa: 'خدا قوت / سپاس از زحمت شما', en: 'May you not be tired (great work!)', zh: '辛苦了（感谢辛勤工作）' }),
                pick(lang, { fa: 'ساعت چند است؟', en: 'What time is it?', zh: '几点了？' }),
              ],
              correctIndex: 1,
            },
          ],
        },
      ],
    },
    {
      id: 'fa-u2',
      title: pick(lang, { fa: 'چای، غذا و بازار', en: 'Tea, Food & Bazaar', zh: '茶、美食与集市' }),
      description: pick(lang, {
        fa: 'لغات مهم مهمان‌نوازی، غذا و خرید در بازار',
        en: 'Essential words for hospitality, meals, and shopping',
        zh: '待客、美食与巴扎购物的实用词汇',
      }),
      colorTheme: 'amber',
      emoji: '🫖',
      lessons: [
        {
          id: 'fa-u2-l1',
          unitId: 'fa-u2',
          title: pick(lang, { fa: 'در چایخانه', en: 'At the Tea House', zh: '在茶馆' }),
          subtitle: 'چای · آب · نان · خوشمزه',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Coffee',
          vocab: [
            { id: 'fa-v8', target: 'چای', transliteration: 'chāy', native: pick(lang, { fa: 'چای', en: 'Tea', zh: '茶' }), exampleTarget: 'چای خوشمزه است.', exampleTranslit: 'Chāy khoshmazeh ast.', exampleNative: pick(lang, { fa: 'چای خوشمزه است.', en: 'The tea is delicious.', zh: '这茶很好喝。' }) },
            { id: 'fa-v9', target: 'آب', transliteration: 'āb', native: pick(lang, { fa: 'آب', en: 'Water', zh: '水' }), exampleTarget: 'لطفاً یک لیوان آب.', exampleTranslit: 'Lotfan yek līvān āb.', exampleNative: pick(lang, { fa: 'لطفاً یک لیوان آب.', en: 'One glass of water, please.', zh: '请给我一杯水。' }) },
            { id: 'fa-v10', target: 'نان', transliteration: 'nān', native: pick(lang, { fa: 'نان', en: 'Bread', zh: '面包' }), exampleTarget: 'نان تازه خوب است.', exampleTranslit: 'Nān-e tāzeh khūb ast.', exampleNative: pick(lang, { fa: 'نان تازه خوب است.', en: 'Fresh bread is good.', zh: '新鲜面包很好吃。' }) },
            { id: 'fa-v11', target: 'خوشمزه', transliteration: 'khoshmazeh', native: pick(lang, { fa: 'خوشمزه', en: 'Delicious', zh: '美味' }), exampleTarget: 'این غذا خیلی خوشمزه است!', exampleTranslit: 'Īn ghazā kheili khoshmazeh ast!', exampleNative: pick(lang, { fa: 'این غذا خیلی خوشمزه است!', en: 'This food is very delicious!', zh: '这道菜非常美味！' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u2l1-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: 'معنای «چای» چیست؟', en: 'What does «چای» (chāy) mean?', zh: '波斯语 «چای» (chāy) 是什么意思？' }),
              options: [
                pick(lang, { fa: 'آب', en: 'Water', zh: '水' }),
                pick(lang, { fa: 'چای', en: 'Tea', zh: '茶' }),
                pick(lang, { fa: 'نان', en: 'Bread', zh: '面包' }),
              ],
              correctIndex: 1,
              explanation: pick(lang, { fa: 'چای ریشه مشترک با «茶» دارد.', en: 'Persian chāy and Mandarin 茶 (chá) share the same Silk Road root!', zh: '波斯语 chāy 和中文“茶”(chá) 同源！' }),
            },
          ],
        },
        {
          id: 'fa-u2-l2',
          unitId: 'fa-u2',
          title: pick(lang, { fa: 'خرید در بازار', en: 'Shopping at the Bazaar', zh: '巴扎购物' }),
          subtitle: 'بازار · قیمت · تازه · چند است؟',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'ShoppingBag',
          vocab: [
            { id: 'fa-v12', target: 'بازار', transliteration: 'bāzār', native: pick(lang, { fa: 'بازار', en: 'Market / Bazaar', zh: '集市 / 巴扎' }), exampleTarget: 'بازار بزرگ زیبا است.', exampleTranslit: 'Bāzār-e bozorg zībā ast.', exampleNative: pick(lang, { fa: 'بازار بزرگ زیبا است.', en: 'The grand bazaar is beautiful.', zh: '大巴扎很漂亮。' }) },
            { id: 'fa-v13', target: 'قیمت', transliteration: 'gheymat', native: pick(lang, { fa: 'قیمت', en: 'Price', zh: '价格' }), exampleTarget: 'قیمت این چند است؟', exampleTranslit: 'Gheymat-e īn chand ast?', exampleNative: pick(lang, { fa: 'قیمت این چند است؟', en: 'How much is this?', zh: '这个多少钱？' }) },
            { id: 'fa-v14', target: 'تازه', transliteration: 'tāzeh', native: pick(lang, { fa: 'تازه', en: 'Fresh', zh: '新鲜' }), exampleTarget: 'این میوه خیلی تازه است.', exampleTranslit: 'Īn mīveh kheili tāzeh ast.', exampleNative: pick(lang, { fa: 'این میوه خیلی تازه است.', en: 'This fruit is very fresh.', zh: '这个水果很新鲜。' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u2l2-e1`,
              type: 'word-bank',
              prompt: pick(lang, { fa: 'بسازید: «قیمت این چند است؟»', en: 'Build: How much is this?', zh: '组句：“这个多少钱？”' }),
              targetText: 'قیمت این چند است',
              audioText: 'قیمت این چند است؟',
              wordBank: ['است', 'قیمت', 'چند', 'این'],
              answerTokens: ['قیمت', 'این', 'چند', 'است'],
            },
          ],
        },
      ],
    },
    {
      id: 'fa-u3',
      title: pick(lang, { fa: 'سفر، شهرها و مسیر', en: 'Travel & Cities', zh: '旅行与城市' }),
      description: pick(lang, {
        fa: 'پرسیدن مسیر، تاکسی و رفت‌وآمد در شهر',
        en: 'Navigating cities, taxis, stations, and airports',
        zh: '城市问路、打车与机场词汇',
      }),
      colorTheme: 'sky',
      emoji: '🧭',
      lessons: [
        {
          id: 'fa-u3-l1',
          unitId: 'fa-u3',
          title: pick(lang, { fa: 'حمل‌ونقل و ایستگاه', en: 'Transport', zh: '交通与车站' }),
          subtitle: 'ایستگاه · تاکسی · فرودگاه',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Plane',
          vocab: [
            { id: 'fa-v15', target: 'ایستگاه', transliteration: 'īstgāh', native: pick(lang, { fa: 'ایستگاه', en: 'Station', zh: '车站' }), exampleTarget: 'ایستگاه قطار کجاست؟', exampleTranslit: 'Īstgāh-e ghatār kojāst?', exampleNative: pick(lang, { fa: 'ایستگاه قطار کجاست؟', en: 'Where is the train station?', zh: '火车站在哪里？' }) },
            { id: 'fa-v16', target: 'تاکسی', transliteration: 'tāksī', native: pick(lang, { fa: 'تاکسی', en: 'Taxi', zh: '出租车' }), exampleTarget: 'من یک تاکسی می‌خواهم.', exampleTranslit: 'Man yek tāksī mīkhāham.', exampleNative: pick(lang, { fa: 'من یک تاکسی می‌خواهم.', en: 'I want a taxi.', zh: '我需要一辆出租车。' }) },
            { id: 'fa-v17', target: 'فرودگاه', transliteration: 'forūdgāh', native: pick(lang, { fa: 'فرودگاه', en: 'Airport', zh: '机场' }), exampleTarget: 'لطفاً برویم فرودگاه.', exampleTranslit: 'Lotfan beravīm forūdgāh.', exampleNative: pick(lang, { fa: 'لطفاً برویم فرودگاه.', en: 'Please go to the airport.', zh: '请去机场。' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u3l1-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: '«فرودگاه» یعنی چه؟', en: 'What does «فرودگاه» mean?', zh: '“فرودگاه” 是什么意思？' }),
              options: [
                pick(lang, { fa: 'بازار', en: 'Market', zh: '市场' }),
                pick(lang, { fa: 'فرودگاه', en: 'Airport', zh: '机场' }),
                pick(lang, { fa: 'چایخانه', en: 'Tea house', zh: '茶馆' }),
              ],
              correctIndex: 1,
            },
          ],
        },
        {
          id: 'fa-u3-l2',
          unitId: 'fa-u3',
          title: pick(lang, { fa: 'جهت‌ها و خیابان', en: 'Directions', zh: '方向与街道' }),
          subtitle: 'خیابان · راست · چپ · مستقیم',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'MapPin',
          vocab: [
            { id: 'fa-v18', target: 'خیابان', transliteration: 'khīābān', native: pick(lang, { fa: 'خیابان', en: 'Street', zh: '街道' }), exampleTarget: 'این خیابان خیلی آرام است.', exampleTranslit: 'Īn khīābān kheili ārām ast.', exampleNative: pick(lang, { fa: 'این خیابان خیلی آرام است.', en: 'This street is very quiet.', zh: '这条街很安静。' }) },
            { id: 'fa-v19', target: 'راست', transliteration: 'rāst', native: pick(lang, { fa: 'راست', en: 'Right', zh: '右' }), exampleTarget: 'به راست بپیچید.', exampleTranslit: 'Beh rāst bepīchīd.', exampleNative: pick(lang, { fa: 'به راست بپیچید.', en: 'Turn right.', zh: '向右转。' }) },
            { id: 'fa-v20', target: 'چپ', transliteration: 'chap', native: pick(lang, { fa: 'چپ', en: 'Left', zh: '左' }), exampleTarget: 'خیابان اول سمت چپ.', exampleTranslit: 'Khīābān-e avval samt-e chap.', exampleNative: pick(lang, { fa: 'خیابان اول سمت چپ.', en: 'First street on the left.', zh: '左转第一条街。' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u3l2-e1`,
              type: 'pair-match',
              prompt: pick(lang, { fa: 'جهت‌ها را وصل کنید', en: 'Match Persian directions', zh: '匹配方向词汇' }),
              pairs: [
                { id: 'p1', target: 'راست', translit: 'rāst', native: pick(lang, { fa: 'راست', en: 'Right', zh: '右' }), audioText: 'راست' },
                { id: 'p2', target: 'چپ', translit: 'chap', native: pick(lang, { fa: 'چپ', en: 'Left', zh: '左' }), audioText: 'چپ' },
                { id: 'p3', target: 'خیابان', translit: 'khīābān', native: pick(lang, { fa: 'خیابان', en: 'Street', zh: '街道' }), audioText: 'خیابان' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'fa-u4',
      title: pick(lang, { fa: 'زندگی روزمره و خانواده', en: 'Daily Life & Family', zh: '日常生活与家庭' }),
      description: pick(lang, {
        fa: 'زمان‌ها، خانواده و دوستان در فارسی',
        en: 'Time expressions, family members, and everyday friends',
        zh: '时间表达、家庭与朋友',
      }),
      colorTheme: 'violet',
      emoji: '👨‍👩‍👧',
      lessons: [
        {
          id: 'fa-u4-l1',
          unitId: 'fa-u4',
          title: pick(lang, { fa: 'زمان و روزها', en: 'Time & Days', zh: '时间与日期' }),
          subtitle: 'امروز · فردا · صبح · شب',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Clock',
          vocab: [
            { id: 'fa-v21', target: 'امروز', transliteration: 'emrūz', native: pick(lang, { fa: 'امروز', en: 'Today', zh: '今天' }), exampleTarget: 'امروز هوا خوب است.', exampleTranslit: 'Emrūz havā khūb ast.', exampleNative: pick(lang, { fa: 'امروز هوا خوب است.', en: 'Today the weather is nice.', zh: '今天天气很好。' }) },
            { id: 'fa-v22', target: 'فردا', transliteration: 'fardā', native: pick(lang, { fa: 'فردا', en: 'Tomorrow', zh: '明天' }), exampleTarget: 'فردا می‌بینمت.', exampleTranslit: 'Fardā mī-bīnamet.', exampleNative: pick(lang, { fa: 'فردا می‌بینمت.', en: 'See you tomorrow.', zh: '明天见。' }) },
            { id: 'fa-v23', target: 'صبح', transliteration: 'sobh', native: pick(lang, { fa: 'صبح', en: 'Morning', zh: '早上' }), exampleTarget: 'صبح بخیر!', exampleTranslit: 'Sobh bekheir!', exampleNative: pick(lang, { fa: 'صبح بخیر!', en: 'Good morning!', zh: '早上好！' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u4l1-e1`,
              type: 'speaking',
              prompt: pick(lang, { fa: 'بگویید: «صبح بخیر!»', en: 'Say: Sobh bekheir! (Good morning)', zh: '跟读：Sobh bekheir! (早上好)' }),
              targetText: 'صبح بخیر',
              expectedSpeech: 'صبح بخیر',
              audioText: 'صبح بخیر!',
            },
          ],
        },
        {
          id: 'fa-u4-l2',
          unitId: 'fa-u4',
          title: pick(lang, { fa: 'خانواده و دوستان', en: 'Family & Friends', zh: '家庭与朋友' }),
          subtitle: 'خانواده · دوست · خانه',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Users',
          vocab: [
            { id: 'fa-v24', target: 'خانواده', transliteration: 'khānevādeh', native: pick(lang, { fa: 'خانواده', en: 'Family', zh: '家庭' }), exampleTarget: 'خانواده من بزرگ است.', exampleTranslit: 'Khānevādeh-ye man bozorg ast.', exampleNative: pick(lang, { fa: 'خانواده من بزرگ است.', en: 'My family is big.', zh: '我的家庭很大。' }) },
            { id: 'fa-v25', target: 'دوست', transliteration: 'dūst', native: pick(lang, { fa: 'دوست', en: 'Friend', zh: '朋友' }), exampleTarget: 'او دوست خوب من است.', exampleTranslit: 'Ū dūst-e khūb-e man ast.', exampleNative: pick(lang, { fa: 'او دوست خوب من است.', en: 'They are my good friend.', zh: '他/她是我的好朋友。' }) },
            { id: 'fa-v26', target: 'خانه', transliteration: 'khāneh', native: pick(lang, { fa: 'خانه', en: 'Home', zh: '家' }), exampleTarget: 'من در خانه هستم.', exampleTranslit: 'Man dar khāneh hastam.', exampleNative: pick(lang, { fa: 'من در خانه هستم.', en: 'I am at home.', zh: '我在家。' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u4l2-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: '«دوست» چه معنایی دارد؟', en: 'What does «دوست» (dūst) mean?', zh: '“دوست” (dūst) 是什么意思？' }),
              options: [
                pick(lang, { fa: 'خانه', en: 'Home', zh: '家' }),
                pick(lang, { fa: 'دوست', en: 'Friend', zh: '朋友' }),
                pick(lang, { fa: 'فردا', en: 'Tomorrow', zh: '明天' }),
              ],
              correctIndex: 1,
            },
          ],
        },
      ],
    },
    {
      id: 'fa-u5',
      title: pick(lang, { fa: 'مهمان‌نوازی ایرانی', en: 'Persian Hospitality', zh: '波斯待客之道' }),
      description: pick(lang, {
        fa: 'عبارت‌های گرم و صمیمی هنگام پذیرایی',
        en: 'Warm expressions used when hosting and dining together',
        zh: '做客与用餐时的温暖表达',
      }),
      colorTheme: 'rose',
      emoji: '🌹',
      lessons: [
        {
          id: 'fa-u5-l1',
          unitId: 'fa-u5',
          title: pick(lang, { fa: 'بفرمایید و نوش جان', en: 'Dining Phrases', zh: '餐桌礼仪用语' }),
          subtitle: 'بفرمایید · نوش جان · دست شما درد نکند',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Utensils',
          vocab: [
            { id: 'fa-v27', target: 'بفرمایید', transliteration: 'befarmāyīd', native: pick(lang, { fa: 'بفرمایید', en: 'Please go ahead / Here you go', zh: '请 / 给您' }), exampleTarget: 'بفرمایید، بنشینید.', exampleTranslit: 'Befarmāyīd, benshīnīd.', exampleNative: pick(lang, { fa: 'بفرمایید، بنشینید.', en: 'Please, have a seat.', zh: '请坐。' }) },
            { id: 'fa-v28', target: 'نوش جان', transliteration: 'nūsh-e jān', native: pick(lang, { fa: 'نوش جان', en: 'Enjoy your meal!', zh: '慢用 / 吃好喝好' }), exampleTarget: 'غذا حاضر است، نوش جان!', exampleTranslit: 'Ghazā hāzer ast, nūsh-e jān!', exampleNative: pick(lang, { fa: 'غذا حاضر است، نوش جان!', en: 'Food is ready, enjoy!', zh: '饭好了，慢用！' }) },
            { id: 'fa-v29', target: 'دست شما درد نکند', transliteration: 'dast-e shomā dard nakonad', native: pick(lang, { fa: 'دست شما درد نکند', en: 'Thank you (may your hand not ache)', zh: '辛苦您的双手（非常感谢）' }), exampleTarget: 'چای عالی بود، دست شما درد نکند.', exampleTranslit: 'Chāy ālī būd, dast-e shomā dard nakonad.', exampleNative: pick(lang, { fa: 'چای عالی بود، دست شما درد نکند.', en: 'The tea was great, thank you so much.', zh: '茶太棒了，非常感谢您。' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u5l1-e1`,
              type: 'flashcard',
              prompt: pick(lang, { fa: 'عبارت فرهنگی', en: 'Cultural Gem', zh: '文化表达' }),
              targetText: 'نوش جان',
              transliteration: 'nūsh-e jān',
              audioText: 'نوش جان',
              options: [pick(lang, { fa: 'گوارای وجود / نوش جان', en: 'Enjoy your meal! (elixir for the soul)', zh: '慢用（愿美味滋润心灵）' })],
              exampleTarget: 'نوش جان!',
              exampleTranslit: 'Nūsh-e jān!',
              exampleNative: pick(lang, { fa: 'نوش جان!', en: 'Enjoy!', zh: '慢用！' }),
            },
          ],
        },
        {
          id: 'fa-u5-l2',
          unitId: 'fa-u5',
          title: pick(lang, { fa: 'قدردانی و خداحافظی گرم', en: 'Warm Farewells', zh: '温暖道别' }),
          subtitle: 'خوش آمدید · به سلامت · باز هم بیایید',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Smile',
          vocab: [
            { id: 'fa-v30', target: 'خوش آمدید', transliteration: 'khosh āmadīd', native: pick(lang, { fa: 'خوش آمدید', en: 'Welcome', zh: '欢迎' }), exampleTarget: 'به خانه ما خوش آمدید.', exampleTranslit: 'Beh khāneh-ye mā khosh āmadīd.', exampleNative: pick(lang, { fa: 'به خانه ما خوش آمدید.', en: 'Welcome to our home.', zh: '欢迎来我们家。' }) },
            { id: 'fa-v31', target: 'به سلامت', transliteration: 'beh salāmat', native: pick(lang, { fa: 'به سلامت', en: 'Safe travels / Farewell', zh: '一路平安 / 再见' }), exampleTarget: 'خداحافظ، به سلامت!', exampleTranslit: 'Khodāhāfez, beh salāmat!', exampleNative: pick(lang, { fa: 'خداحافظ، به سلامت!', en: 'Goodbye, safe travels!', zh: '再见，一路平安！' }) },
            { id: 'fa-v32', target: 'خیلی خوش گذشت', transliteration: 'kheili khosh gozasht', native: pick(lang, { fa: 'خیلی خوش گذشت', en: 'I had a great time', zh: '我玩得很开心' }), exampleTarget: 'امشب خیلی خوش گذشت.', exampleTranslit: 'Emshab kheili khosh gozasht.', exampleNative: pick(lang, { fa: 'امشب خیلی خوش گذشت.', en: 'Tonight was wonderful.', zh: '今晚非常愉快。' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u5l2-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: 'هنگام ورود مهمان چه می‌گوییم؟', en: 'How to welcome a guest?', zh: '欢迎客人来家里怎么说？' }),
              options: ['خوش آمدید', 'نوش جان', 'خداحافظ'],
              correctIndex: 0,
            },
          ],
        },
      ],
    },
    {
      id: 'fa-u6',
      title: pick(lang, { fa: 'فرهنگ و اصطلاحات فارسی', en: 'Culture & Expressions', zh: '文化与地道表达' }),
      description: pick(lang, {
        fa: 'عبارت‌های پرکاربرد و صمیمی در فرهنگ فارسی',
        en: 'Beloved everyday idioms and respectful expressions',
        zh: '波斯语中最受欢迎的礼貌与日常表达',
      }),
      colorTheme: 'emerald',
      emoji: '✨',
      lessons: [
        {
          id: 'fa-u6-l1',
          unitId: 'fa-u6',
          title: pick(lang, { fa: 'چشم، با اجازه و موفقیت', en: 'Respectful Idioms', zh: '礼貌习惯用语' }),
          subtitle: 'چشم · با اجازه · موفق باشید',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Star',
          vocab: [
            { id: 'fa-v33', target: 'چشم', transliteration: 'chashm', native: pick(lang, { fa: 'چشم (با کمال میل)', en: 'Of course / Gladly (lit. upon my eye)', zh: '好的 / 遵命（字面：放在眼里）' }), exampleTarget: 'چشم، حتماً انجام می‌دهم.', exampleTranslit: 'Chashm, hatman anjām mī-daham.', exampleNative: pick(lang, { fa: 'چشم، حتماً انجام می‌دهم.', en: 'Certainly, I will surely do it.', zh: '好的，我一定做到。' }) },
            { id: 'fa-v34', target: 'با اجازه', transliteration: 'bā ejāzeh', native: pick(lang, { fa: 'با اجازه', en: 'With your permission', zh: '失陪了 / 请允许' }), exampleTarget: 'با اجازه شما، باید بروم.', exampleTranslit: 'Bā ejāzeh-ye shomā, bāyad beravam.', exampleNative: pick(lang, { fa: 'با اجازه شما، باید بروم.', en: 'With your permission, I must go.', zh: '请允许我告辞。' }) },
            { id: 'fa-v35', target: 'موفق باشید', transliteration: 'movaffagh bāshīd', native: pick(lang, { fa: 'موفق باشید', en: 'Best of luck / Succeed!', zh: '祝您成功！' }), exampleTarget: 'در کارتان موفق باشید.', exampleTranslit: 'Dar kāretān movaffagh bāshīd.', exampleNative: pick(lang, { fa: 'در کارتان موفق باشید.', en: 'Best of luck in your work.', zh: '祝您工作顺利。' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u6l1-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: '«چشم» در پاسخ محترمانه یعنی چه؟', en: 'What does polite «چشم» mean?', zh: '礼貌回复中的 «چشم» 是什么意思？' }),
              options: [
                pick(lang, { fa: 'نه، نمی‌توانم', en: 'No, I cannot', zh: '不行' }),
                pick(lang, { fa: 'بله، حتماً (با کمال میل)', en: 'Yes, gladly / Certainly', zh: '好的，没问题' }),
                pick(lang, { fa: 'خداحافظ', en: 'Goodbye', zh: '再见' }),
              ],
              correctIndex: 1,
            },
          ],
        },
        {
          id: 'fa-u6-l2',
          unitId: 'fa-u6',
          title: pick(lang, { fa: 'سلامتی و آرزوهای خوب', en: 'Good Wishes', zh: '美好祝愿' }),
          subtitle: 'سلامت باشید · خوشبختم · خیلی زیباست',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Sparkles',
          vocab: [
            { id: 'fa-v36', target: 'سلامت باشید', transliteration: 'salāmat bāshīd', native: pick(lang, { fa: 'سلامت باشید', en: 'Stay healthy / Bless you', zh: '祝您健康' }), exampleTarget: 'ممنون، سلامت باشید.', exampleTranslit: 'Mamnūn, salāmat bāshīd.', exampleNative: pick(lang, { fa: 'ممنون، سلامت باشید.', en: 'Thanks, stay healthy.', zh: '谢谢，祝您健康。' }) },
            { id: 'fa-v37', target: 'خوشبختم', transliteration: 'khoshbakhtam', native: pick(lang, { fa: 'خوشبختم', en: 'Nice to meet you', zh: '很高兴认识您' }), exampleTarget: 'از آشنایی با شما خوشبختم.', exampleTranslit: 'Az āshnāyī bā shomā khoshbakhtam.', exampleNative: pick(lang, { fa: 'از آشنایی با شما خوشبختم.', en: 'Pleased to meet you.', zh: '很高兴认识您。' }) },
            { id: 'fa-v38', target: 'خیلی زیباست', transliteration: 'kheili zībāst', native: pick(lang, { fa: 'خیلی زیباست', en: 'It is very beautiful', zh: '非常漂亮' }), exampleTarget: 'اصفهان خیلی زیباست.', exampleTranslit: 'Esfahān kheili zībāst.', exampleNative: pick(lang, { fa: 'اصفهان خیلی زیباست.', en: 'Isfahan is very beautiful.', zh: '伊斯法罕非常漂亮。' }) },
          ],
          exercises: [
            {
              id: `${lang}-fa-u6l2-e1`,
              type: 'speaking',
              prompt: pick(lang, { fa: 'بگویید: «خیلی زیباست!»', en: 'Say: Kheili zībāst! (Very beautiful)', zh: '跟读：Kheili zībāst! (非常漂亮)' }),
              targetText: 'خیلی زیباست',
              expectedSpeech: 'خیلی زیباست',
              audioText: 'خیلی زیباست!',
            },
          ],
        },
      ],
    },
  ];
}

export const EN_TO_FA_COURSE: LanguagePairCourse = {
  id: 'en->fa',
  nativeLang: 'en',
  targetLang: 'fa',
  title: 'Persian Mastery (6 Units / 12 Lessons)',
  subtitle: "Greetings, Ta'arof, Bazaar, Travel, Hospitality & Culture with 84 interactive drills",
  units: boostCourseUnits(buildPersianUnits('en'), 'en', 'fa', 7),
};

export const ZH_TO_FA_COURSE: LanguagePairCourse = {
  id: 'zh->fa',
  nativeLang: 'zh',
  targetLang: 'fa',
  title: '波斯语全程进阶（6单元 / 12课）',
  subtitle: '涵盖问候、礼让文化、巴扎购物、旅行与待客之道（84道互动练习）',
  units: boostCourseUnits(buildPersianUnits('zh'), 'zh', 'fa', 7),
};
