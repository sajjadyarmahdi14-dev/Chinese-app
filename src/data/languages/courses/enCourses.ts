import type { UILanguageId } from '../../../types/app';
import type { CourseUnit, LanguagePairCourse } from '../types';
import { boostCourseUnits } from './exerciseBoost';

type L = Record<UILanguageId, string>;

function pick(lang: UILanguageId, text: L): string {
  return text[lang] ?? text.en;
}

function buildEnglishUnits(lang: 'fa' | 'zh'): CourseUnit[] {
  return [
    {
      id: 'en-u1',
      title: pick(lang, { fa: 'سلام و معرفی', en: 'Greetings', zh: '问候与自我介绍' }),
      description: pick(lang, {
        fa: 'عبارت‌های پرکاربرد انگلیسی برای شروع مکالمه و احوال‌پرسی',
        en: 'Core everyday English greetings',
        zh: '掌握最常用的英语打招呼与介绍表达',
      }),
      colorTheme: 'sky',
      emoji: '🇬🇧',
      lessons: [
        {
          id: 'en-u1-l1',
          unitId: 'en-u1',
          title: pick(lang, { fa: 'سلام و احوال‌پرسی', en: 'Hello & Name', zh: '你好与谢谢' }),
          subtitle: 'Hello · Thank you · Please · Goodbye',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Sparkles',
          vocab: [
            { id: 'en-v1', target: 'Hello', transliteration: '/həˈloʊ/', native: pick(lang, { fa: 'سلام', en: 'Hello', zh: '你好' }), exampleTarget: 'Hello, nice to meet you!', exampleNative: pick(lang, { fa: 'سلام، از آشنایی با شما خوشبختم!', en: 'Hello, nice to meet you!', zh: '你好，很高兴认识你！' }) },
            { id: 'en-v2', target: 'Thank you', transliteration: '/θæŋk juː/', native: pick(lang, { fa: 'متشکرم', en: 'Thank you', zh: '谢谢' }), exampleTarget: 'Thank you for your help.', exampleNative: pick(lang, { fa: 'ممنون از کمکت.', en: 'Thank you for your help.', zh: '谢谢你的帮助。' }) },
            { id: 'en-v3', target: 'Please', transliteration: '/pliːz/', native: pick(lang, { fa: 'لطفاً', en: 'Please', zh: '请' }), exampleTarget: 'Water, please.', exampleNative: pick(lang, { fa: 'لطفاً آب.', en: 'Water, please.', zh: '请给我水。' }) },
            { id: 'en-v4', target: 'Goodbye', transliteration: '/ɡʊdˈbaɪ/', native: pick(lang, { fa: 'خداحافظ', en: 'Goodbye', zh: '再见' }), exampleTarget: 'Goodbye, see you soon!', exampleNative: pick(lang, { fa: 'خداحافظ، به‌زودی می‌بینمت!', en: 'Goodbye, see you soon!', zh: '再见，很快见！' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u1l1-e1`,
              type: 'flashcard',
              prompt: pick(lang, { fa: 'کارت لغت جدید', en: 'New Word', zh: '新词汇卡片' }),
              targetText: 'Nice to meet you',
              transliteration: '/naɪs tuː miːt juː/',
              audioText: 'Nice to meet you',
              options: [pick(lang, { fa: 'از آشنایی با شما خوشبختم', en: 'Nice to meet you', zh: '很高兴认识你' })],
              exampleTarget: 'Hello! Nice to meet you.',
              exampleNative: pick(lang, { fa: 'سلام! از آشنایی با شما خوشبختم.', en: 'Hello! Nice to meet you.', zh: '你好！很高兴认识你。' }),
            },
            {
              id: `${lang}-en-u1l1-e2`,
              type: 'word-bank',
              prompt: pick(lang, { fa: 'جمله را بسازید: «اسم من سارا است»', en: 'Build: My name is Sara', zh: '组句：“我叫萨拉”' }),
              targetText: 'My name is Sara',
              audioText: 'My name is Sara',
              wordBank: ['is', 'My', 'Sara', 'name', 'Hello'],
              answerTokens: ['My', 'name', 'is', 'Sara'],
            },
          ],
        },
        {
          id: 'en-u1-l2',
          unitId: 'en-u1',
          title: pick(lang, { fa: 'معرفی و ادب روزمره', en: 'Polite Replies', zh: '礼貌回应' }),
          subtitle: "Excuse me · You're welcome · How are you?",
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'MessageCircle',
          vocab: [
            { id: 'en-v5', target: 'Excuse me', transliteration: '/ɪkˈskjuːz miː/', native: pick(lang, { fa: 'ببخشید (برای جلب توجه)', en: 'Excuse me', zh: '请问 / 打扰一下' }), exampleTarget: 'Excuse me, may I ask a question?', exampleNative: pick(lang, { fa: 'ببخشید، می‌توانم یک سؤال بپرسم؟', en: 'Excuse me, may I ask a question?', zh: '打扰一下，我可以问个问题吗？' }) },
            { id: 'en-v6', target: "You're welcome", transliteration: '/jʊər ˈwelkəm/', native: pick(lang, { fa: 'خواهش می‌کنم', en: "You're welcome", zh: '不客气' }), exampleTarget: "You're very welcome!", exampleNative: pick(lang, { fa: 'خواهش می‌کنم، قابلی ندارد!', en: "You're very welcome!", zh: '非常不客气！' }) },
            { id: 'en-v7', target: 'See you tomorrow', transliteration: '/siː juː təˈmɑːroʊ/', native: pick(lang, { fa: 'فردا می‌بینمت', en: 'See you tomorrow', zh: '明天见' }), exampleTarget: 'Have a nice day, see you tomorrow!', exampleNative: pick(lang, { fa: 'روز خوبی داشته باشی، فردا می‌بینمت!', en: 'Have a nice day, see you tomorrow!', zh: '祝你今天愉快，明天见！' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u1l2-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: 'در پاسخ به «Thank you!» چه می‌گوییم؟', en: 'Reply to Thank you!', zh: '听到 Thank you! 该怎么礼貌回应？' }),
              audioText: "You're welcome",
              options: ["You're welcome", 'Excuse me', 'Good night', 'Goodbye'],
              correctIndex: 0,
              explanation: pick(lang, { fa: 'You’re welcome پاسخ رایج و مؤدبانه به تشکر است.', en: "You're welcome is the standard reply.", zh: "You're welcome 是最常用的礼貌回应。" }),
            },
          ],
        },
      ],
    },
    {
      id: 'en-u2',
      title: pick(lang, { fa: 'کافه، غذا و رستوران', en: 'Cafe & Dining', zh: '咖啡馆与餐饮' }),
      description: pick(lang, {
        fa: 'سفارش نوشیدنی، غذا و درخواست صورتحساب در رستوران',
        en: 'Ordering drinks, meals, and asking for the bill',
        zh: '点饮料、点餐与礼貌结账',
      }),
      colorTheme: 'amber',
      emoji: '☕',
      lessons: [
        {
          id: 'en-u2-l1',
          unitId: 'en-u2',
          title: pick(lang, { fa: 'سفارش در کافه', en: 'At the Cafe', zh: '咖啡馆点单' }),
          subtitle: 'Coffee · Tea · Cold water · Sugar',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Coffee',
          vocab: [
            { id: 'en-v8', target: 'Coffee', transliteration: '/ˈkɔːfi/', native: pick(lang, { fa: 'قهوه', en: 'Coffee', zh: '咖啡' }), exampleTarget: 'One hot coffee, please.', exampleNative: pick(lang, { fa: 'لطفاً یک قهوه داغ.', en: 'One hot coffee, please.', zh: '请给我一杯热咖啡。' }) },
            { id: 'en-v9', target: 'Hot tea', transliteration: '/hɑːt tiː/', native: pick(lang, { fa: 'چای داغ', en: 'Hot tea', zh: '热茶' }), exampleTarget: 'I would like hot tea.', exampleNative: pick(lang, { fa: 'من چای داغ می‌خواهم.', en: 'I would like hot tea.', zh: '我想要热茶。' }) },
            { id: 'en-v10', target: 'Water', transliteration: '/ˈwɔːtər/', native: pick(lang, { fa: 'آب', en: 'Water', zh: '水' }), exampleTarget: 'A glass of cold water, please.', exampleNative: pick(lang, { fa: 'لطفاً یک لیوان آب سرد.', en: 'A glass of cold water, please.', zh: '请给我一杯冷水。' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u2l1-e1`,
              type: 'word-bank',
              prompt: pick(lang, { fa: 'جمله را بسازید: «لطفاً یک قهوه»', en: 'Build: One coffee please', zh: '组句：“请给我一杯咖啡”' }),
              targetText: 'One coffee please',
              audioText: 'One coffee, please.',
              wordBank: ['please', 'coffee', 'One', 'tea'],
              answerTokens: ['One', 'coffee', 'please'],
            },
          ],
        },
        {
          id: 'en-u2-l2',
          unitId: 'en-u2',
          title: pick(lang, { fa: 'منو و صورتحساب', en: 'Menu & Bill', zh: '菜单与结账' }),
          subtitle: 'Menu · Delicious · The bill, please',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Utensils',
          vocab: [
            { id: 'en-v11', target: 'The menu', transliteration: '/ðə ˈmenjuː/', native: pick(lang, { fa: 'منوی غذا', en: 'The menu', zh: '菜单' }), exampleTarget: 'Could we see the menu?', exampleNative: pick(lang, { fa: 'می‌توانیم منو را ببینیم؟', en: 'Could we see the menu?', zh: '能看一下菜单吗？' }) },
            { id: 'en-v12', target: 'Delicious', transliteration: '/dɪˈlɪʃəs/', native: pick(lang, { fa: 'خوشمزه', en: 'Delicious', zh: '美味' }), exampleTarget: 'This soup is very delicious.', exampleNative: pick(lang, { fa: 'این سوپ خیلی خوشمزه است.', en: 'This soup is very delicious.', zh: '这个汤很美味。' }) },
            { id: 'en-v13', target: 'The bill', transliteration: '/ðə bɪl/', native: pick(lang, { fa: 'صورتحساب', en: 'The bill', zh: '账单' }), exampleTarget: 'Could I have the bill, please?', exampleNative: pick(lang, { fa: 'می‌توانم صورتحساب را داشته باشم؟', en: 'Could I have the bill, please?', zh: '请给我账单好吗？' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u2l2-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: 'مودبانه‌ترین روش درخواست صورتحساب کدام است؟', en: 'Polite bill request', zh: '哪种结账表达最礼貌？' }),
              options: ['Bill now!', 'Could I have the bill, please?', 'Give money.', 'Where food?'],
              correctIndex: 1,
            },
          ],
        },
      ],
    },
    {
      id: 'en-u3',
      title: pick(lang, { fa: 'سفر، حمل‌ونقل و مسیر', en: 'Travel & Directions', zh: '出行与问路' }),
      description: pick(lang, {
        fa: 'پرسیدن مسیر، خرید بلیط و مکالمه در فرودگاه',
        en: 'Asking for directions, buying tickets, and airport basics',
        zh: '问路、买票与机场常用英语',
      }),
      colorTheme: 'emerald',
      emoji: '✈️',
      lessons: [
        {
          id: 'en-u3-l1',
          unitId: 'en-u3',
          title: pick(lang, { fa: 'پرسیدن آدرس و مسیر', en: 'Directions', zh: '询问路线' }),
          subtitle: 'Station · Turn left · Straight ahead',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'MapPin',
          vocab: [
            { id: 'en-v14', target: 'Station', transliteration: '/ˈsteɪʃən/', native: pick(lang, { fa: 'ایستگاه', en: 'Station', zh: '车站' }), exampleTarget: 'Where is the train station?', exampleNative: pick(lang, { fa: 'ایستگاه قطار کجاست؟', en: 'Where is the train station?', zh: '火车站在哪里？' }) },
            { id: 'en-v15', target: 'Turn left', transliteration: '/tɜːrn left/', native: pick(lang, { fa: 'به چپ بپیچید', en: 'Turn left', zh: '向左转' }), exampleTarget: 'Turn left at the corner.', exampleNative: pick(lang, { fa: 'سر پیچ به چپ بپیچید.', en: 'Turn left at the corner.', zh: '在拐角处左转。' }) },
            { id: 'en-v16', target: 'Straight ahead', transliteration: '/streɪt əˈhed/', native: pick(lang, { fa: 'مستقیم جلو', en: 'Straight ahead', zh: '直走' }), exampleTarget: 'Go straight ahead for two blocks.', exampleNative: pick(lang, { fa: 'دو خیابان مستقیم بروید.', en: 'Go straight ahead for two blocks.', zh: '直走两个街区。' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u3l1-e1`,
              type: 'word-bank',
              prompt: pick(lang, { fa: 'جمله را بسازید: «ایستگاه قطار کجاست؟»', en: 'Build: Where is the train station?', zh: '组句：“火车站在哪里？”' }),
              targetText: 'Where is the train station',
              audioText: 'Where is the train station?',
              wordBank: ['station', 'Where', 'train', 'is', 'the'],
              answerTokens: ['Where', 'is', 'the', 'train', 'station'],
            },
          ],
        },
        {
          id: 'en-u3-l2',
          unitId: 'en-u3',
          title: pick(lang, { fa: 'بلیط و فرودگاه', en: 'Airport & Tickets', zh: '机票与机场' }),
          subtitle: 'Ticket · Passport · Gate · Boarding',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Plane',
          vocab: [
            { id: 'en-v17', target: 'Ticket', transliteration: '/ˈtɪkɪt/', native: pick(lang, { fa: 'بلیط', en: 'Ticket', zh: '票' }), exampleTarget: 'One round-trip ticket, please.', exampleNative: pick(lang, { fa: 'لطفاً یک بلیط رفت‌وبرگشت.', en: 'One round-trip ticket, please.', zh: '请给我一张往返票。' }) },
            { id: 'en-v18', target: 'Passport', transliteration: '/ˈpæspɔːrt/', native: pick(lang, { fa: 'گذرنامه', en: 'Passport', zh: '护照' }), exampleTarget: 'Here is my passport.', exampleNative: pick(lang, { fa: 'این گذرنامه من است.', en: 'Here is my passport.', zh: '这是我的护照。' }) },
            { id: 'en-v19', target: 'Boarding gate', transliteration: '/ˈbɔːrdɪŋ ɡeɪt/', native: pick(lang, { fa: 'گیت پرواز', en: 'Boarding gate', zh: '登机口' }), exampleTarget: 'Where is boarding gate five?', exampleNative: pick(lang, { fa: 'گیت پرواز شماره پنج کجاست؟', en: 'Where is boarding gate five?', zh: '5号登机口在哪里？' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u3l2-e1`,
              type: 'listening',
              prompt: pick(lang, { fa: 'گوش دهید: مسافر چه می‌پرسد؟', en: 'Listen to the question', zh: '听音频并选择含义' }),
              audioText: 'Where is boarding gate five?',
              options: [
                pick(lang, { fa: 'ساعت پرواز چند است؟', en: 'When is the flight?', zh: '航班几点起飞？' }),
                pick(lang, { fa: 'گیت پرواز پنج کجاست؟', en: 'Where is gate five?', zh: '5号登机口在哪？' }),
                pick(lang, { fa: 'قیمت بلیط چقدر است؟', en: 'How much is the ticket?', zh: '票多少钱？' }),
              ],
              correctIndex: 1,
            },
          ],
        },
      ],
    },
    {
      id: 'en-u4',
      title: pick(lang, { fa: 'خرید و کارهای روزمره', en: 'Shopping & Errands', zh: '购物与日常' }),
      description: pick(lang, {
        fa: 'پرسیدن قیمت، تخفیف، سایز و رسید خرید',
        en: 'Prices, discounts, sizes, and receipts',
        zh: '询价、打折、尺码与小票',
      }),
      colorTheme: 'violet',
      emoji: '🛍️',
      lessons: [
        {
          id: 'en-u4-l1',
          unitId: 'en-u4',
          title: pick(lang, { fa: 'قیمت و تخفیف', en: 'Price & Discount', zh: '价格与折扣' }),
          subtitle: 'How much? · Discount · Expensive',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'ShoppingBag',
          vocab: [
            { id: 'en-v20', target: 'How much?', transliteration: '/haʊ mʌtʃ/', native: pick(lang, { fa: 'چقدر می‌شود؟', en: 'How much?', zh: '多少钱？' }), exampleTarget: 'How much is this jacket?', exampleNative: pick(lang, { fa: 'قیمت این کاپشن چقدر است؟', en: 'How much is this jacket?', zh: '这件夹克多少钱？' }) },
            { id: 'en-v21', target: 'Discount', transliteration: '/ˈdɪskaʊnt/', native: pick(lang, { fa: 'تخفیف', en: 'Discount', zh: '折扣' }), exampleTarget: 'Is there a student discount?', exampleNative: pick(lang, { fa: 'آیا تخفیف دانشجویی دارید؟', en: 'Is there a student discount?', zh: '有学生折扣吗？' }) },
            { id: 'en-v22', target: 'Receipt', transliteration: '/rɪˈsiːt/', native: pick(lang, { fa: 'رسید خرید', en: 'Receipt', zh: '小票' }), exampleTarget: 'Can I have a receipt, please?', exampleNative: pick(lang, { fa: 'می‌توانم رسید داشته باشم؟', en: 'Can I have a receipt, please?', zh: '请给我小票好吗？' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u4l1-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: 'حرف بی‌صدا در کلمه «Receipt» کدام است؟', en: 'Silent letter in Receipt', zh: '“Receipt” 中哪个字母不发音？' }),
              options: ['r', 'p', 't', 'c'],
              correctIndex: 1,
              explanation: pick(lang, { fa: 'حرف p در receipt خوانده نمی‌شود (/rɪˈsiːt/).', en: 'The letter p is silent in receipt.', zh: 'receipt 中的字母 p 不发音。' }),
            },
          ],
        },
        {
          id: 'en-u4-l2',
          unitId: 'en-u4',
          title: pick(lang, { fa: 'سایز و پرو لباس', en: 'Sizes & Fitting', zh: '尺码与试穿' }),
          subtitle: 'Size · Try on · Too big',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Shirt',
          vocab: [
            { id: 'en-v23', target: 'Try on', transliteration: '/traɪ ɑːn/', native: pick(lang, { fa: 'پرو کردن', en: 'Try on', zh: '试穿' }), exampleTarget: 'Can I try this shirt on?', exampleNative: pick(lang, { fa: 'می‌توانم این پیراهن را پرو کنم؟', en: 'Can I try this shirt on?', zh: '我可以试穿这件衬衫吗？' }) },
            { id: 'en-v24', target: 'Medium size', transliteration: '/ˈmiːdiəm saɪz/', native: pick(lang, { fa: 'سایز متوسط', en: 'Medium size', zh: '中号' }), exampleTarget: 'Do you have a medium size?', exampleNative: pick(lang, { fa: 'سایز متوسط دارید؟', en: 'Do you have a medium size?', zh: '有中号吗？' }) },
            { id: 'en-v25', target: 'Pay by card', transliteration: '/peɪ baɪ kɑːrd/', native: pick(lang, { fa: 'پرداخت با کارت', en: 'Pay by card', zh: '刷卡支付' }), exampleTarget: 'I would like to pay by card.', exampleNative: pick(lang, { fa: 'می‌خواهم با کارت پرداخت کنم.', en: 'I would like to pay by card.', zh: '我想刷卡支付。' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u4l2-e1`,
              type: 'word-bank',
              prompt: pick(lang, { fa: 'جمله را بسازید: «می‌خواهم با کارت پرداخت کنم»', en: 'Build: Pay by card', zh: '组句：“我想刷卡支付”' }),
              targetText: 'Can I pay by card',
              audioText: 'Can I pay by card?',
              wordBank: ['card', 'pay', 'Can', 'by', 'I'],
              answerTokens: ['Can', 'I', 'pay', 'by', 'card'],
            },
          ],
        },
      ],
    },
    {
      id: 'en-u5',
      title: pick(lang, { fa: 'کار، تحصیل و برنامه‌ریزی', en: 'Work & Study', zh: '工作与学习' }),
      description: pick(lang, {
        fa: 'واژگان کلیدی جلسات، ایمیل حرفه‌ای و زمان‌بندی',
        en: 'Meetings, deadlines, emails, and schedules',
        zh: '会议、截止日期、邮件与日程安排',
      }),
      colorTheme: 'rose',
      emoji: '💼',
      lessons: [
        {
          id: 'en-u5-l1',
          unitId: 'en-u5',
          title: pick(lang, { fa: 'جلسه و ایمیل کاری', en: 'Meetings & Emails', zh: '会议与邮件' }),
          subtitle: 'Meeting · Deadline · Schedule',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Briefcase',
          vocab: [
            { id: 'en-v26', target: 'Meeting', transliteration: '/ˈmiːtɪŋ/', native: pick(lang, { fa: 'جلسه', en: 'Meeting', zh: '会议' }), exampleTarget: 'The meeting starts at ten.', exampleNative: pick(lang, { fa: 'جلسه ساعت ده شروع می‌شود.', en: 'The meeting starts at ten.', zh: '会议十点开始。' }) },
            { id: 'en-v27', target: 'Deadline', transliteration: '/ˈdedlaɪn/', native: pick(lang, { fa: 'مهلت تحویل', en: 'Deadline', zh: '截止日期' }), exampleTarget: 'Friday is the project deadline.', exampleNative: pick(lang, { fa: 'جمعه مهلت تحویل پروژه است.', en: 'Friday is the project deadline.', zh: '周五是项目截止日期。' }) },
            { id: 'en-v28', target: 'Schedule', transliteration: '/ˈskedʒuːl/', native: pick(lang, { fa: 'برنامه زمانی', en: 'Schedule', zh: '日程表' }), exampleTarget: 'Let me check my schedule.', exampleNative: pick(lang, { fa: 'بگذارید برنامه‌ام را چک کنم.', en: 'Let me check my schedule.', zh: '让我查一下我的日程。' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u5l1-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: 'معنای «Deadline» چیست؟', en: 'Meaning of deadline', zh: '“Deadline” 是什么意思？' }),
              options: [
                pick(lang, { fa: 'استراحت', en: 'break', zh: '休息' }),
                pick(lang, { fa: 'مهلت پایانی تحویل', en: 'final due date', zh: '最终截止日期' }),
                pick(lang, { fa: 'حقوق', en: 'salary', zh: '工资' }),
              ],
              correctIndex: 1,
            },
          ],
        },
        {
          id: 'en-u5-l2',
          unitId: 'en-u5',
          title: pick(lang, { fa: 'تعیین قرار و پیگیری', en: 'Follow-ups', zh: '预约与跟进' }),
          subtitle: 'Available · Confirm · Follow up',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Calendar',
          vocab: [
            { id: 'en-v29', target: 'Available', transliteration: '/əˈveɪləbəl/', native: pick(lang, { fa: 'در دسترس / آزاد', en: 'Available', zh: '有空 / 可用' }), exampleTarget: 'Are you available tomorrow?', exampleNative: pick(lang, { fa: 'آیا فردا وقت آزاد دارید؟', en: 'Are you available tomorrow?', zh: '你明天有空吗？' }) },
            { id: 'en-v30', target: 'Confirm', transliteration: '/kənˈfɜːrm/', native: pick(lang, { fa: 'تأیید کردن', en: 'Confirm', zh: '确认' }), exampleTarget: 'Please confirm by email.', exampleNative: pick(lang, { fa: 'لطفاً با ایمیل تأیید کنید.', en: 'Please confirm by email.', zh: '请通过邮件确认。' }) },
            { id: 'en-v31', target: 'Follow up', transliteration: '/ˈfɑːloʊ ʌp/', native: pick(lang, { fa: 'پیگیری کردن', en: 'Follow up', zh: '跟进' }), exampleTarget: 'I will follow up next week.', exampleNative: pick(lang, { fa: 'هفته آینده پیگیری می‌کنم.', en: 'I will follow up next week.', zh: '我下周会跟进。' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u5l2-e1`,
              type: 'speaking',
              prompt: pick(lang, { fa: 'بگویید: «Are you available tomorrow?»', en: 'Say: Are you available tomorrow?', zh: '跟读：Are you available tomorrow?' }),
              targetText: 'Are you available tomorrow',
              expectedSpeech: 'Are you available tomorrow',
              audioText: 'Are you available tomorrow?',
            },
          ],
        },
      ],
    },
    {
      id: 'en-u6',
      title: pick(lang, { fa: 'فرهنگ و اصطلاحات طبیعی', en: 'Culture & Idioms', zh: '文化与地道习语' }),
      description: pick(lang, {
        fa: 'اصطلاحات پرکاربرد انگلیسی که سخنرانی شما را طبیعی‌تر می‌کند',
        en: 'High-frequency idioms used in real daily conversations',
        zh: '让口语更自然的地道高频习语',
      }),
      colorTheme: 'emerald',
      emoji: '🌟',
      lessons: [
        {
          id: 'en-u6-l1',
          unitId: 'en-u6',
          title: pick(lang, { fa: 'اصطلاحات روزمره محبوب', en: 'Everyday Idioms', zh: '日常习语' }),
          subtitle: 'Piece of cake · Break a leg · Call it a day',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Star',
          vocab: [
            { id: 'en-v32', target: 'Piece of cake', transliteration: '/piːs əv keɪk/', native: pick(lang, { fa: 'خیلی آسان (مثل آب خوردن)', en: 'Very easy', zh: '小菜一碟' }), exampleTarget: 'The exam was a piece of cake.', exampleNative: pick(lang, { fa: 'امتحان مثل آب خوردن بود.', en: 'The exam was a piece of cake.', zh: '考试简直小菜一碟。' }) },
            { id: 'en-v33', target: 'Break a leg', transliteration: '/breɪk ə leɡ/', native: pick(lang, { fa: 'موفق باشی!', en: 'Good luck!', zh: '祝你好运！' }), exampleTarget: 'Break a leg in your interview!', exampleNative: pick(lang, { fa: 'در مصاحبه‌ات موفق باشی!', en: 'Break a leg in your interview!', zh: '祝你面试顺利！' }) },
            { id: 'en-v34', target: 'Call it a day', transliteration: '/kɔːl ɪt ə deɪ/', native: pick(lang, { fa: 'برای امروز بس است', en: 'Stop working for today', zh: '今天就到这里' }), exampleTarget: "Let's call it a day.", exampleNative: pick(lang, { fa: 'بیایید برای امروز تمامش کنیم.', en: "Let's call it a day.", zh: '今天就先收工吧。' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u6l1-e1`,
              type: 'multiple-choice',
              prompt: pick(lang, { fa: 'اصطلاح «Piece of cake» به چه معناست؟', en: 'Meaning of Piece of cake', zh: '“Piece of cake” 的意思是？' }),
              options: [
                pick(lang, { fa: 'خیلی سخت', en: 'Very difficult', zh: '非常难' }),
                pick(lang, { fa: 'بسیار آسان', en: 'Very easy', zh: '非常简单' }),
                pick(lang, { fa: 'خیلی گران', en: 'Very expensive', zh: '非常贵' }),
              ],
              correctIndex: 1,
            },
          ],
        },
        {
          id: 'en-u6-l2',
          unitId: 'en-u6',
          title: pick(lang, { fa: 'همدلی و توافق در گفتگو', en: 'Conversational Nuance', zh: '交流默契表达' }),
          subtitle: 'On the same page · Make sense · No worries',
          xpReward: 30,
          estimatedMinutes: 4,
          icon: 'Heart',
          vocab: [
            { id: 'en-v35', target: 'On the same page', transliteration: '/ɑːn ðə seɪm peɪdʒ/', native: pick(lang, { fa: 'هم‌نظر / هم‌فکر', en: 'In agreement', zh: '达成共识' }), exampleTarget: 'Glad we are on the same page.', exampleNative: pick(lang, { fa: 'خوشحالم که هم‌نظریم.', en: 'Glad we are on the same page.', zh: '很高兴我们想法一致。' }) },
            { id: 'en-v36', target: 'Makes sense', transliteration: '/meɪks sens/', native: pick(lang, { fa: 'منطقی است', en: 'That is logical', zh: '很有道理' }), exampleTarget: 'Your plan makes sense.', exampleNative: pick(lang, { fa: 'برنامه شما منطقی است.', en: 'Your plan makes sense.', zh: '你的计划很合理。' }) },
            { id: 'en-v37', target: 'No worries', transliteration: '/noʊ ˈwɜːriz/', native: pick(lang, { fa: 'نگران نباش / مشکلی نیست', en: 'No problem', zh: '没关系 / 别担心' }), exampleTarget: 'No worries, take your time.', exampleNative: pick(lang, { fa: 'مشکلی نیست، عجله نکن.', en: 'No worries, take your time.', zh: '没关系，慢慢来。' }) },
          ],
          exercises: [
            {
              id: `${lang}-en-u6l2-e1`,
              type: 'speaking',
              prompt: pick(lang, { fa: 'بگویید: «That makes sense!»', en: 'Say: That makes sense!', zh: '跟读：That makes sense!' }),
              targetText: 'That makes sense',
              expectedSpeech: 'That makes sense',
              audioText: 'That makes sense!',
            },
          ],
        },
      ],
    },
  ];
}

export const FA_TO_EN_COURSE: LanguagePairCourse = {
  id: 'fa->en',
  nativeLang: 'fa',
  targetLang: 'en',
  title: 'انگلیسی جامع (۶ بخش / ۱۲ درس)',
  subtitle: 'مکالمه روزمره، کافه، سفر، خرید، کار و اصطلاحات طبیعی با ۸۴ تمرین',
  units: boostCourseUnits(buildEnglishUnits('fa'), 'fa', 'en', 7),
};

export const ZH_TO_EN_COURSE: LanguagePairCourse = {
  id: 'zh->en',
  nativeLang: 'zh',
  targetLang: 'en',
  title: '英语全程进阶（6单元 / 12课）',
  subtitle: '覆盖问候、餐饮、出行、购物、职场与地道习语（84道互动练习）',
  units: boostCourseUnits(buildEnglishUnits('zh'), 'zh', 'en', 7),
};
