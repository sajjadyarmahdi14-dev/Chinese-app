import type { ActiveLanguageId, UILanguageId } from '../../types/app';
import type {
  CEFRLevel,
  CourseExercise,
  CourseLesson,
  CourseUnit,
  CourseVocab,
  LanguagePairCourse,
  UnitTeachingGuide,
} from './types';
import { ZH_EXTRA_UNITS } from './courses/deepUnits/zhExtra';
import { expandStageExercises4x } from './courses/v8ExerciseExpander';
import { EN_EXTRA_UNITS } from './courses/deepUnits/enExtra';
import { FA_EXTRA_UNITS } from './courses/deepUnits/faExtra';
import { DE_EXTRA_UNITS } from './courses/deepUnits/deExtra';
import { FR_EXTRA_UNITS } from './courses/deepUnits/frExtra';

type L = Record<UILanguageId, string>;

interface DeepVocabSeed {
  target: string;
  translit?: string;
  meaning: L;
  exampleTarget: string;
  exampleTranslit?: string;
  exampleNative: L;
  article?: 'der' | 'die' | 'das' | 'le' | 'la' | 'les' | 'un' | 'une';
  tone?: 1 | 2 | 3 | 4 | 5;
  syllable?: string;
}

export interface DeepUnitSeed {
  id: string;
  cefrLevel: CEFRLevel;
  emoji: string;
  colorTheme: CourseUnit['colorTheme'];
  title: L;
  description: L;
  grammarRule: L;
  pronunciationTip: L;
  commonMistake?: L;
  culturalNote: L;
  vocab: DeepVocabSeed[];
}

const DEEP_UNIT_BANKS: Record<ActiveLanguageId, DeepUnitSeed[]> = {
  zh: [
    {
      id: 'zh-u1', cefrLevel: 'A1', emoji: '👋', colorTheme: 'emerald',
      title: { fa: 'سلام و ادب روزمره', en: 'Greetings & Politeness', zh: '问候与礼貌' },
      description: { fa: 'آشنایی با احوال‌پرسی، تشکر و عذرخواهی در چینی', en: 'Essential greetings, thanks, and polite phrases', zh: '掌握基础问候、道谢与道歉' },
      grammarRule: { fa: 'در چینی بعد از 你好 می‌توانید بدون فعل اسم خود را با 我叫 معرفی کنید.', en: 'Introduce yourself directly with 我叫 + name (no extra "to be").', zh: '用“我叫 + 名字”直接自我介绍，无需加“是”。' },
      pronunciationTip: { fa: 'در 你好 هر دو هجا آهنگ سوم دارند؛ هجای اول به آهنگ دوم تبدیل می‌شود (ní hǎo).', en: 'Two 3rd tones together shift the first to 2nd tone: 你好 sounds like ní hǎo.', zh: '两个三声相连时，前一个变二声：你好读作 ní hǎo。' },
      culturalNote: { fa: 'برای احترام به بزرگ‌ترها و استادان از 您 به جای 你 استفاده کنید.', en: 'Use 您 (nín) instead of 你 (nǐ) for elders, teachers, and formal settings.', zh: '对长辈或老师使用“您”表示尊敬。' },
      vocab: [
        { target: '你好', translit: 'nǐ hǎo', meaning: { fa: 'سلام', en: 'Hello', zh: '你好' }, exampleTarget: '你好，很高兴认识你！', exampleTranslit: 'Nǐ hǎo, hěn gāoxìng rènshi nǐ!', exampleNative: { fa: 'سلام، از آشنایی با تو خوشحالم!', en: 'Hello, nice to meet you!', zh: '你好，很高兴认识你！' }, tone: 3, syllable: 'ni' },
        { target: '谢谢', translit: 'xièxie', meaning: { fa: 'ممنون', en: 'Thank you', zh: '谢谢' }, exampleTarget: '谢谢你的帮助！', exampleTranslit: 'Xièxie nǐ de bāngzhù!', exampleNative: { fa: 'ممنون از کمکت!', en: 'Thank you for your help!', zh: '谢谢你的帮助！' }, tone: 4, syllable: 'xie' },
        { target: '对不起', translit: 'duìbuqǐ', meaning: { fa: 'ببخشید / متأسفم', en: 'Sorry', zh: '对不起' }, exampleTarget: '对不起，我来晚了。', exampleTranslit: 'Duìbuqǐ, wǒ lái wǎn le.', exampleNative: { fa: 'متأسفم، دیر رسیدم.', en: 'Sorry, I arrived late.', zh: '对不起，我来晚了。' }, tone: 4, syllable: 'dui' },
        { target: '没关系', translit: 'méi guānxi', meaning: { fa: 'اشکالی ندارد', en: 'No problem', zh: '没关系' }, exampleTarget: '没关系，别担心。', exampleTranslit: 'Méi guānxi, bié dānxīn.', exampleNative: { fa: 'اشکالی ندارد، نگران نباش.', en: 'No problem, don’t worry.', zh: '没关系，别担心。' }, tone: 2, syllable: 'mei' },
        { target: '请', translit: 'qǐng', meaning: { fa: 'لطفاً / بفرمایید', en: 'Please', zh: '请' }, exampleTarget: '请坐，喝杯茶吧。', exampleTranslit: 'Qǐng zuò, hē bēi chá ba.', exampleNative: { fa: 'لطفاً بنشینید، یک چای بنوشید.', en: 'Please sit and have some tea.', zh: '请坐，喝杯茶吧。' }, tone: 3, syllable: 'qing' },
        { target: '再见', translit: 'zàijiàn', meaning: { fa: 'خداحافظ', en: 'Goodbye', zh: '再见' }, exampleTarget: '明天见，再见！', exampleTranslit: 'Míngtiān jiàn, zàijiàn!', exampleNative: { fa: 'فردا می‌بینمت، خداحافظ!', en: 'See you tomorrow, goodbye!', zh: '明天见，再见！' }, tone: 4, syllable: 'zai' },
      ],
    },
    {
      id: 'zh-u2', cefrLevel: 'A1', emoji: '☕', colorTheme: 'amber',
      title: { fa: 'کافه و نوشیدنی‌ها', en: 'Café & Drinks', zh: '咖啡与饮品' },
      description: { fa: 'سفارش آب، چای و قهوه با کمیت‌سنج‌های پایه', en: 'Order tea, coffee, and water with measure words', zh: '学习点茶、咖啡和水及量词' },
      grammarRule: { fa: 'در چینی برای فنجان/لیوان از کمیت‌سنج 杯 بین عدد و اسم استفاده می‌شود: 一杯茶.', en: 'Place measure word 杯 (cup/glass) between the number and drink: 一杯茶.', zh: '数量与饮品之间加量词“杯”：一杯茶。' },
      pronunciationTip: { fa: 'حرف h در 喝 (hē) کمی نرم‌تر از خ فارسی در گلو تلفظ می‌شود.', en: 'Keep 1st tone high and flat in 喝 (hē) and 咖 (kā).', zh: '注意“喝”和“咖”的一声要高而平。' },
      culturalNote: { fa: 'در چین معمولاً آب گرم (热水) به‌عنوان نوشیدنی روزمره و سالم سرو می‌شود.', en: 'Hot water (热水) is commonly offered free in restaurants across China.', zh: '在中国餐厅通常免费提供热水。' },
      vocab: [
        { target: '茶', translit: 'chá', meaning: { fa: 'چای', en: 'Tea', zh: '茶' }, exampleTarget: '我喜欢喝绿茶。', exampleTranslit: 'Wǒ xǐhuan hē lǜchá.', exampleNative: { fa: 'من چای سبز دوست دارم.', en: 'I like drinking green tea.', zh: '我喜欢喝绿茶。' }, tone: 2, syllable: 'cha' },
        { target: '咖啡', translit: 'kāfēi', meaning: { fa: 'قهوه', en: 'Coffee', zh: '咖啡' }, exampleTarget: '我要一杯热咖啡。', exampleTranslit: 'Wǒ yào yì bēi rè kāfēi.', exampleNative: { fa: 'یک قهوه داغ می‌خواهم.', en: 'I want a hot coffee.', zh: '我要一杯热咖啡。' }, tone: 1, syllable: 'ka' },
        { target: '水', translit: 'shuǐ', meaning: { fa: 'آب', en: 'Water', zh: '水' }, exampleTarget: '请给我一杯水。', exampleTranslit: 'Qǐng gěi wǒ yì bēi shuǐ.', exampleNative: { fa: 'لطفاً یک لیوان آب بدهید.', en: 'Please give me a glass of water.', zh: '请给我一杯水。' }, tone: 3, syllable: 'shui' },
        { target: '牛奶', translit: 'niúnǎi', meaning: { fa: 'شیر', en: 'Milk', zh: '牛奶' }, exampleTarget: '早上我喝牛奶。', exampleTranslit: 'Zǎoshang wǒ hē niúnǎi.', exampleNative: { fa: 'صبح‌ها شیر می‌نوشم.', en: 'I drink milk in the morning.', zh: '早上我喝牛奶。' }, tone: 2, syllable: 'niu' },
        { target: '喝', translit: 'hē', meaning: { fa: 'نوشیدن', en: 'To drink', zh: '喝' }, exampleTarget: '你想喝什么？', exampleTranslit: 'Nǐ xiǎng hē shénme?', exampleNative: { fa: 'چه می‌خواهی بنوشی؟', en: 'What would you like to drink?', zh: '你想喝什么？' }, tone: 1, syllable: 'he' },
        { target: '一杯', translit: 'yì bēi', meaning: { fa: 'یک فنجان / لیوان', en: 'One cup', zh: '一杯' }, exampleTarget: '请来一杯红茶。', exampleTranslit: 'Qǐng lái yì bēi hóngchá.', exampleNative: { fa: 'لطفاً یک فنجان چای سیاه.', en: 'One black tea, please.', zh: '请来一杯红茶。' }, tone: 1, syllable: 'bei' },
      ],
    },
    {
      id: 'zh-u3', cefrLevel: 'A1', emoji: '👨‍👩‍👧', colorTheme: 'sky',
      title: { fa: 'خانواده و معرفی', en: 'Family & Introductions', zh: '家庭与介绍' },
      description: { fa: 'نام اعضای خانواده و صحبت درباره تعداد افراد', en: 'Talk about family members using 有 and 的', zh: '用“有”和“的”介绍家庭成员' },
      grammarRule: { fa: 'برای مالکیت از 的 بین مالک و اسم استفاده کنید: 我的妈妈.', en: 'Use 的 to link owner and noun: 我的妈妈 (my mom).', zh: '用“的”表示所属关系：我的妈妈。' },
      pronunciationTip: { fa: 'در 妈妈 و 爸爸 هجای دوم آهنگ خنثی (کوتاه و آرام) است.', en: 'The repeated syllable in 妈妈/爸爸 is a light neutral tone.', zh: '叠词亲属称谓第二个字读轻声。' },
      culturalNote: { fa: 'برای پرسیدن تعداد اعضای خانواده از چندکلمه 几口人 استفاده می‌شود.', en: 'Ask family size politely with 你家有几口人？', zh: '询问家庭人口常用“你家有几口人？”。' },
      vocab: [
        { target: '家', translit: 'jiā', meaning: { fa: 'خانه / خانواده', en: 'Home / family', zh: '家' }, exampleTarget: '我家有四口人。', exampleTranslit: 'Wǒ jiā yǒu sì kǒu rén.', exampleNative: { fa: 'خانواده من چهار نفر است.', en: 'My family has four people.', zh: '我家有四口人。' }, tone: 1, syllable: 'jia' },
        { target: '爸爸', translit: 'bàba', meaning: { fa: 'پدر', en: 'Dad', zh: '爸爸' }, exampleTarget: '爸爸在工作。', exampleTranslit: 'Bàba zài gōngzuò.', exampleNative: { fa: 'پدرم سر کار است.', en: 'Dad is working.', zh: '爸爸在工作。' }, tone: 4, syllable: 'ba' },
        { target: '妈妈', translit: 'māma', meaning: { fa: 'مادر', en: 'Mom', zh: '妈妈' }, exampleTarget: '妈妈做饭很好吃。', exampleTranslit: 'Māma zuòfàn hěn hǎochī.', exampleNative: { fa: 'غذای مادرم خیلی خوشمزه است.', en: 'Mom cooks delicious food.', zh: '妈妈做饭很好吃。' }, tone: 1, syllable: 'ma' },
        { target: '朋友', translit: 'péngyou', meaning: { fa: 'دوست', en: 'Friend', zh: '朋友' }, exampleTarget: '他是我的好朋友。', exampleTranslit: 'Tā shì wǒ de hǎo péngyou.', exampleNative: { fa: 'او دوست خوب من است.', en: 'He is my good friend.', zh: '他是我的好朋友。' }, tone: 2, syllable: 'peng' },
        { target: '哥哥', translit: 'gēge', meaning: { fa: 'برادر بزرگ‌تر', en: 'Older brother', zh: '哥哥' }, exampleTarget: '我有一个哥哥。', exampleTranslit: 'Wǒ yǒu yí gè gēge.', exampleNative: { fa: 'من یک برادر بزرگ‌تر دارم.', en: 'I have an older brother.', zh: '我有一个哥哥。' }, tone: 1, syllable: 'ge' },
        { target: '老师', translit: 'lǎoshī', meaning: { fa: 'معلم / استاد', en: 'Teacher', zh: '老师' }, exampleTarget: '老师早上好！', exampleTranslit: 'Lǎoshī zǎoshang hǎo!', exampleNative: { fa: 'استاد، صبح بخیر!', en: 'Good morning, teacher!', zh: '老师早上好！' }, tone: 3, syllable: 'lao' },
      ],
    },
    {
      id: 'zh-u4', cefrLevel: 'A1', emoji: '🔢', colorTheme: 'violet',
      title: { fa: 'اعداد، زمان و ساعت', en: 'Numbers & Time', zh: '数字与时间' },
      description: { fa: 'پرسیدن ساعت، امروز، فردا و برنامه‌های روزانه', en: 'Tell time and schedule daily plans', zh: '学会表达时间与日程安排' },
      grammarRule: { fa: 'عبارت زمان همیشه قبل از فعل قرار می‌گیرد: 我明天去.', en: 'Always place time words before the verb: 我明天去 (I go tomorrow).', zh: '时间词放在动词前：我明天去。' },
      pronunciationTip: { fa: 'مراقب تمایز si (۴) و shi (۱۰) باشید؛ زبان برای sh کمی عقب می‌رود.', en: 'Contrast flat s in 四 (sì) with curled retroflex sh in 十 (shí).', zh: '区分平舌音“四 sì”和翘舌音“十 shí”。' },
      culturalNote: { fa: 'برای پرسیدن ساعت به‌سادگی بگویید 现在几点？', en: 'Ask the time directly with 现在几点？', zh: '询问时间直接说“现在几点？”。' },
      vocab: [
        { target: '今天', translit: 'jīntiān', meaning: { fa: 'امروز', en: 'Today', zh: '今天' }, exampleTarget: '今天天气很好。', exampleTranslit: 'Jīntiān tiānqì hěn hǎo.', exampleNative: { fa: 'امروز هوا خیلی خوب است.', en: 'The weather is nice today.', zh: '今天天气很好。' }, tone: 1, syllable: 'jin' },
        { target: '明天', translit: 'míngtiān', meaning: { fa: 'فردا', en: 'Tomorrow', zh: '明天' }, exampleTarget: '明天我们去学习。', exampleTranslit: 'Míngtiān wǒmen qù xuéxí.', exampleNative: { fa: 'فردا می‌رویم درس بخوانیم.', en: 'Tomorrow we go study.', zh: '明天我们去学习。' }, tone: 2, syllable: 'ming' },
        { target: '现在', translit: 'xiànzài', meaning: { fa: 'الان', en: 'Now', zh: '现在' }, exampleTarget: '现在几点？', exampleTranslit: 'Xiànzài jǐ diǎn?', exampleNative: { fa: 'الان ساعت چند است؟', en: 'What time is it now?', zh: '现在几点？' }, tone: 4, syllable: 'xian' },
        { target: '时间', translit: 'shíjiān', meaning: { fa: 'زمان / وقت', en: 'Time', zh: '时间' }, exampleTarget: '你今天有时间吗？', exampleTranslit: 'Nǐ jīntiān yǒu shíjiān ma?', exampleNative: { fa: 'امروز وقت داری؟', en: 'Do you have time today?', zh: '你今天有时间吗？' }, tone: 2, syllable: 'shi' },
        { target: '早上', translit: 'zǎoshang', meaning: { fa: 'صبح', en: 'Morning', zh: '早上' }, exampleTarget: '我早上七点起床。', exampleTranslit: 'Wǒ zǎoshang qī diǎn qǐchuáng.', exampleNative: { fa: 'صبح ساعت هفت بیدار می‌شوم.', en: 'I wake up at 7 in the morning.', zh: '我早上七点起床。' }, tone: 3, syllable: 'zao' },
        { target: '晚上', translit: 'wǎnshang', meaning: { fa: 'شب', en: 'Evening', zh: '晚上' }, exampleTarget: '晚上我们一起吃饭。', exampleTranslit: 'Wǎnshang wǒmen yìqǐ chīfàn.', exampleNative: { fa: 'شب با هم غذا می‌خوریم.', en: 'We eat dinner together tonight.', zh: '晚上我们一起吃饭。' }, tone: 3, syllable: 'wan' },
      ],
    },
    {
      id: 'zh-u5', cefrLevel: 'A2', emoji: '🍜', colorTheme: 'rose',
      title: { fa: 'غذا و رستوران', en: 'Food & Dining', zh: '美食与点餐' },
      description: { fa: 'سفارش غذا، پرسیدن طعم و حساب‌کردن صورتحساب', en: 'Order dishes, describe tastes, and pay the bill', zh: '点菜、描述口味并结账' },
      grammarRule: { fa: 'برای پرسیدن قیمت از 多少钱 بعد از نام کالا استفاده کنید.', en: 'Put 多少钱 (how much) right after the item you are pricing.', zh: '在物品后直接加“多少钱”询价。' },
      pronunciationTip: { fa: 'در 买单 (mǎidān) آهنگ سوم + اول است؛ مایل را کوتاه و پایین نگه دارید.', en: 'Keep 买 (mǎi) low-dipping before the high flat 单 (dān).', zh: '“买”三声读低，“单”一声高平。' },
      culturalNote: { fa: 'در رستوران‌های چین با 好吃 تعریف کنید و با 服务员 گارسون را صدا بزنید.', en: 'Compliment the chef with 好吃 (hǎochī) and politely call 服务员.', zh: '夸菜美味说“好吃”，呼叫服务员。' },
      vocab: [
        { target: '米饭', translit: 'mǐfàn', meaning: { fa: 'برنج', en: 'Rice', zh: '米饭' }, exampleTarget: '我要一碗米饭。', exampleTranslit: 'Wǒ yào yì wǎn mǐfàn.', exampleNative: { fa: 'یک کاسه برنج می‌خواهم.', en: 'I want a bowl of rice.', zh: '我要一碗米饭。' }, tone: 3, syllable: 'mi' },
        { target: '面条', translit: 'miàntiáo', meaning: { fa: 'نودل', en: 'Noodles', zh: '面条' }, exampleTarget: '这碗面条很好吃。', exampleTranslit: 'Zhè wǎn miàntiáo hěn hǎochī.', exampleNative: { fa: 'این کاسه نودل خیلی خوشمزه است.', en: 'This bowl of noodles is delicious.', zh: '这碗面条很好吃。' }, tone: 4, syllable: 'mian' },
        { target: '好吃', translit: 'hǎochī', meaning: { fa: 'خوشمزه', en: 'Delicious', zh: '好吃' }, exampleTarget: '中国菜很好吃！', exampleTranslit: 'Zhōngguó cài hěn hǎochī!', exampleNative: { fa: 'غذای چینی خیلی خوشمزه است!', en: 'Chinese food is delicious!', zh: '中国菜很好吃！' }, tone: 3, syllable: 'hao' },
        { target: '菜单', translit: 'càidān', meaning: { fa: 'منو', en: 'Menu', zh: '菜单' }, exampleTarget: '请给我菜单。', exampleTranslit: 'Qǐng gěi wǒ càidān.', exampleNative: { fa: 'لطفاً منو را بدهید.', en: 'Menu, please.', zh: '请给我菜单。' }, tone: 4, syllable: 'cai' },
        { target: '买单', translit: 'mǎidān', meaning: { fa: 'حساب‌کردن', en: 'Pay the bill', zh: '买单' }, exampleTarget: '服务员，买单！', exampleTranslit: 'Fúwùyuán, mǎidān!', exampleNative: { fa: 'آقا/خانم گارسون، صورتحساب لطفاً!', en: 'Waiter, check please!', zh: '服务员，买单！' }, tone: 3, syllable: 'mai' },
        { target: '多少钱', translit: 'duōshao qián', meaning: { fa: 'چند است؟', en: 'How much?', zh: '多少钱' }, exampleTarget: '这个多少钱？', exampleTranslit: 'Zhège duōshao qián?', exampleNative: { fa: 'این چند است؟', en: 'How much is this?', zh: '这个多少钱？' }, tone: 1, syllable: 'duo' },
      ],
    },
    {
      id: 'zh-u6', cefrLevel: 'A2', emoji: '🛍️', colorTheme: 'emerald',
      title: { fa: 'خرید و بازار', en: 'Shopping & Market', zh: '购物与市场' },
      description: { fa: 'مقایسه قیمت، رنگ‌ها، لباس و تخفیف‌گرفتن', en: 'Compare prices, ask for discounts, and buy clothes', zh: '询问价格、试穿衣物与砍价' },
      grammarRule: { fa: 'عبارت 太...了 یعنی «خیلی زیاد...»؛ مثال: 太贵了 (خیلی گران است).', en: 'Use 太 + adjective + 了 to express "too...": 太贵了 (too expensive).', zh: '用“太 + 形容词 + 了”表达程度过高：太贵了。' },
      pronunciationTip: { fa: 'تفاوت 买 (mǎi خریدن، آهنگ ۳) و 卖 (mài فروختن، آهنگ ۴) بسیار حیاتی است.', en: 'Do not mix up 买 (mǎi = buy, 3rd tone) and 卖 (mài = sell, 4th tone).', zh: '注意区分“买 mǎi”和“卖 mài”的声调。' },
      culturalNote: { fa: 'در بازارهای سنتی می‌توانید با 便宜一点 مودبانه تخفیف بخواهید.', en: 'At street markets, politely ask 便宜一点吧！(a little cheaper, please).', zh: '在集市可以用“便宜一点吧”礼貌砍价。' },
      vocab: [
        { target: '买', translit: 'mǎi', meaning: { fa: 'خریدن', en: 'To buy', zh: '买' }, exampleTarget: '我想买一本书。', exampleTranslit: 'Wǒ xiǎng mǎi yì běn shū.', exampleNative: { fa: 'می‌خواهم یک کتاب بخرم.', en: 'I want to buy a book.', zh: '我想买一本书。' }, tone: 3, syllable: 'mai' },
        { target: '便宜', translit: 'piányi', meaning: { fa: 'ارزان', en: 'Cheap', zh: '便宜' }, exampleTarget: '这件衣服很便宜。', exampleTranslit: 'Zhè jiàn yīfu hěn piányi.', exampleNative: { fa: 'این لباس خیلی ارزان است.', en: 'This piece of clothing is cheap.', zh: '这件衣服很便宜。' }, tone: 2, syllable: 'pian' },
        { target: '贵', translit: 'guì', meaning: { fa: 'گران', en: 'Expensive', zh: '贵' }, exampleTarget: '太贵了！', exampleTranslit: 'Tài guì le!', exampleNative: { fa: 'خیلی گران است!', en: 'Too expensive!', zh: '太贵了！' }, tone: 4, syllable: 'gui' },
        { target: '衣服', translit: 'yīfu', meaning: { fa: 'لباس', en: 'Clothes', zh: '衣服' }, exampleTarget: '我喜欢这件衣服。', exampleTranslit: 'Wǒ xǐhuan zhè jiàn yīfu.', exampleNative: { fa: 'از این لباس خوشم می‌آید.', en: 'I like this shirt.', zh: '我喜欢这件衣服。' }, tone: 1, syllable: 'yi' },
        { target: '商店', translit: 'shāngdiàn', meaning: { fa: 'فروشگاه', en: 'Store', zh: '商店' }, exampleTarget: '前面有一个商店。', exampleTranslit: 'Qiánmiàn yǒu yí gè shāngdiàn.', exampleNative: { fa: 'جلوتر یک فروشگاه است.', en: 'There is a store ahead.', zh: '前面有一个商店。' }, tone: 1, syllable: 'shang' },
        { target: '打折', translit: 'dǎzhé', meaning: { fa: 'تخفیف', en: 'Discount', zh: '打折' }, exampleTarget: '今天打折吗？', exampleTranslit: 'Jīntiān dǎzhé ma?', exampleNative: { fa: 'امروز تخفیف دارد؟', en: 'Is there a discount today?', zh: '今天打折吗？' }, tone: 3, syllable: 'da' },
      ],
    },
    {
      id: 'zh-u7', cefrLevel: 'A2', emoji: '🚆', colorTheme: 'sky',
      title: { fa: 'سفر، مسیر و حمل‌ونقل', en: 'Travel & Directions', zh: '旅行与问路' },
      description: { fa: 'سوار مترو و قطار شدن و آدرس پرسیدن', en: 'Take trains, ask directions, and navigate cities', zh: '乘坐地铁高铁与问路' },
      grammarRule: { fa: 'برای پرسیدن مکان از ...在哪里 استفاده کنید: 地铁站在哪里？', en: 'Ask where something is with [Place] + 在哪里？', zh: '问地点用“地点 + 在哪里？”。' },
      pronunciationTip: { fa: 'در 机场 (jīchǎng) حرف j با لب‌های کشیده تلفظ می‌شود.', en: 'Pronounce j in 机场 (jīchǎng) with lips spread, close to "jee".', zh: '发“机 jī”时嘴角略微展开。' },
      culturalNote: { fa: 'قطارهای سریع‌السیر چین (高铁) بسیار دقیق و سریع بین شهرها حرکت می‌کنند.', en: 'China’s high-speed rail (高铁) connects major cities quickly and punctually.', zh: '中国高铁准点快捷，连接全国大城市。' },
      vocab: [
        { target: '火车站', translit: 'huǒchēzhàn', meaning: { fa: 'ایستگاه قطار', en: 'Train station', zh: '火车站' }, exampleTarget: '火车站在哪里？', exampleTranslit: 'Huǒchēzhàn zài nǎlǐ?', exampleNative: { fa: 'ایستگاه قطار کجاست؟', en: 'Where is the train station?', zh: '火车站在哪里？' }, tone: 3, syllable: 'huo' },
        { target: '机场', translit: 'jīchǎng', meaning: { fa: 'فرودگاه', en: 'Airport', zh: '机场' }, exampleTarget: '我去机场坐飞机。', exampleTranslit: 'Wǒ qù jīchǎng zuò fēijī.', exampleNative: { fa: 'می‌روم فرودگاه سوار هواپیما شوم.', en: 'I am going to the airport to fly.', zh: '我去机场坐飞机。' }, tone: 1, syllable: 'ji' },
        { target: '地铁', translit: 'dìtiě', meaning: { fa: 'مترو', en: 'Subway', zh: '地铁' }, exampleTarget: '坐地铁很方便。', exampleTranslit: 'Zuò dìtiě hěn fāngbiàn.', exampleNative: { fa: 'مترو خیلی راحت است.', en: 'Taking the subway is convenient.', zh: '坐地铁很方便。' }, tone: 4, syllable: 'di' },
        { target: '左边', translit: 'zuǒbiān', meaning: { fa: 'سمت چپ', en: 'Left side', zh: '左边' }, exampleTarget: '银行在左边。', exampleTranslit: 'Yínháng zài zuǒbiān.', exampleNative: { fa: 'بانک سمت چپ است.', en: 'The bank is on the left.', zh: '银行在左边。' }, tone: 3, syllable: 'zuo' },
        { target: '右边', translit: 'yòubiān', meaning: { fa: 'سمت راست', en: 'Right side', zh: '右边' }, exampleTarget: '往右边走五分钟。', exampleTranslit: 'Wǎng yòubiān zǒu wǔ fēnzhōng.', exampleNative: { fa: 'پنج دقیقه به سمت راست بروید.', en: 'Walk right for five minutes.', zh: '往右边走五分钟。' }, tone: 4, syllable: 'you' },
        { target: '车票', translit: 'chēpiào', meaning: { fa: 'بلیط', en: 'Ticket', zh: '车票' }, exampleTarget: '我买了高铁车票。', exampleTranslit: 'Wǒ mǎi le gāotiě chēpiào.', exampleNative: { fa: 'بلیط قطار سریع‌السیر خریدم.', en: 'I bought a high-speed train ticket.', zh: '我买了高铁车票。' }, tone: 1, syllable: 'che' },
      ],
    },
    {
      id: 'zh-u8', cefrLevel: 'B1', emoji: '💼', colorTheme: 'violet',
      title: { fa: 'کار، تحصیل و برنامه‌ها', en: 'Work, Study & Goals', zh: '工作、学习与目标' },
      description: { fa: 'صحبت درباره شغل، دانشگاه و برنامه‌های آینده', en: 'Discuss jobs, classes, and future plans', zh: '谈论职业、课程与未来计划' },
      grammarRule: { fa: 'با 因为...所以... (چون... بنابراین...) جمله‌های علّی بسازید.', en: 'Connect cause and result using 因为 (because) ... 所以 (so) ...', zh: '用“因为……所以……”连接因果句。' },
      pronunciationTip: { fa: 'در 工作 (gōngzuò) به آهنگ اول و چهارم دقت کنید.', en: 'Notice crisp 1st-to-4th tone drop in 工作 (gōngzuò).', zh: '“工”一声高，“作”四声干脆下落。' },
      culturalNote: { fa: 'در محیط کار چینی گفتن 辛苦了 نشانه قدردانی گرم از زحمت همکاران است.', en: 'Saying 辛苦了 (thanks for your hard work) is a warm workplace gesture.', zh: '职场中说“辛苦了”表示真诚感谢。' },
      vocab: [
        { target: '工作', translit: 'gōngzuò', meaning: { fa: 'کار / شغل', en: 'Work / job', zh: '工作' }, exampleTarget: '我喜欢我的工作。', exampleTranslit: 'Wǒ xǐhuan wǒ de gōngzuò.', exampleNative: { fa: 'کارم را دوست دارم.', en: 'I like my job.', zh: '我喜欢我的工作。' }, tone: 1, syllable: 'gong' },
        { target: '学习', translit: 'xuéxí', meaning: { fa: 'مطالعه / یادگیری', en: 'To study', zh: '学习' }, exampleTarget: '我每天学习中文。', exampleTranslit: 'Wǒ měitiān xuéxí Zhōngwén.', exampleNative: { fa: 'من هر روز چینی می‌خوانم.', en: 'I study Chinese every day.', zh: '我每天学习中文。' }, tone: 2, syllable: 'xue' },
        { target: '大学', translit: 'dàxué', meaning: { fa: 'دانشگاه', en: 'University', zh: '大学' }, exampleTarget: '他在北京上大学。', exampleTranslit: 'Tā zài Běijīng shàng dàxué.', exampleNative: { fa: 'او در پکن دانشگاه می‌رود.', en: 'He attends university in Beijing.', zh: '他在北京上大学。' }, tone: 4, syllable: 'da' },
        { target: '准备', translit: 'zhǔnbèi', meaning: { fa: 'آماده شدن', en: 'To prepare', zh: '准备' }, exampleTarget: '我正在准备考试。', exampleTranslit: 'Wǒ zhèngzài zhǔnbèi kǎoshì.', exampleNative: { fa: 'در حال آماده شدن برای امتحان هستم.', en: 'I am preparing for the exam.', zh: '我正在准备考试。' }, tone: 3, syllable: 'zhun' },
        { target: '计划', translit: 'jìhuà', meaning: { fa: 'برنامه', en: 'Plan', zh: '计划' }, exampleTarget: '周末你有什么计划？', exampleTranslit: 'Zhōumò nǐ yǒu shénme jìhuà?', exampleNative: { fa: 'آخر هفته چه برنامه‌ای داری؟', en: 'What are your weekend plans?', zh: '周末你有什么计划？' }, tone: 4, syllable: 'ji' },
        { target: '努力', translit: 'nǔlì', meaning: { fa: 'پرتلاش', en: 'Hardworking', zh: '努力' }, exampleTarget: '你学习非常努力！', exampleTranslit: 'Nǐ xuéxí fēicháng nǔlì!', exampleNative: { fa: 'خیلی پرتلاش درس می‌خوانی!', en: 'You study very hard!', zh: '你学习非常努力！' }, tone: 3, syllable: 'nu' },
      ],
    },
    {
      id: 'zh-u9', cefrLevel: 'B1', emoji: '🌤️', colorTheme: 'amber',
      title: { fa: 'سلامت، آب‌وهوا و احساسات', en: 'Health, Weather & Feelings', zh: '健康、天气与感受' },
      description: { fa: 'توصیف حال روحی، هوای شهر و مراجعه به پزشک', en: 'Express feelings, talk about weather, and describe health', zh: '表达感受、天气与健康状况' },
      grammarRule: { fa: 'با 比 جمله‌های مقایسه‌ای بسازید: 今天比昨天冷.', en: 'Compare with A + 比 + B + adjective: 今天比昨天冷 (today is colder than yesterday).', zh: '用“A 比 B + 形容词”作比较。' },
      pronunciationTip: { fa: 'در 舒服 (shūfu) هجای دوم سبک و کوتاه خوانده می‌شود.', en: 'Keep the second syllable of 舒服 (shūfu) light and short.', zh: '“舒服”的“服”读轻声。' },
      culturalNote: { fa: 'گفتن 多喝热水 (آب گرم زیاد بخور) نشانه صمیمی نگرانی برای دوستان است.', en: 'Friends warmly remind each other 多喝热水 (drink more warm water).', zh: '关心朋友时常说“多喝热水”。' },
      vocab: [
        { target: '天气', translit: 'tiānqì', meaning: { fa: 'آب‌وهوا', en: 'Weather', zh: '天气' }, exampleTarget: '今天的天气真不错。', exampleTranslit: 'Jīntiān de tiānqì zhēn búcuò.', exampleNative: { fa: 'هوای امروز واقعاً عالی است.', en: 'Today’s weather is really nice.', zh: '今天的天气真不错。' }, tone: 1, syllable: 'tian' },
        { target: '舒服', translit: 'shūfu', meaning: { fa: 'راحت / سرحال', en: 'Comfortable', zh: '舒服' }, exampleTarget: '我今天有点不舒服。', exampleTranslit: 'Wǒ jīntiān yǒudiǎn bù shūfu.', exampleNative: { fa: 'امروز کمی بی‌حالم.', en: 'I feel a bit unwell today.', zh: '我今天有点不舒服。' }, tone: 1, syllable: 'shu' },
        { target: '开心', translit: 'kāixīn', meaning: { fa: 'خوشحال', en: 'Happy', zh: '开心' }, exampleTarget: '见到你我很开心！', exampleTranslit: 'Jiàndào nǐ wǒ hěn kāixīn!', exampleNative: { fa: 'از دیدنت خیلی خوشحالم!', en: 'I am so happy to see you!', zh: '见到你我很开心！' }, tone: 1, syllable: 'kai' },
        { target: '担心', translit: 'dānxīn', meaning: { fa: 'نگران', en: 'Worried', zh: '担心' }, exampleTarget: '别担心，一切都会好。', exampleTranslit: 'Bié dānxīn, yíqiè dōu huì hǎo.', exampleNative: { fa: 'نگران نباش، همه‌چیز درست می‌شود.', en: 'Don’t worry, everything will be fine.', zh: '别担心，一切都会好。' }, tone: 1, syllable: 'dan' },
        { target: '休息', translit: 'xiūxi', meaning: { fa: 'استراحت', en: 'Rest', zh: '休息' }, exampleTarget: '你应该好好休息。', exampleTranslit: 'Nǐ yīnggāi hǎohǎo xiūxi.', exampleNative: { fa: 'باید خوب استراحت کنی.', en: 'You should get good rest.', zh: '你应该好好休息。' }, tone: 1, syllable: 'xiu' },
        { target: '医生', translit: 'yīshēng', meaning: { fa: 'پزشک', en: 'Doctor', zh: '医生' }, exampleTarget: '请去看医生。', exampleTranslit: 'Qǐng qù kàn yīshēng.', exampleNative: { fa: 'لطفاً به پزشک مراجعه کن.', en: 'Please go see a doctor.', zh: '请去看医生。' }, tone: 1, syllable: 'yi' },
      ],
    },
    {
      id: 'zh-u10', cefrLevel: 'B2', emoji: '🎭', colorTheme: 'rose',
      title: { fa: 'فرهنگ، اصطلاحات و تسلط', en: 'Culture, Idioms & Mastery', zh: '文化、成语与进阶' },
      description: { fa: 'اصطلاحات پرکاربرد و بیان نظر با اعتمادبه‌نفس', en: 'Express opinions naturally with classic idioms', zh: '自然表达观点并掌握高频成语' },
      grammarRule: { fa: 'عبارت 虽然...但是... (با اینکه... اما...) برای بیان تضاد بسیار کاربردی است.', en: 'Frame balanced arguments with 虽然 (although) ... 但是 (but) ...', zh: '用“虽然……但是……”表达转折观点。' },
      pronunciationTip: { fa: 'در ضرب‌المثل‌های ۴هجایی ریتم ۲-۲ را حفظ کنید.', en: 'Read 4-character idioms (成语) with a natural 2-2 rhythm.', zh: '四字成语按二二节奏朗读更地道。' },
      culturalNote: { fa: 'اصطلاح 加油! یعنی «قوی باش / موفق باشی!» و در همه‌جا به کار می‌رود.', en: '加油! (jiāyóu — lit. add oil) is the go-to cheer for encouragement.', zh: '“加油！”是最常见的鼓励用语。' },
      vocab: [
        { target: '加油', translit: 'jiāyóu', meaning: { fa: 'موفق باشی / ادامه بده!', en: 'Keep going!', zh: '加油' }, exampleTarget: '明天考试，加油！', exampleTranslit: 'Míngtiān kǎoshì, jiāyóu!', exampleNative: { fa: 'فردا امتحان داری، موفق باشی!', en: 'Good luck on tomorrow’s exam!', zh: '明天考试，加油！' }, tone: 1, syllable: 'jia' },
        { target: '习惯', translit: 'xíguàn', meaning: { fa: 'عادت / عادت‌کردن', en: 'Habit / get used to', zh: '习惯' }, exampleTarget: '我已经习惯早起了。', exampleTranslit: 'Wǒ yǐjīng xíguàn zǎoqǐ le.', exampleNative: { fa: 'به سحرخیز بودن عادت کرده‌ام.', en: 'I am already used to waking early.', zh: '我已经习惯早起了。' }, tone: 2, syllable: 'xi' },
        { target: '文化', translit: 'wénhuà', meaning: { fa: 'فرهنگ', en: 'Culture', zh: '文化' }, exampleTarget: '我对历史文化很感兴趣。', exampleTranslit: 'Wǒ duì lìshǐ wénhuà hěn gǎn xìngqù.', exampleNative: { fa: 'به تاریخ و فرهنگ خیلی علاقه‌مندم.', en: 'I am very interested in history and culture.', zh: '我对历史文化很感兴趣。' }, tone: 2, syllable: 'wen' },
        { target: '经验', translit: 'jīngyàn', meaning: { fa: 'تجربه', en: 'Experience', zh: '经验' }, exampleTarget: '这是一次难忘的经验。', exampleTranslit: 'Zhè shì yí cì nánwàng de jīngyàn.', exampleNative: { fa: 'این یک تجربه فراموش‌نشدنی است.', en: 'This is an unforgettable experience.', zh: '这是一次难忘的经验。' }, tone: 1, syllable: 'jing' },
        { target: '顺利', translit: 'shùnlì', meaning: { fa: 'هموار / موفق', en: 'Smoothly', zh: '顺利' }, exampleTarget: '祝你一切顺利！', exampleTranslit: 'Zhù nǐ yíqiè shùnlì!', exampleNative: { fa: 'برایت آرزوی موفقیت در همه‌چیز دارم!', en: 'Wish you everything goes smoothly!', zh: '祝你一切顺利！' }, tone: 4, syllable: 'shun' },
        { target: '成功', translit: 'chénggōng', meaning: { fa: 'موفقیت', en: 'Success', zh: '成功' }, exampleTarget: '坚持下去就会成功。', exampleTranslit: 'Jiānchí xiàqù jiù huì chénggōng.', exampleNative: { fa: 'ادامه بدهی، موفق می‌شوی.', en: 'Keep persisting and you will succeed.', zh: '坚持下去就会成功。' }, tone: 2, syllable: 'cheng' },
      ],
    },
  ],

  en: [
    {
      id: 'en-u1', cefrLevel: 'A1', emoji: '👋', colorTheme: 'emerald',
      title: { fa: 'سلام و آشنایی', en: 'Greetings & First Chats', zh: '问候与初次见面' },
      description: { fa: 'احوال‌پرسی طبیعی و معرفی خود در انگلیسی', en: 'Warm greetings, polite replies, and introductions', zh: '学习自然问候与自我介绍' },
      grammarRule: { fa: 'از I am (مخفف I’m) برای معرفی اسم و احساس استفاده کنید.', en: 'Use I am (I’m) + name/feeling for quick introductions.', zh: '用“I am / I’m + 姓名或状态”进行自我介绍。' },
      pronunciationTip: { fa: 'در Nice to meet you صدای to کوتاه و نرم (tə) تلفظ می‌شود.', en: 'Reduce "to" smoothly in "Nice to meet you".', zh: '“Nice to meet you”中的 to 弱读。' },
      culturalNote: { fa: 'سؤال How are you? بیشتر یک احوال‌پرسی مودبانه است؛ پاسخ معمول I’m good, thanks! است.', en: '"How are you?" is usually a friendly greeting answered with "I’m good, thanks!"', zh: '“How are you?”多为礼貌寒暄，常答“I’m good, thanks!”。' },
      vocab: [
        { target: 'Hello', translit: '/həˈloʊ/', meaning: { fa: 'سلام', en: 'Hello', zh: '你好' }, exampleTarget: 'Hello! Nice to meet you.', exampleNative: { fa: 'سلام! از آشنایی خوشحالم.', en: 'Hello! Nice to meet you.', zh: '你好！很高兴认识你。' } },
        { target: 'Thank you', translit: '/θæŋk juː/', meaning: { fa: 'ممنون', en: 'Thank you', zh: '谢谢' }, exampleTarget: 'Thank you for your help!', exampleNative: { fa: 'ممنون از کمکت!', en: 'Thank you for your help!', zh: '谢谢你的帮助！' } },
        { target: 'Please', translit: '/pliːz/', meaning: { fa: 'لطفاً', en: 'Please', zh: '请' }, exampleTarget: 'One coffee, please.', exampleNative: { fa: 'یک قهوه لطفاً.', en: 'One coffee, please.', zh: '请给我一杯咖啡。' } },
        { target: 'Excuse me', translit: '/ɪkˈskjuːz miː/', meaning: { fa: 'ببخشید (جلب توجه)', en: 'Excuse me', zh: '打扰一下' }, exampleTarget: 'Excuse me, where is the station?', exampleNative: { fa: 'ببخشید، ایستگاه کجاست؟', en: 'Excuse me, where is the station?', zh: '打扰一下，车站在哪儿？' } },
        { target: 'Good morning', translit: '/ɡʊd ˈmɔːrnɪŋ/', meaning: { fa: 'صبح بخیر', en: 'Good morning', zh: '早上好' }, exampleTarget: 'Good morning, everyone!', exampleNative: { fa: 'صبح همگی بخیر!', en: 'Good morning, everyone!', zh: '大家早上好！' } },
        { target: 'See you soon', translit: '/siː juː suːn/', meaning: { fa: 'به‌زودی می‌بینمت', en: 'See you soon', zh: '回头见' }, exampleTarget: 'Take care, see you soon!', exampleNative: { fa: 'مراقب خودت باش، به‌زودی می‌بینمت!', en: 'Take care, see you soon!', zh: '保重，回头见！' } },
      ],
    },
    {
      id: 'en-u2', cefrLevel: 'A1', emoji: '☕', colorTheme: 'amber',
      title: { fa: 'کافه و سفارش', en: 'Coffee Shop & Orders', zh: '咖啡馆与点单' },
      description: { fa: 'سفارش مودبانه با Can I have / I’d like', en: 'Order drinks and snacks politely with "I’d like"', zh: '用“I’d like”礼貌点单' },
      grammarRule: { fa: 'به‌جای I want از I’d like (مخفف I would like) که بسیار مودبانه‌تر است استفاده کنید.', en: 'Prefer "I’d like..." or "Can I have..." over "I want..." when ordering.', zh: '点餐时用“I’d like...”或“Can I have...”更礼貌。' },
      pronunciationTip: { fa: 'در مخفف I’d صدای d کوتاه قبل از like شنیده می‌شود.', en: 'Keep "I’d" crisp and connected to "like".', zh: '注意 I’d 和 like 连读自然。' },
      culturalNote: { fa: 'در کافه‌ها می‌توانید بپرسید for here or to go (همین‌جا یا بیرون‌بر).', en: 'Baristas often ask "For here or to go?" (eat in vs. takeaway).', zh: '咖啡师常问“For here or to go?”（堂食还是外带）。' },
      vocab: [
        { target: 'Coffee', translit: '/ˈkɔːfi/', meaning: { fa: 'قهوه', en: 'Coffee', zh: '咖啡' }, exampleTarget: 'I’d like a hot coffee, please.', exampleNative: { fa: 'لطفاً یک قهوه داغ می‌خواهم.', en: 'I’d like a hot coffee, please.', zh: '我想要一杯热咖啡。' } },
        { target: 'Tea', translit: '/tiː/', meaning: { fa: 'چای', en: 'Tea', zh: '茶' }, exampleTarget: 'Do you have green tea?', exampleNative: { fa: 'چای سبز دارید؟', en: 'Do you have green tea?', zh: '你们有绿茶吗？' } },
        { target: 'Water', translit: '/ˈwɔːtər/', meaning: { fa: 'آب', en: 'Water', zh: '水' }, exampleTarget: 'Can I have some cold water?', exampleNative: { fa: 'می‌توانم کمی آب خنک داشته باشم؟', en: 'Can I have some cold water?', zh: '能给我一杯冷水吗？' } },
        { target: 'Menu', translit: '/ˈmenjuː/', meaning: { fa: 'منو', en: 'Menu', zh: '菜单' }, exampleTarget: 'Could I see the menu?', exampleNative: { fa: 'می‌توانم منو را ببینم؟', en: 'Could I see the menu?', zh: '能看一下菜单吗？' } },
        { target: 'To go', translit: '/tə ɡoʊ/', meaning: { fa: 'بیرون‌بر', en: 'Takeaway', zh: '外带' }, exampleTarget: 'Two lattes to go, please.', exampleNative: { fa: 'دو تا لاته بیرون‌بر لطفاً.', en: 'Two lattes to go, please.', zh: '两杯拿铁外带，谢谢。' } },
        { target: 'Receipt', translit: '/rɪˈsiːt/', meaning: { fa: 'رسید', en: 'Receipt', zh: '小票' }, exampleTarget: 'May I have the receipt?', exampleNative: { fa: 'می‌شود رسید را بدهید؟', en: 'May I have the receipt?', zh: '请给我小票好吗？' } },
      ],
    },
    {
      id: 'en-u3', cefrLevel: 'A1', emoji: '🏠', colorTheme: 'sky',
      title: { fa: 'خانه و زندگی روزمره', en: 'Home & Daily Routine', zh: '居家与日常作息' },
      description: { fa: 'توصیف کارهای روزمره با زمان حال ساده', en: 'Talk about habits using Present Simple', zh: '用一般现在时描述日常习惯' },
      grammarRule: { fa: 'برای he / she / it در حال ساده، به انتهای فعل s اضافه کنید (She works).', en: 'Add -s/-es for he/she/it in Present Simple: "She wakes up early."', zh: '一般现在时第三人称单数动词加 -s/-es。' },
      pronunciationTip: { fa: 'پایان -s در works صدای /s/ و در lives صدای /z/ دارد.', en: 'Notice /s/ in "works" vs. /z/ in "lives".', zh: '区分 works 中的 /s/ 和 lives 中的 /z/。' },
      culturalNote: { fa: 'برای پرسیدن روتین بگویید What time do you usually...? ', en: 'Pair adverbs (usually, always, never) before the main verb.', zh: '频度副词 usually/always 放在实义动词前。' },
      vocab: [
        { target: 'Home', translit: '/hoʊm/', meaning: { fa: 'خانه', en: 'Home', zh: '家' }, exampleTarget: 'I get home at six o’clock.', exampleNative: { fa: 'ساعت شش به خانه می‌رسم.', en: 'I get home at six o’clock.', zh: '我六点到家。' } },
        { target: 'Wake up', translit: '/weɪk ʌp/', meaning: { fa: 'بیدار شدن', en: 'Wake up', zh: '醒来' }, exampleTarget: 'I usually wake up at seven.', exampleNative: { fa: 'معمولاً ساعت هفت بیدار می‌شوم.', en: 'I usually wake up at seven.', zh: '我通常七点醒来。' } },
        { target: 'Breakfast', translit: '/ˈbrekfəst/', meaning: { fa: 'صبحانه', en: 'Breakfast', zh: '早餐' }, exampleTarget: 'Breakfast is ready!', exampleNative: { fa: 'صبحانه آماده است!', en: 'Breakfast is ready!', zh: '早餐好了！' } },
        { target: 'Family', translit: '/ˈfæməli/', meaning: { fa: 'خانواده', en: 'Family', zh: '家庭' }, exampleTarget: 'My family lives nearby.', exampleNative: { fa: 'خانواده‌ام همین نزدیکی زندگی می‌کنند.', en: 'My family lives nearby.', zh: '我家人住在附近。' } },
        { target: 'Usually', translit: '/ˈjuːʒuəli/', meaning: { fa: 'معمولاً', en: 'Usually', zh: '通常' }, exampleTarget: 'I usually read before bed.', exampleNative: { fa: 'معمولاً قبل از خواب کتاب می‌خوانم.', en: 'I usually read before bed.', zh: '我通常睡前看书。' } },
        { target: 'Sleep', translit: '/sliːp/', meaning: { fa: 'خوابیدن', en: 'Sleep', zh: '睡觉' }, exampleTarget: 'She sleeps eight hours a night.', exampleNative: { fa: 'او شبی هشت ساعت می‌خوابد.', en: 'She sleeps eight hours a night.', zh: '她每晚睡八小时。' } },
      ],
    },
    {
      id: 'en-u4', cefrLevel: 'A2', emoji: '🛍️', colorTheme: 'rose',
      title: { fa: 'خرید و قیمت‌ها', en: 'Shopping & Prices', zh: '购物与询价' },
      description: { fa: 'پرسیدن قیمت، سایز و پرداخت', en: 'Ask for sizes, prices, and discounts', zh: '询问尺码、价格与折扣' },
      grammarRule: { fa: 'برای اسم‌های مفرد از How much is this و برای جمع از How much are these استفاده کنید.', en: 'Use "How much is this?" (singular) vs. "How much are these?" (plural).', zh: '单数用“How much is this?”，复数用“How much are these?”。' },
      pronunciationTip: { fa: 'در receipt حرف p کاملاً صامت است (/rɪˈsiːt/).', en: 'Remember the "p" in "receipt" is completely silent.', zh: '注意 receipt 中的 p 不发音。' },
      culturalNote: { fa: 'در فروشگاه‌ها می‌توانید بگویید I’m just looking, thanks!', en: 'Politely browse without pressure by saying "I’m just looking, thanks!"', zh: '随便逛逛时可以说“I’m just looking, thanks!”。' },
      vocab: [
        { target: 'Price', translit: '/praɪs/', meaning: { fa: 'قیمت', en: 'Price', zh: '价格' }, exampleTarget: 'That is a fair price.', exampleNative: { fa: 'قیمت منصفانه‌ای است.', en: 'That is a fair price.', zh: '这个价格很公道。' } },
        { target: 'Size', translit: '/saɪz/', meaning: { fa: 'سایز / اندازه', en: 'Size', zh: '尺码' }, exampleTarget: 'Do you have this in medium size?', exampleNative: { fa: 'این را سایز مدیوم دارید؟', en: 'Do you have this in medium size?', zh: '这件有中号吗？' } },
        { target: 'Discount', translit: '/ˈdɪskaʊnt/', meaning: { fa: 'تخفیف', en: 'Discount', zh: '折扣' }, exampleTarget: 'There is a 20% discount today.', exampleNative: { fa: 'امروز ۲۰ درصد تخفیف هست.', en: 'There is a 20% discount today.', zh: '今天有八折优惠。' } },
        { target: 'Try on', translit: '/traɪ ɒn/', meaning: { fa: 'پرو کردن', en: 'Try on', zh: '试穿' }, exampleTarget: 'Can I try this jacket on?', exampleNative: { fa: 'می‌توانم این کاپشن را پرو کنم؟', en: 'Can I try this jacket on?', zh: '我能试穿这件外套吗？' } },
        { target: 'Cheap', translit: '/tʃiːp/', meaning: { fa: 'ارزان', en: 'Cheap', zh: '便宜' }, exampleTarget: 'This market is very cheap.', exampleNative: { fa: 'این بازار خیلی ارزان است.', en: 'This market is very cheap.', zh: '这个市场很便宜。' } },
        { target: 'Expensive', translit: '/ɪkˈspensɪv/', meaning: { fa: 'گران', en: 'Expensive', zh: '昂贵' }, exampleTarget: 'That bag is too expensive.', exampleNative: { fa: 'آن کیف خیلی گران است.', en: 'That bag is too expensive.', zh: '那个包太贵了。' } },
      ],
    },
    {
      id: 'en-u5', cefrLevel: 'A2', emoji: '✈️', colorTheme: 'violet',
      title: { fa: 'سفر و فرودگاه', en: 'Travel & Airports', zh: '旅行与机场' },
      description: { fa: 'چک‌این، گیت پرواز، هتل و پرسیدن مسیر', en: 'Handle check-in, boarding gates, and directions', zh: '办理登机、寻找登机口与问路' },
      grammarRule: { fa: 'برای مسیر دادن از فعل‌های امری کوتاه استفاده کنید: Turn left, go straight.', en: 'Give clear directions with imperatives: "Turn left", "Go straight".', zh: '指路常用祈使句：“Turn left”, “Go straight”。' },
      pronunciationTip: { fa: 'در aisle حرف s صامت است (/aɪl/).', en: 'The "s" in "aisle seat" is silent — pronounced just like "I’ll".', zh: 'aisle 中的 s 不发音，读音同 I’ll。' },
      culturalNote: { fa: 'در پرواز همیشه می‌توانید بین window seat و aisle seat انتخاب کنید.', en: 'At check-in, request either a window seat or an aisle seat.', zh: '值机时可选择靠窗（window）或靠过道（aisle）座位。' },
      vocab: [
        { target: 'Passport', translit: '/ˈpæspɔːrt/', meaning: { fa: 'گذرنامه', en: 'Passport', zh: '护照' }, exampleTarget: 'Here is my passport.', exampleNative: { fa: 'این گذرنامه من است.', en: 'Here is my passport.', zh: '这是我的护照。' } },
        { target: 'Boarding gate', translit: '/ˈbɔːrdɪŋ ɡeɪt/', meaning: { fa: 'گیت سوار شدن', en: 'Boarding gate', zh: '登机口' }, exampleTarget: 'Where is boarding gate five?', exampleNative: { fa: 'گیت پرواز پنج کجاست؟', en: 'Where is boarding gate five?', zh: '五号登机口在哪儿？' } },
        { target: 'Luggage', translit: '/ˈlʌɡɪdʒ/', meaning: { fa: 'چمدان / بار', en: 'Luggage', zh: '行李' }, exampleTarget: 'I only have one piece of luggage.', exampleNative: { fa: 'فقط یک چمدان دارم.', en: 'I only have one piece of luggage.', zh: '我只有一件行李。' } },
        { target: 'Hotel', translit: '/hoʊˈtel/', meaning: { fa: 'هتل', en: 'Hotel', zh: '酒店' }, exampleTarget: 'The hotel is near the subway.', exampleNative: { fa: 'هتل نزدیک مترو است.', en: 'The hotel is near the subway.', zh: '酒店靠近地铁。' } },
        { target: 'Straight ahead', translit: '/streɪt əˈhed/', meaning: { fa: 'مستقیم جلو', en: 'Straight ahead', zh: '直走' }, exampleTarget: 'Go straight ahead for two blocks.', exampleNative: { fa: 'دو بلوک مستقیم بروید جلو.', en: 'Go straight ahead for two blocks.', zh: '直走两个街区。' } },
        { target: 'Flight', translit: '/flaɪt/', meaning: { fa: 'پرواز', en: 'Flight', zh: '航班' }, exampleTarget: 'My flight leaves at noon.', exampleNative: { fa: 'پروازم ظهر حرکت می‌کند.', en: 'My flight leaves at noon.', zh: '我的航班中午起飞。' } },
      ],
    },
    {
      id: 'en-u6', cefrLevel: 'B1', emoji: '💼', colorTheme: 'emerald',
      title: { fa: 'کار، مصاحبه و تیم', en: 'Work & Job Interviews', zh: '职场与面试' },
      description: { fa: 'صحبت درباره مهارت‌ها، تجربه و جلسات', en: 'Present skills, experience, and meeting updates', zh: '表达技能、经验与会议沟通' },
      grammarRule: { fa: 'برای بیان تجربه بدون ذکر زمان دقیق از Present Perfect (I have worked...) استفاده کنید.', en: 'Use Present Perfect ("I have worked...") for life experience.', zh: '用现在完成时“I have worked...”描述经历。' },
      pronunciationTip: { fa: 'در schedule هم /ˈskedʒuːl/ (آمریکایی) و هم /ˈʃedjuːl/ (بریتانیایی) درست است.', en: 'Both US /ˈskedʒuːl/ and UK /ˈʃedjuːl/ are standard for "schedule".', zh: 'schedule 美英两种发音都标准。' },
      culturalNote: { fa: 'در ایمیل کاری با Thank you in advance جمله را حرفه‌ای تمام کنید.', en: 'Keep workplace updates concise and lead with the main takeaway.', zh: '职场邮件尽量简洁，先说重点。' },
      vocab: [
        { target: 'Experience', translit: '/ɪkˈspɪriəns/', meaning: { fa: 'تجربه', en: 'Experience', zh: '经验' }, exampleTarget: 'I have three years of experience.', exampleNative: { fa: 'سه سال تجربه دارم.', en: 'I have three years of experience.', zh: '我有三年经验。' } },
        { target: 'Teamwork', translit: '/ˈtiːmwɜːrk/', meaning: { fa: 'کار تیمی', en: 'Teamwork', zh: '团队合作' }, exampleTarget: 'Good teamwork solves hard problems.', exampleNative: { fa: 'کار تیمی خوب مسائل سخت را حل می‌کند.', en: 'Good teamwork solves hard problems.', zh: '良好的团队合作能解决难题。' } },
        { target: 'Deadline', translit: '/ˈdedlaɪn/', meaning: { fa: 'مهلت تحویل', en: 'Deadline', zh: '截止日期' }, exampleTarget: 'Let’s finish before the deadline.', exampleNative: { fa: 'بیایید قبل از مهلت تحویل تمامش کنیم.', en: 'Let’s finish before the deadline.', zh: '我们在截止日期前完成吧。' } },
        { target: 'Schedule', translit: '/ˈskedʒuːl/', meaning: { fa: 'برنامه زمانی', en: 'Schedule', zh: '日程' }, exampleTarget: 'What is on your schedule today?', exampleNative: { fa: 'امروز در برنامه‌ات چه هست؟', en: 'What is on your schedule today?', zh: '你今天有什么日程？' } },
        { target: 'Strength', translit: '/streŋθ/', meaning: { fa: 'نقطه قوت', en: 'Strength', zh: '优势' }, exampleTarget: 'Communication is my biggest strength.', exampleNative: { fa: 'ارتباط‌گیری بزرگ‌ترین نقطه قوت من است.', en: 'Communication is my biggest strength.', zh: '沟通能力是我最大的优势。' } },
        { target: 'Meeting', translit: '/ˈmiːtɪŋ/', meaning: { fa: 'جلسه', en: 'Meeting', zh: '会议' }, exampleTarget: 'The meeting starts at ten.', exampleNative: { fa: 'جلسه ساعت ده شروع می‌شود.', en: 'The meeting starts at ten.', zh: '会议十点开始。' } },
      ],
    },
    {
      id: 'en-u7', cefrLevel: 'B1', emoji: '🔀', colorTheme: 'amber',
      title: { fa: 'افعال ترکیبی پرکاربرد', en: 'Essential Phrasal Verbs', zh: '高频短语动词' },
      description: { fa: 'فهم و کاربرد طبیعی افعال دوکلمه‌ای', en: 'Sound natural with everyday phrasal verbs', zh: '掌握地道日常短语动词' },
      grammarRule: { fa: 'معنای فعل ترکیبی اغلب با فعل پایه فرق دارد؛ آن را به‌صورت یک واحد یاد بگیرید (give up = تسلیم شدن).', en: 'Learn phrasal verbs as one chunk — the particle changes the meaning.', zh: '把短语动词当作整体记忆，小品词会改变词义。' },
      pronunciationTip: { fa: 'تکیه صدا معمولاً روی حرف اضافه دوم است (give UP, figure OUT).', en: 'Stress the particle slightly: "give UP", "figure OUT".', zh: '重音通常落在小品词上：give UP。' },
      culturalNote: { fa: 'در گفتار روزمره انگلیسی‌زبان‌ها look forward to را خیلی بیشتر از hope استفاده می‌کنند.', en: 'Native speakers strongly prefer phrasal verbs over stiff Latinate words in speech.', zh: '口语中母语者偏好短语动词而非生硬书面词。' },
      vocab: [
        { target: 'Give up', translit: '/ɡɪv ʌp/', meaning: { fa: 'تسلیم شدن', en: 'Quit / surrender', zh: '放弃' }, exampleTarget: 'Never give up on your goals.', exampleNative: { fa: 'هرگز از اهداف خود دست نکش.', en: 'Never give up on your goals.', zh: '永不放弃目标。' } },
        { target: 'Figure out', translit: '/ˈfɪɡjər aʊt/', meaning: { fa: 'سردرآوردن / حل‌کردن', en: 'Solve / understand', zh: '想出办法' }, exampleTarget: 'We will figure out a solution.', exampleNative: { fa: 'یک راه‌حل پیدا خواهیم کرد.', en: 'We will figure out a solution.', zh: '我们会想出办法的。' } },
        { target: 'Run out of', translit: '/rʌn aʊt əv/', meaning: { fa: 'تمام شدن', en: 'Have none left', zh: '用完' }, exampleTarget: 'We ran out of coffee.', exampleNative: { fa: 'قهوه تمام کردیم.', en: 'We ran out of coffee.', zh: '我们咖啡喝完了。' } },
        { target: 'Look forward to', translit: '/lʊk ˈfɔːrwərd tuː/', meaning: { fa: 'مشتاقانه منتظر بودن', en: 'Be excited for', zh: '期待' }, exampleTarget: 'I look forward to seeing you.', exampleNative: { fa: 'مشتاق دیدارت هستم.', en: 'I look forward to seeing you.', zh: '我期待见到你。' } },
        { target: 'Turn down', translit: '/tɜːrn daʊn/', meaning: { fa: 'کم‌کردن / رد کردن', en: 'Lower / reject', zh: '调低 / 拒绝' }, exampleTarget: 'Please turn down the music.', exampleNative: { fa: 'لطفاً صدای موسیقی را کم کن.', en: 'Please turn down the music.', zh: '请把音乐调小声。' } },
        { target: 'Carry on', translit: '/ˈkæri ɒn/', meaning: { fa: 'ادامه دادن', en: 'Continue', zh: '继续' }, exampleTarget: 'Let’s carry on with the lesson.', exampleNative: { fa: 'بیایید درس را ادامه دهیم.', en: 'Let’s carry on with the lesson.', zh: '我们继续上课吧。' } },
      ],
    },
    {
      id: 'en-u8', cefrLevel: 'B1', emoji: '⏱️', colorTheme: 'sky',
      title: { fa: 'گذشته و مقایسه', en: 'Stories, Past & Comparisons', zh: '过去叙事与比较' },
      description: { fa: 'تعریف خاطرات با گذشته ساده و مقایسه پدیده‌ها', en: 'Tell stories in the past and compare options', zh: '用过去时讲故事并进行比较' },
      grammarRule: { fa: 'برای صفت‌های کوتاه از -er (faster) و برای بلند از more (more interesting) استفاده کنید.', en: 'Use "-er" for short adjectives (faster) and "more" for longer ones.', zh: '短形容词加 -er，长形容词前加 more。' },
      pronunciationTip: { fa: 'پایان -ed سه تلفظ دارد: /t/ (worked)، /d/ (played)، /ɪd/ (wanted).', en: 'Past "-ed" sounds like /t/ (worked), /d/ (played), or /ɪd/ (wanted).', zh: '注意 -ed 的三种发音 /t/、/d/、/ɪd/。' },
      culturalNote: { fa: 'با کلمه‌های ربط مثل First, Then, Finally داستان خود را منظم تعریف کنید.', en: 'Use signposts ("First...", "Then...", "In the end...") to keep stories crisp.', zh: '用 First/Then/Finally 让叙事更有条理。' },
      vocab: [
        { target: 'Yesterday', translit: '/ˈjestərdeɪ/', meaning: { fa: 'دیروز', en: 'Yesterday', zh: '昨天' }, exampleTarget: 'I visited my friend yesterday.', exampleNative: { fa: 'دیروز به دیدن دوستم رفتم.', en: 'I visited my friend yesterday.', zh: '我昨天去拜访朋友了。' } },
        { target: 'Better', translit: '/ˈbetər/', meaning: { fa: 'بهتر', en: 'Better', zh: '更好' }, exampleTarget: 'Today feels much better.', exampleNative: { fa: 'امروز خیلی بهتر به نظر می‌رسد.', en: 'Today feels much better.', zh: '今天感觉好多了。' } },
        { target: 'Faster', translit: '/ˈfæstər/', meaning: { fa: 'سریع‌تر', en: 'Faster', zh: '更快' }, exampleTarget: 'The train is faster than the bus.', exampleNative: { fa: 'قطار از اتوبوس سریع‌تر است.', en: 'The train is faster than the bus.', zh: '火车比公交快。' } },
        { target: 'Remember', translit: '/rɪˈmembər/', meaning: { fa: 'به خاطر آوردن', en: 'Remember', zh: '记得' }, exampleTarget: 'I still remember that trip.', exampleNative: { fa: 'هنوز آن سفر را یادم هست.', en: 'I still remember that trip.', zh: '我还记得那次旅行。' } },
        { target: 'Decided', translit: '/dɪˈsaɪdɪd/', meaning: { fa: 'تصمیم گرفتم', en: 'Decided', zh: '决定' }, exampleTarget: 'We decided to stay longer.', exampleNative: { fa: 'تصمیم گرفتیم بیشتر بمانیم.', en: 'We decided to stay longer.', zh: '我们决定多待一会儿。' } },
        { target: 'Finally', translit: '/ˈfaɪnəli/', meaning: { fa: 'بالاخره', en: 'Finally', zh: '终于' }, exampleTarget: 'Finally, we reached the peak!', exampleNative: { fa: 'بالاخره به قله رسیدیم!', en: 'Finally, we reached the peak!', zh: '我们终于到达山顶了！' } },
      ],
    },
    {
      id: 'en-u9', cefrLevel: 'B2', emoji: '💡', colorTheme: 'violet',
      title: { fa: 'بيان نظر و استدلال', en: 'Opinions & Persuasion', zh: '表达观点与论证' },
      description: { fa: 'بیان موافقت، مخالفت و نتیجه‌گیری حرفه‌ای', en: 'Argue clearly, agree politely, and summarize ideas', zh: '礼貌辩论与总结观点' },
      grammarRule: { fa: 'با On the other hand (از سوی دیگر) می‌توان دو زاویه دید را متعادل بیان کرد.', en: 'Pair "On the one hand..." with "On the other hand..." for balance.', zh: '用“On the other hand”自然引出另一视角。' },
      pronunciationTip: { fa: 'در عبارت‌های ربطی مکث کوتاه بگذارید تا شنونده راحت‌تر دنبال کند.', en: 'Add a brief pause after discourse markers like "However,".', zh: '在 However 等连接词后稍作停顿。' },
      culturalNote: { fa: 'برای مخالفت مودبانه از I see your point, but... استفاده کنید.', en: 'Soften disagreement naturally with "I see your point, though...".', zh: '礼貌表达不同意见时先认可对方观点。' },
      vocab: [
        { target: 'However', translit: '/haʊˈevər/', meaning: { fa: 'با این حال', en: 'However', zh: '然而' }, exampleTarget: 'It is hard; however, it is worth it.', exampleNative: { fa: 'سخت است؛ با این حال ارزشش را دارد.', en: 'It is hard; however, it is worth it.', zh: '虽然很难，但很值得。' } },
        { target: 'Actually', translit: '/ˈæktʃuəli/', meaning: { fa: 'در واقع', en: 'Actually', zh: '实际上' }, exampleTarget: 'Actually, I prefer tea.', exampleNative: { fa: 'در واقع من چای را ترجیح می‌دهم.', en: 'Actually, I prefer tea.', zh: '其实我更喜欢茶。' } },
        { target: 'I agree', translit: '/aɪ əˈɡriː/', meaning: { fa: 'موافقم', en: 'I agree', zh: '我同意' }, exampleTarget: 'I completely agree with you.', exampleNative: { fa: 'کاملاً با تو موافقم.', en: 'I completely agree with you.', zh: '我完全同意你的看法。' } },
        { target: 'Perspective', translit: '/pərˈspektɪv/', meaning: { fa: 'دیدگاه', en: 'Perspective', zh: '视角' }, exampleTarget: 'That is an interesting perspective.', exampleNative: { fa: 'دیدگاه جالبی است.', en: 'That is an interesting perspective.', zh: '这是一个有趣的视角。' } },
        { target: 'Advantage', translit: '/ədˈvæntɪdʒ/', meaning: { fa: 'مزیت', en: 'Advantage', zh: '优势' }, exampleTarget: 'Remote work has many advantages.', exampleNative: { fa: 'دورکاری مزایای زیادی دارد.', en: 'Remote work has many advantages.', zh: '远程办公有很多优势。' } },
        { target: 'In conclusion', translit: '/ɪn kənˈkluːʒən/', meaning: { fa: 'در نتیجه', en: 'In conclusion', zh: '总之' }, exampleTarget: 'In conclusion, consistency wins.', exampleNative: { fa: 'در نتیجه، استمرار برنده است.', en: 'In conclusion, consistency wins.', zh: '总之，坚持才能成功。' } },
      ],
    },
    {
      id: 'en-u10', cefrLevel: 'C1', emoji: '🏆', colorTheme: 'rose',
      title: { fa: 'اصطلاحات پیشرفته و تسلط', en: 'Idioms & Fluent Mastery', zh: '高级习语与流利表达' },
      description: { fa: 'اصطلاحات بومی برای صحبت طبیعی و تاثیرگذار', en: 'Sound effortless with vivid native idioms', zh: '用生动习语实现流利表达' },
      grammarRule: { fa: 'اصطلاحات معنای تحت‌اللفظی ندارند: Break a leg! یعنی «موفق باشی!»', en: 'Idioms are figurative — memorize them in full real-life sentences.', zh: '习语不可字面直译，需结合语境整句记忆。' },
      pronunciationTip: { fa: 'کلمات کلیدی جمله را برجسته و حروف اضافه را کوتاه بخوانید.', en: 'English is stress-timed: emphasize content words, soften fillers.', zh: '英语重读实词，虚词自然弱读。' },
      culturalNote: { fa: 'اصطلاح Piece of cake برای کارهای بسیار آسان کاربرد روزانه دارد.', en: 'Use "piece of cake" casually when something feels super easy.', zh: '形容非常简单的事常说 piece of cake。' },
      vocab: [
        { target: 'Piece of cake', translit: '/piːs əv keɪk/', meaning: { fa: 'آب خوردن / خیلی آسان', en: 'Very easy', zh: '小菜一碟' }, exampleTarget: 'That test was a piece of cake!', exampleNative: { fa: 'آن امتحان خیلی آسان بود!', en: 'That test was a piece of cake!', zh: '那次考试简直小菜一碟！' } },
        { target: 'Break the ice', translit: '/breɪk ði aɪs/', meaning: { fa: 'شکستن یخ جمع', en: 'Start friendly chat', zh: '打破沉默' }, exampleTarget: 'A smile helps break the ice.', exampleNative: { fa: 'لبخند به شکستن یخ کمک می‌کند.', en: 'A smile helps break the ice.', zh: '微笑有助于打破沉默。' } },
        { target: 'Once in a while', translit: '/wʌns ɪn ə waɪl/', meaning: { fa: 'گاه‌وبیگاه', en: 'Occasionally', zh: '偶尔' }, exampleTarget: 'I eat dessert once in a while.', exampleNative: { fa: 'گاه‌وبیگاه دسر می‌خورم.', en: 'I eat dessert once in a while.', zh: '我偶尔吃点甜点。' } },
        { target: 'Hit the road', translit: '/hɪt ðə roʊd/', meaning: { fa: 'راه افتادن', en: 'Start a trip', zh: '出发' }, exampleTarget: 'It’s late — let’s hit the road.', exampleNative: { fa: 'دیر شد — بیایید راه بیفتیم.', en: 'It’s late — let’s hit the road.', zh: '不早了，我们出发吧。' } },
        { target: 'Under the weather', translit: '/ˈʌndər ðə ˈweðər/', meaning: { fa: 'کمی ناخوش', en: 'Feeling unwell', zh: '身体不适' }, exampleTarget: 'I feel a bit under the weather.', exampleNative: { fa: 'کمی حالم خوب نیست.', en: 'I feel a bit under the weather.', zh: '我今天感觉有点不舒服。' } },
        { target: 'Call it a day', translit: '/kɔːl ɪt ə deɪ/', meaning: { fa: 'کار را تمام کردن', en: 'Stop working for today', zh: '今天就到这里' }, exampleTarget: 'Great job — let’s call it a day!', exampleNative: { fa: 'عالی بود — امروز تمامش کنیم!', en: 'Great job — let’s call it a day!', zh: '做得好，今天就到这里吧！' } },
      ],
    },
  ],

  de: [
    {
      id: 'de-u1', cefrLevel: 'A1', emoji: '👋', colorTheme: 'emerald',
      title: { fa: 'سلام و معرفی در آلمانی', en: 'Greetings & Introductions', zh: '德语问候与自我介绍' },
      description: { fa: 'احوال‌پرسی رسمی و دوستانه و جایگاه دوم فعل', en: 'Polite greetings and V2 sentence basics', zh: '基础礼貌问候与动词第二位' },
      grammarRule: { fa: 'در جمله خبری آلمانی فعل اصلی همیشه در جایگاه دوم (V2) قرار می‌گیرد: Ich heiße Anna.', en: 'In German statements, the conjugated verb always sits in Position 2 (V2).', zh: '德语陈述句中，变位动词始终位于第二位（V2）。' },
      pronunciationTip: { fa: 'در آلمانی ei شبیه «آی» (heiße) و ie شبیه «ای کشیده» (Wie) خوانده می‌شود.', en: 'Remember: "ei" sounds like "eye" and "ie" sounds like "ee".', zh: '记住：ei 读如“爱”，ie 读如长音“衣”。' },
      culturalNote: { fa: 'برای افراد ناآشنا و رسمی از Sie (شما) و برای دوستان از du (تو) استفاده کنید.', en: 'Use "Sie" formally with strangers and "du" with friends and peers.', zh: '对陌生人用尊称 Sie，对朋友用 du。' },
      vocab: [
        { target: 'Hallo', translit: 'HAH-loh', meaning: { fa: 'سلام', en: 'Hello', zh: '你好' }, exampleTarget: 'Hallo, wie geht es dir?', exampleNative: { fa: 'سلام، حالت چطوره؟', en: 'Hello, how are you?', zh: '你好，你好吗？' } },
        { target: 'Guten Morgen', translit: 'GOO-ten MOR-gen', meaning: { fa: 'صبح بخیر', en: 'Good morning', zh: '早上好' }, exampleTarget: 'Guten Morgen zusammen!', exampleNative: { fa: 'صبح همگی بخیر!', en: 'Good morning, everyone!', zh: '大家早上好！' } },
        { target: 'Danke schön', translit: 'DAHN-keh shurn', meaning: { fa: 'خیلی ممنون', en: 'Thank you very much', zh: '非常感谢' }, exampleTarget: 'Danke schön für die Hilfe!', exampleNative: { fa: 'خیلی ممنون بابت کمک!', en: 'Thanks a lot for the help!', zh: '非常感谢你的帮助！' } },
        { target: 'Bitte', translit: 'BIT-teh', meaning: { fa: 'لطفاً / خواهش می‌کنم', en: 'Please / You’re welcome', zh: '请 / 不客气' }, exampleTarget: 'Einen Kaffee, bitte.', exampleNative: { fa: 'یک قهوه لطفاً.', en: 'One coffee, please.', zh: '请给我一杯咖啡。' } },
        { target: 'Entschuldigung', translit: 'ent-SHOOL-dee-goong', meaning: { fa: 'ببخشید', en: 'Excuse me / Sorry', zh: '打扰一下' }, exampleTarget: 'Entschuldigung, wo ist der Bahnhof?', exampleNative: { fa: 'ببخشید، ایستگاه قطار کجاست؟', en: 'Excuse me, where is the station?', zh: '请问火车站在哪里？' } },
        { target: 'Tschüss', translit: 'chooss', meaning: { fa: 'خداحافظ (دوستانه)', en: 'Bye', zh: '再见' }, exampleTarget: 'Tschüss, bis morgen!', exampleNative: { fa: 'خداحافظ، تا فردا!', en: 'Bye, see you tomorrow!', zh: '拜拜，明天见！' } },
      ],
    },
    {
      id: 'de-u2', cefrLevel: 'A1', emoji: '☕', colorTheme: 'amber',
      title: { fa: 'کافه و حروف تعریف der/die/das', en: 'Café & Articles (der/die/das)', zh: '咖啡馆与冠词 der/die/das' },
      description: { fa: 'یادگیری هر اسم همراه با حرف تعریف و سفارش نوشیدنی', en: 'Learn every noun with its gender article', zh: '连同冠词记忆名词并点饮品' },
      grammarRule: { fa: 'همیشه اسم‌های آلمانی را با حرف تعریف یاد بگیرید: der Kaffee، die Milch، das Wasser.', en: 'Always learn noun genders together: der (m), die (f), das (n).', zh: '务必连同性属冠词记名词：der/die/das。' },
      pronunciationTip: { fa: 'حرف w در Wasser مثل v فارسی/انگلیسی تلفظ می‌شود.', en: 'German "w" always sounds like English "v" (Wasser).', zh: '德语字母 w 发 /v/ 音。' },
      culturalNote: { fa: 'در آلمان برای آب گازدار Sprudel و برای بدون گاز stilles Wasser سفارش می‌دهند.', en: 'Specify sparkling (Sprudel) or still (stilles Wasser) when ordering water.', zh: '点水时可区分气泡水与纯净水。' },
      vocab: [
        { target: 'der Kaffee', translit: 'der KAH-feh', meaning: { fa: 'قهوه', en: 'Coffee', zh: '咖啡' }, exampleTarget: 'Der Kaffee ist sehr lecker.', exampleNative: { fa: 'قهوه خیلی خوشمزه است.', en: 'The coffee is very tasty.', zh: '这咖啡很好喝。' }, article: 'der' },
        { target: 'der Tee', translit: 'der tay', meaning: { fa: 'چای', en: 'Tea', zh: '茶' }, exampleTarget: 'Ich trinke gern grünen Tee.', exampleNative: { fa: 'چای سبز دوست دارم.', en: 'I like drinking green tea.', zh: '我喜欢喝绿茶。' }, article: 'der' },
        { target: 'das Wasser', translit: 'dahs VAH-ser', meaning: { fa: 'آب', en: 'Water', zh: '水' }, exampleTarget: 'Ein Glas Wasser, bitte.', exampleNative: { fa: 'یک لیوان آب لطفاً.', en: 'One glass of water, please.', zh: '请给我一杯水。' }, article: 'das' },
        { target: 'die Milch', translit: 'dee milch', meaning: { fa: 'شیر', en: 'Milk', zh: '牛奶' }, exampleTarget: 'Möchtest du Milch im Kaffee?', exampleNative: { fa: 'توی قهوه‌ات شیر می‌خواهی؟', en: 'Would you like milk in your coffee?', zh: '你的咖啡要加牛奶吗？' }, article: 'die' },
        { target: 'das Brot', translit: 'dahs broht', meaning: { fa: 'نان', en: 'Bread', zh: '面包' }, exampleTarget: 'Das Brot ist frisch.', exampleNative: { fa: 'نان تازه است.', en: 'The bread is fresh.', zh: '面包很新鲜。' }, article: 'das' },
        { target: 'die Rechnung', translit: 'dee RECH-noong', meaning: { fa: 'صورتحساب', en: 'Bill', zh: '账单' }, exampleTarget: 'Die Rechnung, bitte!', exampleNative: { fa: 'صورتحساب لطفاً!', en: 'The bill, please!', zh: '买单！' }, article: 'die' },
      ],
    },
    {
      id: 'de-u3', cefrLevel: 'A1', emoji: '👨‍👩‍👧', colorTheme: 'sky',
      title: { fa: 'خانواده و خانه', en: 'Family & Home', zh: '家庭与居家' },
      description: { fa: 'معرفی اعضای خانواده و بخش‌های خانه', en: 'Introduce relatives and rooms around the house', zh: '介绍家人与家居环境' },
      grammarRule: { fa: 'در حالت مالکیت برای مفرد مذکر/خنثی mein و برای مؤنث/جمع meine به کار می‌رود.', en: 'Use mein (m/n) and meine (f/pl) for "my": meine Mutter, mein Vater.', zh: '阳性/中性用 mein，阴性/复数用 meine。' },
      pronunciationTip: { fa: 'در Mutter و Vater حرف r پایان هجا بسیار نرم تلفظ می‌شود.', en: 'Soften final "-er" endings to a relaxed "uh" sound.', zh: '词尾 -er 轻读为央元音。' },
      culturalNote: { fa: 'همه اسم‌های آلمانی (حتی وسط جمله) با حرف بزرگ نوشته می‌شوند!', en: 'Every German noun is capitalized, even in the middle of a sentence.', zh: '德语所有名词首字母必须大写。' },
      vocab: [
        { target: 'das Haus', translit: 'dahs hows', meaning: { fa: 'خانه', en: 'House', zh: '房子' }, exampleTarget: 'Das Haus ist groß.', exampleNative: { fa: 'خانه بزرگ است.', en: 'The house is big.', zh: '房子很大。' }, article: 'das' },
        { target: 'die Familie', translit: 'dee fah-MEE-lyeh', meaning: { fa: 'خانواده', en: 'Family', zh: '家庭' }, exampleTarget: 'Meine Familie wohnt in Berlin.', exampleNative: { fa: 'خانواده‌ام در برلین زندگی می‌کنند.', en: 'My family lives in Berlin.', zh: '我家人住在柏林。' }, article: 'die' },
        { target: 'der Vater', translit: 'der FAH-ter', meaning: { fa: 'پدر', en: 'Father', zh: '父亲' }, exampleTarget: 'Mein Vater kocht gut.', exampleNative: { fa: 'پدرم خوب آشپزی می‌کند.', en: 'My father cooks well.', zh: '我爸爸做饭好吃。' }, article: 'der' },
        { target: 'die Mutter', translit: 'dee MOO-ter', meaning: { fa: 'مادر', en: 'Mother', zh: '母亲' }, exampleTarget: 'Meine Mutter arbeitet heute.', exampleNative: { fa: 'مادرم امروز کار می‌کند.', en: 'My mother works today.', zh: '我妈妈今天上班。' }, article: 'die' },
        { target: 'der Freund', translit: 'der froynt', meaning: { fa: 'دوست', en: 'Friend', zh: '朋友' }, exampleTarget: 'Er ist ein guter Freund.', exampleNative: { fa: 'او دوست خوبی است.', en: 'He is a good friend.', zh: '他是位好朋友。' }, article: 'der' },
        { target: 'die Wohnung', translit: 'dee VOH-noong', meaning: { fa: 'آپارتمان', en: 'Apartment', zh: '公寓' }, exampleTarget: 'Die Wohnung ist hell.', exampleNative: { fa: 'آپارتمان روشن است.', en: 'The apartment is bright.', zh: '公寓很明亮。' }, article: 'die' },
      ],
    },
    {
      id: 'de-u4', cefrLevel: 'A2', emoji: '⏰', colorTheme: 'violet',
      title: { fa: 'زمان، روزها و قرارها', en: 'Time, Days & Plans', zh: '时间、日期与约定' },
      description: { fa: 'پرسیدن ساعت و هماهنگ‌کردن قرار ملاقات', en: 'Schedule appointments and talk about days', zh: '询问时间与安排日程' },
      grammarRule: { fa: 'برای ساعت از um (um acht Uhr) و برای روز هفته از am (am Montag) استفاده کنید.', en: 'Use "um" for clock times and "am" for days of the week.', zh: '具体钟点用 um，星期几用 am。' },
      pronunciationTip: { fa: 'ترکیب ch در acht خشن (گلویی) و در ich نرم است.', en: 'Say soft "ch" after i/e (ich) and throaty "ch" after a/o/u (acht).', zh: '区分 ich 中的软 ch 与 acht 中的硬 ch。' },
      culturalNote: { fa: 'وقت‌شناسی در فرهنگ آلمانی بسیار ارزشمند است.', en: 'Punctuality is deeply respected in German daily and business life.', zh: '在德国守时非常重要。' },
      vocab: [
        { target: 'die Zeit', translit: 'dee tsayt', meaning: { fa: 'زمان / وقت', en: 'Time', zh: '时间' }, exampleTarget: 'Hast du morgen Zeit?', exampleNative: { fa: 'فردا وقت داری؟', en: 'Do you have time tomorrow?', zh: '你明天有时间吗？' }, article: 'die' },
        { target: 'die Uhr', translit: 'dee oor', meaning: { fa: 'ساعت', en: 'Clock / o’clock', zh: '钟表 / 点' }, exampleTarget: 'Wir treffen uns um acht Uhr.', exampleNative: { fa: 'ساعت هشت همدیگر را می‌بینیم.', en: 'We meet at eight o’clock.', zh: '我们八点见面。' }, article: 'die' },
        { target: 'heute', translit: 'HOY-teh', meaning: { fa: 'امروز', en: 'Today', zh: '今天' }, exampleTarget: 'Heute habe ich frei.', exampleNative: { fa: 'امروز وقتم آزاد است.', en: 'I am free today.', zh: '我今天有空。' } },
        { target: 'morgen', translit: 'MOR-gen', meaning: { fa: 'فردا', en: 'Tomorrow', zh: '明天' }, exampleTarget: 'Morgen fahren wir los.', exampleNative: { fa: 'فردا راه می‌افتیم.', en: 'Tomorrow we depart.', zh: '我们明天出发。' } },
        { target: 'der Termin', translit: 'der ter-MEEN', meaning: { fa: 'قرار ملاقات', en: 'Appointment', zh: '预约' }, exampleTarget: 'Ich habe einen Termin.', exampleNative: { fa: 'یک قرار ملاقات دارم.', en: 'I have an appointment.', zh: '我有个预约。' }, article: 'der' },
        { target: 'die Woche', translit: 'dee VOH-kheh', meaning: { fa: 'هفته', en: 'Week', zh: '星期' }, exampleTarget: 'Nächste Woche habe ich Urlaub.', exampleNative: { fa: 'هفته بعد مرخصی دارم.', en: 'Next week I am on vacation.', zh: '我下周休假。' }, article: 'die' },
      ],
    },
    {
      id: 'de-u5', cefrLevel: 'A2', emoji: '🚆', colorTheme: 'rose',
      title: { fa: 'سفر، شهر و خرید بلیط', en: 'Travel, City & Tickets', zh: '旅行、城市与车票' },
      description: { fa: 'حرکت در شهر با قطار، مترو و پرسیدن مسیر', en: 'Navigate trains, stations, and city directions', zh: '乘火车与问路' },
      grammarRule: { fa: 'حرف اضافه mit همیشه حالت داتیو می‌سازد: mit dem Zug (با قطار).', en: '"mit" always triggers Dative: mit dem Zug (by train).', zh: '介词 mit 后始终接第三格（Dative）：mit dem Zug。' },
      pronunciationTip: { fa: 'حرف z در Zug همیشه صدای «تس» (/ts/) می‌دهد.', en: 'German "z" always sounds like "ts" (Zug = tsoog).', zh: '德语 z 始终发 /ts/。' },
      culturalNote: { fa: 'قبل از سوار شدن به تراموا/مترو در بسیاری از شهرها بلیط را پانچ (entwerten) کنید.', en: 'Remember to validate paper transit tickets before boarding.', zh: '部分城市乘车前需先打票验证。' },
      vocab: [
        { target: 'der Bahnhof', translit: 'der BAHN-hohf', meaning: { fa: 'ایستگاه قطار', en: 'Train station', zh: '火车站' }, exampleTarget: 'Der Bahnhof ist ganz nah.', exampleNative: { fa: 'ایستگاه قطار خیلی نزدیک است.', en: 'The train station is very close.', zh: '火车站很近。' }, article: 'der' },
        { target: 'der Zug', translit: 'der tsoog', meaning: { fa: 'قطار', en: 'Train', zh: '火车' }, exampleTarget: 'Der Zug fährt pünktlich ab.', exampleNative: { fa: 'قطار سر وقت حرکت می‌کند.', en: 'The train departs on time.', zh: '火车准点发车。' }, article: 'der' },
        { target: 'der Flughafen', translit: 'der FLOOG-hah-fen', meaning: { fa: 'فرودگاه', en: 'Airport', zh: '机场' }, exampleTarget: 'Wir fahren zum Flughafen.', exampleNative: { fa: 'می‌رویم فرودگاه.', en: 'We are going to the airport.', zh: '我们去机场。' }, article: 'der' },
        { target: 'die Fahrkarte', translit: 'dee FAHR-kar-teh', meaning: { fa: 'بلیط', en: 'Ticket', zh: '车票' }, exampleTarget: 'Wo kaufe ich eine Fahrkarte?', exampleNative: { fa: 'از کجا بلیط بخرم؟', en: 'Where do I buy a ticket?', zh: '在哪里买车票？' }, article: 'die' },
        { target: 'die Straße', translit: 'dee SHTRAH-seh', meaning: { fa: 'خیابان', en: 'Street', zh: '街道' }, exampleTarget: 'Die Straße ist ruhig.', exampleNative: { fa: 'خیابان آرام است.', en: 'The street is quiet.', zh: '这条街很安静。' }, article: 'die' },
        { target: 'links', translit: 'links', meaning: { fa: 'چپ', en: 'Left', zh: '左边' }, exampleTarget: 'Gehen Sie bitte nach links.', exampleNative: { fa: 'لطفاً به سمت چپ بروید.', en: 'Please go left.', zh: '请向左走。' } },
      ],
    },
    {
      id: 'de-u6', cefrLevel: 'A2', emoji: '🛒', colorTheme: 'emerald',
      title: { fa: 'خرید و مغازه‌ها', en: 'Shopping & Markets', zh: '购物与集市' },
      description: { fa: 'خرید در سوپرمارکت، پرسیدن قیمت و پرداخت', en: 'Shop smoothly and ask for prices', zh: '超市购物与询价' },
      grammarRule: { fa: 'برای پرسیدن قیمت از Wie viel kostet...? استفاده کنید.', en: 'Ask prices with "Wie viel kostet das?" (How much does that cost?).', zh: '询价用“Wie viel kostet das?”。' },
      pronunciationTip: { fa: 'در euro ترکیب eu شبیه «اُی» تلفظ می‌شود.', en: 'German "eu" sounds like "oy" (Euro = OY-roh).', zh: '德语 eu 读如“欧伊”。' },
      culturalNote: { fa: 'در سوپرمارکت‌های آلمان کیسه خرید خودتان را همراه ببرید.', en: 'Bring your own reusable shopping bag in German supermarkets.', zh: '去德国超市建议自带环保袋。' },
      vocab: [
        { target: 'der Preis', translit: 'der prys', meaning: { fa: 'قیمت', en: 'Price', zh: '价格' }, exampleTarget: 'Der Preis ist wirklich gut.', exampleNative: { fa: 'قیمت واقعاً خوب است.', en: 'The price is really good.', zh: '价格真的很不错。' }, article: 'der' },
        { target: 'billig', translit: 'BIL-ich', meaning: { fa: 'ارزان', en: 'Cheap', zh: '便宜' }, exampleTarget: 'Dieses Buch ist billig.', exampleNative: { fa: 'این کتاب ارزان است.', en: 'This book is cheap.', zh: '这本书很便宜。' } },
        { target: 'teuer', translit: 'TOY-er', meaning: { fa: 'گران', en: 'Expensive', zh: '昂贵' }, exampleTarget: 'Das ist mir zu teuer.', exampleNative: { fa: 'این برای من خیلی گران است.', en: 'That is too expensive for me.', zh: '对我来说太贵了。' } },
        { target: 'die Tasche', translit: 'dee TAH-sheh', meaning: { fa: 'کیف', en: 'Bag', zh: '包' }, exampleTarget: 'Brauchen Sie eine Tasche?', exampleNative: { fa: 'کیسه لازم دارید؟', en: 'Do you need a bag?', zh: '您需要袋子吗？' }, article: 'die' },
        { target: 'das Kleid', translit: 'dahs klyt', meaning: { fa: 'لباس', en: 'Dress', zh: '连衣裙' }, exampleTarget: 'Das Kleid steht dir gut.', exampleNative: { fa: 'این لباس خیلی بهت می‌آید.', en: 'That dress suits you well.', zh: '这件裙子很适合你。' }, article: 'das' },
        { target: 'kaufen', translit: 'KOW-fen', meaning: { fa: 'خریدن', en: 'To buy', zh: '购买' }, exampleTarget: 'Ich kaufe frisches Obst.', exampleNative: { fa: 'میوه تازه می‌خرم.', en: 'I am buying fresh fruit.', zh: '我在买新鲜水果。' } },
      ],
    },
    {
      id: 'de-u7', cefrLevel: 'B1', emoji: '💼', colorTheme: 'sky',
      title: { fa: 'کار، تحصیل و حرفه', en: 'Work, Study & Career', zh: '工作、学习与职业' },
      description: { fa: 'صحبت درباره شغل، دانشگاه و برنامه‌ریزی حرفه‌ای', en: 'Discuss professions, exams, and career goals', zh: '谈论职业、考试与规划' },
      grammarRule: { fa: 'در جمله‌های پیرو با weil فعل اصلی به آخر جمله می‌رود: ...weil ich Deutsch lerne.', en: 'Subordinating conjunction "weil" sends the verb to the end of the clause.', zh: '从句连词 weil 会把动词送到句尾。' },
      pronunciationTip: { fa: 'در Beruf تکیه روی هجای دوم است (be-ROOF).', en: 'Stress the second syllable in "Beruf" and "Büro".', zh: 'Beruf 的重音在第二音节。' },
      culturalNote: { fa: 'برای پرسیدن شغل از Was sind Sie von Beruf? استفاده کنید.', en: 'Ask professions politely with "Was machen Sie beruflich?"', zh: '礼貌询问职业说“Was machen Sie beruflich?”。' },
      vocab: [
        { target: 'die Arbeit', translit: 'dee AR-byt', meaning: { fa: 'کار', en: 'Work', zh: '工作' }, exampleTarget: 'Die Arbeit macht mir Spaß.', exampleNative: { fa: 'کارم برایم لذت‌بخش است.', en: 'I enjoy my work.', zh: '我很喜欢我的工作。' }, article: 'die' },
        { target: 'das Büro', translit: 'dahs bew-ROH', meaning: { fa: 'دفتر کار', en: 'Office', zh: '办公室' }, exampleTarget: 'Ich bin heute im Büro.', exampleNative: { fa: 'امروز در دفتر هستم.', en: 'I am in the office today.', zh: '我今天在办公室。' }, article: 'das' },
        { target: 'die Schule', translit: 'dee SHOO-leh', meaning: { fa: 'مدرسه', en: 'School', zh: '学校' }, exampleTarget: 'Die Schule beginnt um acht.', exampleNative: { fa: 'مدرسه ساعت هشت شروع می‌شود.', en: 'School starts at eight.', zh: '学校八点上课。' }, article: 'die' },
        { target: 'lernen', translit: 'LER-nen', meaning: { fa: 'یاد گرفتن', en: 'To learn', zh: '学习' }, exampleTarget: 'Ich lerne jeden Tag Deutsch.', exampleNative: { fa: 'هر روز آلمانی یاد می‌گیرم.', en: 'I learn German every day.', zh: '我每天学德语。' } },
        { target: 'der Beruf', translit: 'der beh-ROOF', meaning: { fa: 'شغل / حرفه', en: 'Profession', zh: '职业' }, exampleTarget: 'Was ist dein Beruf?', exampleNative: { fa: 'شغلت چیست؟', en: 'What is your profession?', zh: '你的职业是什么？' }, article: 'der' },
        { target: 'die Prüfung', translit: 'dee PREW-foong', meaning: { fa: 'امتحان', en: 'Exam', zh: '考试' }, exampleTarget: 'Ich bereite mich auf die Prüfung vor.', exampleNative: { fa: 'برای امتحان آماده می‌شوم.', en: 'I am preparing for the exam.', zh: '我正在准备考试。' }, article: 'die' },
      ],
    },
    {
      id: 'de-u8', cefrLevel: 'B1', emoji: '🌦️', colorTheme: 'amber',
      title: { fa: 'آب‌وهوا و سلامت', en: 'Weather & Health', zh: '天气与健康' },
      description: { fa: 'صحبت درباره هوا، احساس و ویزیت پزشک', en: 'Describe weather conditions and wellbeing', zh: '描述天气与身体状况' },
      grammarRule: { fa: 'عبارت Mir geht es gut (حالم خوب است) همیشه با ضمیر داتیو mir شروع می‌شود.', en: 'Use Dative pronouns for wellbeing: "Mir geht es gut" (I feel well).', zh: '表达感受常用第三格：“Mir geht es gut”。' },
      pronunciationTip: { fa: 'در schön لب‌ها را گرد کنید و صدای شبیه «اُ» همراه «اِ» بدهید.', en: 'Round your lips for "ö" in "schön" while saying "ay".', zh: '发 ö 时嘴唇圆起如发 o，舌位如 e。' },
      culturalNote: { fa: 'وقتی کسی عطسه می‌کند بگویید Gesundheit! (سلامت باشید!).', en: 'Say "Gesundheit!" whenever someone sneezes.', zh: '别人打喷嚏时说“Gesundheit!”。' },
      vocab: [
        { target: 'das Wetter', translit: 'dahs VET-er', meaning: { fa: 'آب‌وهوا', en: 'Weather', zh: '天气' }, exampleTarget: 'Das Wetter ist heute sonnig.', exampleNative: { fa: 'هوای امروز آفتابی است.', en: 'The weather is sunny today.', zh: '今天天气晴朗。' }, article: 'das' },
        { target: 'die Sonne', translit: 'dee ZOH-neh', meaning: { fa: 'خورشید', en: 'Sun', zh: '太阳' }, exampleTarget: 'Die Sonne scheint warm.', exampleNative: { fa: 'آفتاب گرم می‌تابد.', en: 'The sun shines warmly.', zh: '阳光很温暖。' }, article: 'die' },
        { target: 'der Regen', translit: 'der RAY-gen', meaning: { fa: 'باران', en: 'Rain', zh: '雨' }, exampleTarget: 'Es gibt heute starken Regen.', exampleNative: { fa: 'امروز باران شدیدی می‌آید.', en: 'There is heavy rain today.', zh: '今天有大雨。' }, article: 'der' },
        { target: 'der Arzt', translit: 'der artst', meaning: { fa: 'پزشک', en: 'Doctor', zh: '医生' }, exampleTarget: 'Ich muss zum Arzt gehen.', exampleNative: { fa: 'باید به پزشک بروم.', en: 'I have to go to the doctor.', zh: '我得去看医生。' }, article: 'der' },
        { target: 'gesund', translit: 'geh-ZOONT', meaning: { fa: 'سالم', en: 'Healthy', zh: '健康' }, exampleTarget: 'Sport hält uns gesund.', exampleNative: { fa: 'ورزش ما را سالم نگه می‌دارد.', en: 'Sports keep us healthy.', zh: '运动让我们保持健康。' } },
        { target: 'müde', translit: 'MEW-deh', meaning: { fa: 'خسته', en: 'Tired', zh: '累' }, exampleTarget: 'Ich bin heute etwas müde.', exampleNative: { fa: 'امروز کمی خسته‌ام.', en: 'I am a bit tired today.', zh: '我今天有点累。' } },
      ],
    },
    {
      id: 'de-u9', cefrLevel: 'B2', emoji: '💭', colorTheme: 'violet',
      title: { fa: 'نظر، فرهنگ و بحث', en: 'Opinions & Culture', zh: '观点与文化讨论' },
      description: { fa: 'بیان نظر شخصی و استدلال شفاف در آلمانی', en: 'Share opinions clearly with "Meiner Meinung nach"', zh: '清晰表达个人观点与论证' },
      grammarRule: { fa: 'بعد از Meiner Meinung nach فعل بلافاصله می‌آید (قانون V2!).', en: 'Keep V2 order right after "Meiner Meinung nach": ...ist das wichtig.', zh: '“Meiner Meinung nach”后紧接动词（V2）。' },
      pronunciationTip: { fa: 'در Kultur و Erfahrung با وضوح روی هجای اصلی تاکید کنید.', en: 'Give clear stress to the root syllable in compound nouns.', zh: '复合词与外来词注意重音位置。' },
      culturalNote: { fa: 'صحبت مستقیم و شفاف در بحث‌های آلمانی نشانه صداقت و احترام است.', en: 'Direct, well-structured opinions are appreciated in German discussions.', zh: '在德语交流中清晰直接表达意见很受欢迎。' },
      vocab: [
        { target: 'die Meinung', translit: 'dee MY-noong', meaning: { fa: 'نظر / دیدگاه', en: 'Opinion', zh: '观点' }, exampleTarget: 'Meiner Meinung nach ist das richtig.', exampleNative: { fa: 'به نظر من این درست است.', en: 'In my opinion, that is right.', zh: '在我看来这是对的。' }, article: 'die' },
        { target: 'die Kultur', translit: 'dee kool-TOOR', meaning: { fa: 'فرهنگ', en: 'Culture', zh: '文化' }, exampleTarget: 'Ich entdecke gern neue Kulturen.', exampleNative: { fa: 'کشف فرهنگ‌های جدید را دوست دارم.', en: 'I enjoy discovering new cultures.', zh: '我喜欢探索新文化。' }, article: 'die' },
        { target: 'die Erfahrung', translit: 'dee er-FAH-roong', meaning: { fa: 'تجربه', en: 'Experience', zh: '经验' }, exampleTarget: 'Das war eine tolle Erfahrung.', exampleNative: { fa: 'تجربه فوق‌العاده‌ای بود.', en: 'That was a great experience.', zh: '那是一次很棒的经历。' }, article: 'die' },
        { target: 'wichtig', translit: 'VICH-tich', meaning: { fa: 'مهم', en: 'Important', zh: '重要' }, exampleTarget: 'Sprachen zu lernen ist wichtig.', exampleNative: { fa: 'یادگیری زبان مهم است.', en: 'Learning languages is important.', zh: '学习语言很重要。' } },
        { target: 'deshalb', translit: 'DES-halp', meaning: { fa: 'به همین دلیل', en: 'Therefore', zh: '因此' }, exampleTarget: 'Es regnet, deshalb bleibe ich hier.', exampleNative: { fa: 'باران می‌آید، به همین دلیل اینجا می‌مانم.', en: 'It rains, so I stay here.', zh: '下雨了，所以我留在这里。' } },
        { target: 'trotzdem', translit: 'TROTS-daym', meaning: { fa: 'با وجود این', en: 'Nevertheless', zh: '尽管如此' }, exampleTarget: 'Es ist schwer, trotzdem übe ich weiter.', exampleNative: { fa: 'سخت است، با این حال ادامه می‌دهم.', en: 'It is hard; nevertheless I keep practicing.', zh: '虽然难，但我继续练习。' } },
      ],
    },
    {
      id: 'de-u10', cefrLevel: 'C1', emoji: '🏆', colorTheme: 'rose',
      title: { fa: 'تسلط، موفقیت و اصطلاحات', en: 'Mastery & Idioms', zh: '德语进阶与习语' },
      description: { fa: 'اصطلاحات بومی و بیان حرفه‌ای و روان', en: 'Polish fluency with classic German expressions', zh: '掌握地道德语表达与习语' },
      grammarRule: { fa: 'از ساختارهای مودبانه Konjunktiv II (ich würde / könnte) برای درخواست حرفه‌ای استفاده کنید.', en: 'Use Konjunktiv II (könnte / würde) for polished polite phrasing.', zh: '用第二虚拟式 könnte/würde 使表达更礼貌。' },
      pronunciationTip: { fa: 'در ترکیب‌های طولانی مثل Erfolgsgeschichte کلمات را در ذهنتان بشکنید.', en: 'Break long German compounds into root chunks for easy reading.', zh: '拆解德语长复合词可轻松朗读。' },
      culturalNote: { fa: 'عبارت Viel Erfolg! یعنی «موفقیت بسیار برایت آرزو می‌کنم!».', en: '"Viel Erfolg!" is the classic send-off for exams and big projects.', zh: '“Viel Erfolg!”是祝对方顺利成功的常用语。' },
      vocab: [
        { target: 'der Erfolg', translit: 'der er-FOLK', meaning: { fa: 'موفقیت', en: 'Success', zh: '成功' }, exampleTarget: 'Viel Erfolg bei deinem Projekt!', exampleNative: { fa: 'در پروژه‌ات موفق باشی!', en: 'Best of luck on your project!', zh: '祝你项目成功！' }, article: 'der' },
        { target: 'die Geduld', translit: 'dee geh-DOOLT', meaning: { fa: 'صبر و حوصله', en: 'Patience', zh: '耐心' }, exampleTarget: 'Mit Geduld schafft man alles.', exampleNative: { fa: 'با صبر می‌توان به همه‌چیز رسید.', en: 'With patience you achieve anything.', zh: '有耐心就能做到一切。' }, article: 'die' },
        { target: 'die Zukunft', translit: 'dee TSOO-koonft', meaning: { fa: 'آینده', en: 'Future', zh: '未来' }, exampleTarget: 'Ich blicke positiv in die Zukunft.', exampleNative: { fa: 'با دید مثبت به آینده نگاه می‌کنم.', en: 'I look positively to the future.', zh: '我对未来充满信心。' }, article: 'die' },
        { target: 'die Chance', translit: 'dee SHAHN-seh', meaning: { fa: 'فرصت', en: 'Opportunity', zh: '机会' }, exampleTarget: 'Das ist eine große Chance.', exampleNative: { fa: 'این یک فرصت بزرگ است.', en: 'That is a big opportunity.', zh: '这是一个绝佳机会。' }, article: 'die' },
        { target: 'fleißig', translit: 'FLY-sich', meaning: { fa: 'پرتلاش', en: 'Diligent', zh: '勤奋' }, exampleTarget: 'Du übst sehr fleißig!', exampleNative: { fa: 'خیلی پرتلاش تمرین می‌کنی!', en: 'You practice very diligently!', zh: '你练习得很勤奋！' } },
        { target: 'ausgezeichnet', translit: 'OWS-geh-tsykh-net', meaning: { fa: 'عالی / بی‌نقص', en: 'Excellent', zh: '极好' }, exampleTarget: 'Deine Aussprache ist ausgezeichnet!', exampleNative: { fa: 'تلفظت فوق‌العاده است!', en: 'Your pronunciation is excellent!', zh: '你的发音非常出色！' } },
      ],
    },
  ],

  fr: [
    {
      id: 'fr-u1', cefrLevel: 'A1', emoji: '👋', colorTheme: 'emerald',
      title: { fa: 'سلام و ادب فرانسوی', en: 'Greetings & Politeness', zh: '法语问候与礼貌' },
      description: { fa: 'شروع گرم و مودبانه گفتگو در فرانسه', en: 'Warm French greetings and essential manners', zh: '基础法语问候与礼貌用语' },
      grammarRule: { fa: 'همیشه گفتگو را با Bonjour شروع کنید؛ بسیار نشانه ادب در فرانسه است.', en: 'Always greet with "Bonjour" before asking any question.', zh: '在法国开口提问前务必先说“Bonjour”。' },
      pronunciationTip: { fa: 'حروف بی‌صدای پایانی در بسیاری از کلمات فرانسوی (مثل Salut و Merci) تلفظ نمی‌شوند.', en: 'Final consonants like "t" in "Salut" are usually silent.', zh: '法语词尾辅音（如 Salut 中的 t）通常不发音。' },
      culturalNote: { fa: 'با غریبه‌ها از vous و با دوستان نزدیک از tu استفاده کنید.', en: 'Use "vous" for formal situations and "tu" with friends.', zh: '对陌生人用 vous，对朋友用 tu。' },
      vocab: [
        { target: 'Bonjour', translit: 'bohn-ZHOOR', meaning: { fa: 'سلام / روز بخیر', en: 'Hello / Good day', zh: '你好' }, exampleTarget: 'Bonjour, comment allez-vous ?', exampleNative: { fa: 'سلام، حال شما چطور است؟', en: 'Hello, how are you?', zh: '你好，你好吗？' } },
        { target: 'Merci beaucoup', translit: 'mer-SEE boh-KOO', meaning: { fa: 'خیلی ممنون', en: 'Thank you very much', zh: '非常感谢' }, exampleTarget: 'Merci beaucoup pour votre aide !', exampleNative: { fa: 'خیلی ممنون از کمک شما!', en: 'Thank you very much for your help!', zh: '非常感谢您的帮助！' } },
        { target: 'S’il vous plaît', translit: 'seel voo PLEH', meaning: { fa: 'لطفاً', en: 'Please', zh: '请' }, exampleTarget: 'Un café, s’il vous plaît.', exampleNative: { fa: 'لطفاً یک قهوه.', en: 'One coffee, please.', zh: '请给我一杯咖啡。' } },
        { target: 'Excusez-moi', translit: 'eks-kew-zay MWAH', meaning: { fa: 'ببخشید', en: 'Excuse me', zh: '打扰一下' }, exampleTarget: 'Excusez-moi, où est le métro ?', exampleNative: { fa: 'ببخشید، مترو کجاست؟', en: 'Excuse me, where is the metro?', zh: '打扰一下，地铁站在哪儿？' } },
        { target: 'Salut', translit: 'sah-LEW', meaning: { fa: 'سلام (دوستانه)', en: 'Hi / Bye', zh: '嗨' }, exampleTarget: 'Salut, ça va bien ?', exampleNative: { fa: 'سلام، همه چی خوبه؟', en: 'Hi, is everything good?', zh: '嗨，一切都好吗？' } },
        { target: 'Au revoir', translit: 'oh ruh-VWAHR', meaning: { fa: 'خداحافظ', en: 'Goodbye', zh: '再见' }, exampleTarget: 'Au revoir et bonne journée !', exampleNative: { fa: 'خداحافظ و روز خوبی داشته باشید!', en: 'Goodbye and have a nice day!', zh: '再见，祝你今天愉快！' } },
      ],
    },
    {
      id: 'fr-u2', cefrLevel: 'A1', emoji: '🥐', colorTheme: 'amber',
      title: { fa: 'کافه، نانوایی و le/la', en: 'Café, Bakery & le/la', zh: '咖啡面包店与冠词 le/la' },
      description: { fa: 'سفارش قهوه و کرواسان با حرف تعریف درست', en: 'Order café favorites with masculine/feminine articles', zh: '掌握阴阳性冠词并点餐' },
      grammarRule: { fa: 'در فرانسه le/un مذکر و la/une مؤنث هستند: un croissant، une baguette.', en: 'Learn articles with every noun: le/un (m), la/une (f).', zh: '记住名词性别：le/un（阳），la/une（阴）。' },
      pronunciationTip: { fa: 'در croissant و pain صدای تو دماغی (نازال) وجود دارد.', en: 'French nasal vowels (pain, croissant) resonate gently through the nose.', zh: '法语鼻元音（如 pain, croissant）需轻带鼻腔共鸣。' },
      culturalNote: { fa: 'سفارش با Je voudrais... بسیار مودبانه‌تر از Je veux... است.', en: 'Always order politely with "Je voudrais..." (I would like...).', zh: '点餐时用“Je voudrais...”更礼貌。' },
      vocab: [
        { target: 'le café', translit: 'luh kah-FAY', meaning: { fa: 'قهوه', en: 'Coffee', zh: '咖啡' }, exampleTarget: 'Je voudrais un café, s’il vous plaît.', exampleNative: { fa: 'لطفاً یک قهوه می‌خواهم.', en: 'I would like a coffee, please.', zh: '请给我一杯咖啡。' }, article: 'le' },
        { target: 'le thé', translit: 'luh tay', meaning: { fa: 'چای', en: 'Tea', zh: '茶' }, exampleTarget: 'Tu aimes le thé vert ?', exampleNative: { fa: 'چای سبز دوست داری؟', en: 'Do you like green tea?', zh: '你喜欢绿茶吗？' }, article: 'le' },
        { target: 'le pain', translit: 'luh pan', meaning: { fa: 'نان', en: 'Bread', zh: '面包' }, exampleTarget: 'Le pain est tout chaud.', exampleNative: { fa: 'نان کاملاً گرم است.', en: 'The bread is warm.', zh: '面包很热乎。' }, article: 'le' },
        { target: 'la baguette', translit: 'lah bah-GET', meaning: { fa: 'نان باگت', en: 'Baguette', zh: '法棍' }, exampleTarget: 'Une baguette tradition, merci !', exampleNative: { fa: 'یک باگت سنتی، ممنون!', en: 'One traditional baguette, thanks!', zh: '来一根传统法棍，谢谢！' }, article: 'la' },
        { target: 'la soupe', translit: 'lah soop', meaning: { fa: 'سوپ', en: 'Soup', zh: '汤' }, exampleTarget: 'La soupe est délicieuse.', exampleNative: { fa: 'سوپ خوشمزه است.', en: 'The soup is delicious.', zh: '汤很好喝。' }, article: 'la' },
        { target: 'l’eau', translit: 'loh', meaning: { fa: 'آب', en: 'Water', zh: '水' }, exampleTarget: 'Une carafe d’eau, s’il vous plaît.', exampleNative: { fa: 'یک پارچ آب لطفاً.', en: 'A pitcher of water, please.', zh: '请给我一壶水。' }, article: 'la' },
      ],
    },
    {
      id: 'fr-u3', cefrLevel: 'A1', emoji: '🏠', colorTheme: 'sky',
      title: { fa: 'خانه و خانواده', en: 'Home & Family', zh: '家庭与居家' },
      description: { fa: 'معرفی خانواده با mon/ma/mes', en: 'Describe your family using possessives', zh: '用物主词介绍家人' },
      grammarRule: { fa: 'برای «مال من»: مذکر mon، مؤنث ma و جمع mes است.', en: 'Possessives agree with the noun: mon (m), ma (f), mes (pl).', zh: '物主形容词与名词性数一致：mon/ma/mes。' },
      pronunciationTip: { fa: 'در la maison صدای s بین دو مصوت مثل /z/ خوانده می‌شود.', en: 'Single "s" between vowels sounds like "z" (maison).', zh: '两个元音间的 s 读 /z/。' },
      culturalNote: { fa: 'دوستان نزدیک در فرانسه معمولاً با «bise» (بوسه کوتاه گونه) سلام می‌کنند.', en: 'Close friends often greet with "la bise" cheek kisses.', zh: '亲密朋友常以贴面礼问候。' },
      vocab: [
        { target: 'la maison', translit: 'lah meh-ZOHN', meaning: { fa: 'خانه', en: 'House', zh: '房子' }, exampleTarget: 'La maison est près du parc.', exampleNative: { fa: 'خانه نزدیک پارک است.', en: 'The house is near the park.', zh: '房子在公园附近。' }, article: 'la' },
        { target: 'la famille', translit: 'lah fah-MEE', meaning: { fa: 'خانواده', en: 'Family', zh: '家庭' }, exampleTarget: 'J’aime beaucoup ma famille.', exampleNative: { fa: 'خانواده‌ام را خیلی دوست دارم.', en: 'I love my family very much.', zh: '我很爱我的家人。' }, article: 'la' },
        { target: 'le père', translit: 'luh pehr', meaning: { fa: 'پدر', en: 'Father', zh: '父亲' }, exampleTarget: 'Mon père travaille à Lyon.', exampleNative: { fa: 'پدرم در لیون کار می‌کند.', en: 'My father works in Lyon.', zh: '我爸爸在里昂工作。' }, article: 'le' },
        { target: 'la mère', translit: 'lah mehr', meaning: { fa: 'مادر', en: 'Mother', zh: '母亲' }, exampleTarget: 'Ma mère cuisine très bien.', exampleNative: { fa: 'مادرم خیلی خوب آشپزی می‌کند.', en: 'My mother cooks very well.', zh: '我妈妈做饭很好吃。' }, article: 'la' },
        { target: 'l’ami', translit: 'lah-MEE', meaning: { fa: 'دوست', en: 'Friend', zh: '朋友' }, exampleTarget: 'C’est mon meilleur ami.', exampleNative: { fa: 'او بهترین دوست من است.', en: 'He is my best friend.', zh: '他是我最好的朋友。' }, article: 'le' },
        { target: 'la chambre', translit: 'lah SHAHM-bruh', meaning: { fa: 'اتاق', en: 'Room', zh: '房间' }, exampleTarget: 'La chambre est calme.', exampleNative: { fa: 'اتاق آرام است.', en: 'The room is quiet.', zh: '房间很安静。' }, article: 'la' },
      ],
    },
    {
      id: 'fr-u4', cefrLevel: 'A2', emoji: '⏰', colorTheme: 'violet',
      title: { fa: 'ساعت و زمان‌بندی', en: 'Time & Daily Plans', zh: '时间与日常计划' },
      description: { fa: 'پرسیدن ساعت و برنامه‌های روز و هفته', en: 'Ask the time and plan your week', zh: '询问时间与安排日程' },
      grammarRule: { fa: 'برای پرسیدن ساعت بگویید Quelle heure est-il ?', en: 'Ask the time formally with "Quelle heure est-il ?"', zh: '问时间用“Quelle heure est-il ?”。' },
      pronunciationTip: { fa: 'حرف h در heure صامت است و پیوند (liaison) ایجاد می‌کند.', en: 'Link vowels smoothly across silent "h" in "heure".', zh: 'heure 词首 h 不发音，注意连诵。' },
      culturalNote: { fa: 'در فرانسه زمان رسمی معمولاً با سیستم ۲۴ ساعته گفته می‌شود.', en: 'Train schedules and appointments use the 24-hour clock.', zh: '交通和正式日程常使用 24 小时制。' },
      vocab: [
        { target: 'le matin', translit: 'luh mah-TAN', meaning: { fa: 'صبح', en: 'Morning', zh: '早上' }, exampleTarget: 'Je lis le journal le matin.', exampleNative: { fa: 'صبح روزنامه می‌خوانم.', en: 'I read the paper in the morning.', zh: '我早上看报纸。' }, article: 'le' },
        { target: 'le soir', translit: 'luh swahr', meaning: { fa: 'عصر / شب', en: 'Evening', zh: '晚上' }, exampleTarget: 'À ce soir !', exampleNative: { fa: 'تا امشب!', en: 'See you tonight!', zh: '今晚见！' }, article: 'le' },
        { target: 'aujourd’hui', translit: 'oh-zhoor-DWEE', meaning: { fa: 'امروز', en: 'Today', zh: '今天' }, exampleTarget: 'Aujourd’hui il fait beau.', exampleNative: { fa: 'امروز هوا خوب است.', en: 'Today the weather is nice.', zh: '今天天气很好。' } },
        { target: 'demain', translit: 'duh-MAN', meaning: { fa: 'فردا', en: 'Tomorrow', zh: '明天' }, exampleTarget: 'Demain, je pars tôt.', exampleNative: { fa: 'فردا زود راه می‌افتم.', en: 'Tomorrow I leave early.', zh: '我明天一早出发。' } },
        { target: 'l’heure', translit: 'lur', meaning: { fa: 'ساعت', en: 'Hour / time', zh: '小时 / 时间' }, exampleTarget: 'Quelle heure est-il ?', exampleNative: { fa: 'ساعت چند است؟', en: 'What time is it?', zh: '现在几点了？' }, article: 'la' },
        { target: 'le week-end', translit: 'luh week-END', meaning: { fa: 'آخر هفته', en: 'Weekend', zh: '周末' }, exampleTarget: 'Bon week-end à tous !', exampleNative: { fa: 'آخر هفته خوبی داشته باشید!', en: 'Happy weekend everyone!', zh: '祝大家周末愉快！' }, article: 'le' },
      ],
    },
    {
      id: 'fr-u5', cefrLevel: 'A2', emoji: '🚆', colorTheme: 'rose',
      title: { fa: 'سفر، مترو و مسیرها', en: 'Travel, Metro & City', zh: '旅行、地铁与问路' },
      description: { fa: 'استفاده از TGV و مترو و پرسیدن آدرس', en: 'Catch trains and navigate French cities', zh: '乘坐高铁地铁与问路' },
      grammarRule: { fa: 'برای پرسیدن مکان بگویید Où est la gare ? (ایستگاه کجاست؟)', en: 'Use "Où est... ?" to ask for any location.', zh: '问地点用“Où est... ?”。' },
      pronunciationTip: { fa: 'در gare و train صدای r ملایم فرانسوی در ته گلو تولید می‌شود.', en: 'Keep the French "r" gentle in the back of the throat.', zh: '法语 r 发柔和的小舌擦音。' },
      culturalNote: { fa: 'قطار TGV شهرهای بزرگ فرانسه را بسیار سریع به هم وصل می‌کند.', en: 'France’s TGV trains make day trips effortless.', zh: '法国高铁 TGV 快捷连接主要城市。' },
      vocab: [
        { target: 'la gare', translit: 'lah gahr', meaning: { fa: 'ایستگاه قطار', en: 'Train station', zh: '火车站' }, exampleTarget: 'Où est la gare, s’il vous plaît ?', exampleNative: { fa: 'لطفاً ایستگاه قطار کجاست؟', en: 'Where is the station, please?', zh: '请问火车站在哪儿？' }, article: 'la' },
        { target: 'le métro', translit: 'luh may-TROH', meaning: { fa: 'مترو', en: 'Metro', zh: '地铁' }, exampleTarget: 'Je prends le métro.', exampleNative: { fa: 'با مترو می‌روم.', en: 'I take the metro.', zh: '我坐地铁。' }, article: 'le' },
        { target: 'le billet', translit: 'luh bee-YAY', meaning: { fa: 'بلیط', en: 'Ticket', zh: '车票' }, exampleTarget: 'Un billet pour Paris, merci.', exampleNative: { fa: 'یک بلیط برای پاریس، ممنون.', en: 'One ticket to Paris, thanks.', zh: '一张去巴黎的票，谢谢。' }, article: 'le' },
        { target: 'l’aéroport', translit: 'lah-ay-roh-POR', meaning: { fa: 'فرودگاه', en: 'Airport', zh: '机场' }, exampleTarget: 'L’aéroport est à trente minutes.', exampleNative: { fa: 'فرودگاه سی دقیقه راه است.', en: 'The airport is thirty minutes away.', zh: '机场距离三十分钟。' }, article: 'le' },
        { target: 'la rue', translit: 'lah rew', meaning: { fa: 'خیابان', en: 'Street', zh: '街道' }, exampleTarget: 'Cette rue est magnifique.', exampleNative: { fa: 'این خیابان فوق‌العاده است.', en: 'This street is gorgeous.', zh: '这条街很美。' }, article: 'la' },
        { target: 'à gauche', translit: 'ah gohsh', meaning: { fa: 'به سمت چپ', en: 'To the left', zh: '向左' }, exampleTarget: 'Tournez à gauche ici.', exampleNative: { fa: 'اینجا به چپ بپیچید.', en: 'Turn left here.', zh: '在这里左转。' } },
      ],
    },
    {
      id: 'fr-u6', cefrLevel: 'A2', emoji: '🛍️', colorTheme: 'emerald',
      title: { fa: 'خرید و بازار', en: 'Shopping & Markets', zh: '购物与集市' },
      description: { fa: 'پرسیدن قیمت و خرید در بوتیک‌ها و بازارها', en: 'Browse markets, ask prices, and buy clothes', zh: '集市购物与询价' },
      grammarRule: { fa: 'برای پرسیدن قیمت بگویید C’est combien ? (چند است؟)', en: 'Ask "C’est combien ?" for any quick price check.', zh: '询价常用“C’est combien ?”。' },
      pronunciationTip: { fa: 'در combien صدای m با مصوت قبلی تو دماغی می‌شود.', en: 'Nasalize "om" in "combien" before the "b".', zh: '注意 combien 中的鼻音 om。' },
      culturalNote: { fa: 'بازارهای هفتگی فرانسه برای خرید میوه، نان و پنیر تازه عالی هستند.', en: 'Weekly open-air markets are a beloved part of French life.', zh: '法国露天市集非常适合买新鲜食材。' },
      vocab: [
        { target: 'le marché', translit: 'luh mar-SHAY', meaning: { fa: 'بازار', en: 'Market', zh: '市场' }, exampleTarget: 'Je vais au marché le samedi.', exampleNative: { fa: 'شنبه‌ها به بازار می‌روم.', en: 'I go to the market on Saturdays.', zh: '我周六去市场。' }, article: 'le' },
        { target: 'le prix', translit: 'luh pree', meaning: { fa: 'قیمت', en: 'Price', zh: '价格' }, exampleTarget: 'Quel est le prix ?', exampleNative: { fa: 'قیمت چند است؟', en: 'What is the price?', zh: '价格是多少？' }, article: 'le' },
        { target: 'cher', translit: 'shehr', meaning: { fa: 'گران', en: 'Expensive', zh: '昂贵' }, exampleTarget: 'C’est un peu trop cher.', exampleNative: { fa: 'کمی بیش از حد گران است.', en: 'It is a bit too expensive.', zh: '有点太贵了。' } },
        { target: 'la robe', translit: 'lah rohb', meaning: { fa: 'پیراهن', en: 'Dress', zh: '连衣裙' }, exampleTarget: 'Cette robe est très jolie.', exampleNative: { fa: 'این پیراهن خیلی زیباست.', en: 'This dress is very pretty.', zh: '这条裙子很漂亮。' }, article: 'la' },
        { target: 'le sac', translit: 'luh sahk', meaning: { fa: 'کیف', en: 'Bag', zh: '包' }, exampleTarget: 'J’ai besoin d’un sac.', exampleNative: { fa: 'یک کیف نیاز دارم.', en: 'I need a bag.', zh: '我需要一个袋子。' }, article: 'le' },
        { target: 'acheter', translit: 'ash-TAY', meaning: { fa: 'خریدن', en: 'To buy', zh: '买' }, exampleTarget: 'Je veux acheter un livre.', exampleNative: { fa: 'می‌خواهم یک کتاب بخرم.', en: 'I want to buy a book.', zh: '我想买一本书。' } },
      ],
    },
    {
      id: 'fr-u7', cefrLevel: 'B1', emoji: '💼', colorTheme: 'sky',
      title: { fa: 'کار، دانشگاه و آینده', en: 'Work, Study & Goals', zh: '工作、大学与目标' },
      description: { fa: 'صحبت درباره شغل، یادگیری و پروژه‌ها', en: 'Talk about work, studies, and ambitions', zh: '谈论职业、学习与项目' },
      grammarRule: { fa: 'در زبان فرانسه برای گفتن «می‌خواهم...» از Je veux یا مودبانه‌تر Je souhaite استفاده کنید.', en: 'Use "je veux" casually and "je souhaite" in professional emails.', zh: '日常用 je veux，正式邮件用 je souhaite。' },
      pronunciationTip: { fa: 'در travail ترکیب -ail مثل «آی» نرم تلفظ می‌شود.', en: 'Pronounce "-ail" in "travail" smoothly like "eye".', zh: 'travail 词尾 -ail 读如轻柔的“艾”。' },
      culturalNote: { fa: 'تعادل میان کار و زندگی شخصی در فرهنگ فرانسه بسیار مهم است.', en: 'Work-life balance is widely valued across French workplaces.', zh: '法国职场非常重视工作与生活平衡。' },
      vocab: [
        { target: 'le travail', translit: 'luh trah-VYE', meaning: { fa: 'کار', en: 'Work', zh: '工作' }, exampleTarget: 'J’adore mon travail.', exampleNative: { fa: 'عاشق کارم هستم.', en: 'I love my work.', zh: '我热爱我的工作。' }, article: 'le' },
        { target: 'l’école', translit: 'lay-KOHL', meaning: { fa: 'مدرسه', en: 'School', zh: '学校' }, exampleTarget: 'Il va à l’école à vélo.', exampleNative: { fa: 'او با دوچرخه به مدرسه می‌رود.', en: 'He bikes to school.', zh: '他骑车去学校。' }, article: 'la' },
        { target: 'l’étude', translit: 'lay-TEWD', meaning: { fa: 'تحصیل', en: 'Study', zh: '学习' }, exampleTarget: 'Les études demandent du temps.', exampleNative: { fa: 'تحصیل زمان می‌برد.', en: 'Studies take time.', zh: '学习需要时间。' }, article: 'la' },
        { target: 'le projet', translit: 'luh proh-ZHAY', meaning: { fa: 'پروژه', en: 'Project', zh: '项目' }, exampleTarget: 'Notre projet avance bien.', exampleNative: { fa: 'پروژه ما خوب پیش می‌رود.', en: 'Our project is moving well.', zh: '我们的项目进展顺利。' }, article: 'le' },
        { target: 'la réunion', translit: 'lah ray-ew-NYOHN', meaning: { fa: 'جلسه', en: 'Meeting', zh: '会议' }, exampleTarget: 'La réunion commence à dix heures.', exampleNative: { fa: 'جلسه ساعت ده شروع می‌شود.', en: 'The meeting starts at ten.', zh: '会议十点开始。' }, article: 'la' },
        { target: 'apprendre', translit: 'ah-PRAHN-druh', meaning: { fa: 'یاد گرفتن', en: 'To learn', zh: '学习' }, exampleTarget: 'J’aime apprendre le français.', exampleNative: { fa: 'یادگیری فرانسه را دوست دارم.', en: 'I love learning French.', zh: '我喜欢学法语。' } },
      ],
    },
    {
      id: 'fr-u8', cefrLevel: 'B1', emoji: '🌤️', colorTheme: 'amber',
      title: { fa: 'هوا، سلامت و احساسات', en: 'Weather & Feelings', zh: '天气与感受' },
      description: { fa: 'توصیف آب‌وهوا و بیان حس و حال روزانه', en: 'Express mood, weather, and health', zh: '表达心情、天气与健康' },
      grammarRule: { fa: 'برای توصیف هوا از ساختار غیرشخصی Il fait + صفت استفاده کنید: Il fait chaud.', en: 'Use "Il fait..." for weather conditions: Il fait beau / chaud / froid.', zh: '用“Il fait + 形容词”描述天气。' },
      pronunciationTip: { fa: 'در chaud حرف d پایانی صامت است (shoh).', en: 'Keep the final "d" in "chaud" and "froid" silent.', zh: 'chaud 和 froid 词尾 d 不发音。' },
      culturalNote: { fa: 'صحبت کوتاه درباره هوا یک یخ‌شکن رایج در فرانسه است.', en: 'Chatting about the weather is a friendly everyday opener.', zh: '聊天气是日常寒暄的常用开场。' },
      vocab: [
        { target: 'le soleil', translit: 'luh soh-LAY', meaning: { fa: 'خورشید', en: 'Sun', zh: '太阳' }, exampleTarget: 'Il y a beaucoup de soleil.', exampleNative: { fa: 'آفتاب زیادی است.', en: 'It is very sunny.', zh: '阳光很好。' }, article: 'le' },
        { target: 'la pluie', translit: 'lah plwee', meaning: { fa: 'باران', en: 'Rain', zh: '雨' }, exampleTarget: 'J’aime marcher sous la pluie.', exampleNative: { fa: 'پیاده‌روی زیر باران را دوست دارم.', en: 'I like walking in the rain.', zh: '我喜欢雨中散步。' }, article: 'la' },
        { target: 'content', translit: 'kohn-TAHN', meaning: { fa: 'خوشحال', en: 'Happy', zh: '开心' }, exampleTarget: 'Je suis très content aujourd’hui.', exampleNative: { fa: 'امروز خیلی خوشحالم.', en: 'I am very happy today.', zh: '我今天很开心。' } },
        { target: 'fatigué', translit: 'fah-tee-GAY', meaning: { fa: 'خسته', en: 'Tired', zh: '累' }, exampleTarget: 'Elle est un peu fatiguée.', exampleNative: { fa: 'او کمی خسته است.', en: 'She is a little tired.', zh: '她有点累。' } },
        { target: 'le médecin', translit: 'luh mayd-SAN', meaning: { fa: 'پزشک', en: 'Doctor', zh: '医生' }, exampleTarget: 'Je consulte un médecin.', exampleNative: { fa: 'به پزشک مراجعه می‌کنم.', en: 'I am seeing a doctor.', zh: '我去看医生。' }, article: 'le' },
        { target: 'la santé', translit: 'lah sahn-TAY', meaning: { fa: 'سلامتی', en: 'Health', zh: '健康' }, exampleTarget: 'La santé est précieuse.', exampleNative: { fa: 'سلامتی ارزشمند است.', en: 'Health is precious.', zh: '健康很宝贵。' }, article: 'la' },
      ],
    },
    {
      id: 'fr-u9', cefrLevel: 'B2', emoji: '💭', colorTheme: 'violet',
      title: { fa: 'نظر و فرهنگ فرانسوی', en: 'Opinions & Culture', zh: '观点与法国文化' },
      description: { fa: 'بيان ایده و گفتگو درباره هنر و جامعه', en: 'Share perspectives on art, books, and life', zh: '讨论艺术、书籍与生活观点' },
      grammarRule: { fa: 'عبارت À mon avis... (به نظر من...) شروع عالی برای بیان دیدگاه است.', en: 'Lead clear opinions with "À mon avis..." or "Je pense que...".', zh: '用“À mon avis...”或“Je pense que...”引出观点。' },
      pronunciationTip: { fa: 'در français حرف ç همیشه صدای /s/ می‌دهد.', en: 'The cedilla "ç" always sounds like a soft "s" (français).', zh: '软音符 ç 始终发 /s/ 音。' },
      culturalNote: { fa: 'گفتگو درباره کتاب، سینما و فلسفه بخش دوست‌داشتنی فرهنگ فرانسه است.', en: 'Lively debates about books and cinema are cherished in France.', zh: '文学与电影讨论是法国生活的重要部分。' },
      vocab: [
        { target: 'l’avis', translit: 'lah-VEE', meaning: { fa: 'نظر', en: 'Opinion', zh: '看法' }, exampleTarget: 'À mon avis, c’est une bonne idée.', exampleNative: { fa: 'به نظر من ایده خوبی است.', en: 'In my opinion, that is a good idea.', zh: '在我看来这是好主意。' }, article: 'le' },
        { target: 'la culture', translit: 'lah kewl-TEWR', meaning: { fa: 'فرهنگ', en: 'Culture', zh: '文化' }, exampleTarget: 'La culture française est riche.', exampleNative: { fa: 'فرهنگ فرانسه غنی است.', en: 'French culture is rich.', zh: '法国文化很丰富。' }, article: 'la' },
        { target: 'le livre', translit: 'luh LEE-vruh', meaning: { fa: 'کتاب', en: 'Book', zh: '书' }, exampleTarget: 'Ce livre est passionnant.', exampleNative: { fa: 'این کتاب جذاب است.', en: 'This book is fascinating.', zh: '这本书很精彩。' }, article: 'le' },
        { target: 'l’art', translit: 'lahr', meaning: { fa: 'هنر', en: 'Art', zh: '艺术' }, exampleTarget: 'Nous visitons le musée d’art.', exampleNative: { fa: 'از موزه هنر بازدید می‌کنیم.', en: 'We are visiting the art museum.', zh: '我们在参观艺术博物馆。' }, article: 'le' },
        { target: 'd’accord', translit: 'dah-KOR', meaning: { fa: 'موافقم / باشه', en: 'Agreed / OK', zh: '同意 / 好的' }, exampleTarget: 'Oui, je suis d’accord !', exampleNative: { fa: 'بله، موافقم!', en: 'Yes, I agree!', zh: '是的，我同意！' } },
        { target: 'cependant', translit: 'suh-pahn-DAHN', meaning: { fa: 'با این حال', en: 'However', zh: '然而' }, exampleTarget: 'C’est simple, cependant efficace.', exampleNative: { fa: 'ساده است، با این حال مؤثر.', en: 'It is simple, yet effective.', zh: '简单但很有效。' } },
      ],
    },
    {
      id: 'fr-u10', cefrLevel: 'C1', emoji: '🏆', colorTheme: 'rose',
      title: { fa: 'تسلط و اصطلاحات بومی', en: 'Fluency & Idioms', zh: '法语流利与习语' },
      description: { fa: 'عبارت‌های زیبا و پرکاربرد برای گفتار روان', en: 'Sound natural with classic French expressions', zh: '掌握地道法语习语与优雅表达' },
      grammarRule: { fa: 'در عبارت‌های روزمره با حالت شرطی (on pourrait) می‌توانید پیشنهادهای نرم و حرفه‌ای بدهید.', en: 'Soften suggestions with the conditional: "On pourrait..."', zh: '用条件式“On pourrait...”温和提建议。' },
      pronunciationTip: { fa: 'در Bon courage ! آهنگ جمله پرانرژی و رو به بالا است.', en: 'Keep your intonation lively and warm on encouraging phrases.', zh: '鼓励用语保持温暖上扬语调。' },
      culturalNote: { fa: 'عبارت Bon courage ! یعنی «قوی باش / موفق باشی!» و خیلی محبوب است.', en: 'Say "Bon courage !" to cheer someone on before a tough task.', zh: '“Bon courage !”是鼓励他人的高频句。' },
      vocab: [
        { target: 'le succès', translit: 'luh sewk-SEH', meaning: { fa: 'موفقیت', en: 'Success', zh: '成功' }, exampleTarget: 'C’est un grand succès !', exampleNative: { fa: 'این یک موفقیت بزرگ است!', en: 'That is a huge success!', zh: '这是一个巨大的成功！' }, article: 'le' },
        { target: 'la patience', translit: 'lah pah-SYAHNS', meaning: { fa: 'صبر', en: 'Patience', zh: '耐心' }, exampleTarget: 'La patience porte ses fruits.', exampleNative: { fa: 'صبر نتیجه می‌دهد.', en: 'Patience pays off.', zh: '耐心终有回报。' }, article: 'la' },
        { target: 'l’avenir', translit: 'lahv-NEER', meaning: { fa: 'آینده', en: 'Future', zh: '未来' }, exampleTarget: 'L’avenir est plein de promesses.', exampleNative: { fa: 'آینده پر از امید است.', en: 'The future is full of promise.', zh: '未来充满希望。' }, article: 'le' },
        { target: 'formidable', translit: 'for-mee-DAH-bluh', meaning: { fa: 'فوق‌العاده', en: 'Wonderful', zh: '太棒了' }, exampleTarget: 'Quelle idée formidable !', exampleNative: { fa: 'چه ایده فوق‌العاده‌ای!', en: 'What a wonderful idea!', zh: '多棒的主意！' } },
        { target: 'bon courage', translit: 'bohn koo-RAHZH', meaning: { fa: 'موفق باشی!', en: 'Good luck!', zh: '加油' }, exampleTarget: 'Bon courage pour demain !', exampleNative: { fa: 'برای فردا موفق باشی!', en: 'Good luck for tomorrow!', zh: '祝你明天加油！' } },
        { target: 'peu à peu', translit: 'puh ah puh', meaning: { fa: 'کم‌کم / به‌تدریج', en: 'Little by little', zh: '逐渐' }, exampleTarget: 'Peu à peu, tout devient clair.', exampleNative: { fa: 'کم‌کم همه‌چیز روشن می‌شود.', en: 'Little by little, everything becomes clear.', zh: '渐渐地一切都会清晰。' } },
      ],
    },
  ],

  fa: [
    {
      id: 'fa-u1', cefrLevel: 'A1', emoji: '👋', colorTheme: 'emerald',
      title: { fa: 'سلام و تعارف‌های فارسی', en: 'Greetings & Ta’arof', zh: '波斯语问候与客套礼节' },
      description: { fa: 'آشنایی با سلام، احوال‌پرسی و احترام در فارسی', en: 'Warm Persian greetings, thanks, and politeness', zh: '学习温暖的波斯语问候与礼貌用语' },
      grammarRule: { fa: 'در فارسی فعل معمولاً در انتهای جمله می‌آید: «من خوبم.»', en: 'Persian is SOV: verbs normally go at the end of the sentence.', zh: '波斯语是 SOV 语序，动词通常位于句尾。' },
      pronunciationTip: { fa: 'در «ممنون» صدای «م» و «ن» روشن و بدون کشیدگی اضافه تلفظ می‌شوند.', en: 'Pronounce "aa" long as in "father" (Salam = sa-LAAM).', zh: '注意波斯语长元音 ā 饱满清晰（Salām）。' },
      culturalNote: { fa: 'واژه «بفرمایید» هم‌زمان معنای «لطفاً»، «تقدم دارید» و «خوش آمدید» می‌دهد!', en: '"Befarmaid" is a warm magic word meaning "Please / Go ahead / Welcome".', zh: '“Befarmāīd”是百搭礼貌词，可表“请/您先请/欢迎”。' },
      vocab: [
        { target: 'سلام', translit: 'Salām', meaning: { fa: 'سلام', en: 'Hello', zh: '你好' }, exampleTarget: 'سلام، حال شما چطور است؟', exampleTranslit: 'Salām, hāl-e shomā chetor ast?', exampleNative: { fa: 'سلام، حال شما چطور است؟', en: 'Hello, how are you?', zh: '你好，您身体好吗？' } },
        { target: 'ممنون', translit: 'Mamnoon', meaning: { fa: 'ممنون', en: 'Thank you', zh: '谢谢' }, exampleTarget: 'خیلی ممنون از کمکتان!', exampleTranslit: 'Kheyli mamnoon az komak-etān!', exampleNative: { fa: 'خیلی ممنون از کمکتان!', en: 'Thank you so much for your help!', zh: '非常感谢您的帮助！' } },
        { target: 'بفرمایید', translit: 'Befarmaid', meaning: { fa: 'بفرمایید / لطفاً', en: 'Please / Here you go', zh: '请' }, exampleTarget: 'بفرمایید داخل، خوش آمدید.', exampleTranslit: 'Befarmaid dākhel, khosh āmadid.', exampleNative: { fa: 'بفرمایید داخل، خوش آمدید.', en: 'Please come in, welcome.', zh: '请进，欢迎。' } },
        { target: 'ببخشید', translit: 'Bebakhshid', meaning: { fa: 'ببخشید', en: 'Excuse me / Sorry', zh: '打扰一下' }, exampleTarget: 'ببخشید، ساعت چند است؟', exampleTranslit: 'Bebakhshid, sā’at chand ast?', exampleNative: { fa: 'ببخشید، ساعت چند است؟', en: 'Excuse me, what time is it?', zh: '请问几点了？' } },
        { target: 'خوش آمدید', translit: 'Khosh āmadid', meaning: { fa: 'خوش آمدید', en: 'Welcome', zh: '欢迎' }, exampleTarget: 'به خانه ما خوش آمدید!', exampleTranslit: 'Be khāneh-ye mā khosh āmadid!', exampleNative: { fa: 'به خانه ما خوش آمدید!', en: 'Welcome to our home!', zh: '欢迎来到我们家！' } },
        { target: 'خداحافظ', translit: 'Khodāhāfez', meaning: { fa: 'خداحافظ', en: 'Goodbye', zh: '再见' }, exampleTarget: 'به امید دیدار، خداحافظ!', exampleTranslit: 'Be omid-e didār, khodāhāfez!', exampleNative: { fa: 'به امید دیدار، خداحافظ!', en: 'See you again, goodbye!', zh: '再会，再见！' } },
      ],
    },
    {
      id: 'fa-u2', cefrLevel: 'A1', emoji: '🫖', colorTheme: 'amber',
      title: { fa: 'چایخانه، غذا و مهمان‌نوازی', en: 'Tea House & Food', zh: '茶馆、美食与待客' },
      description: { fa: 'سفارش چای، نان، آب و کلمات پرکاربرد سفره', en: 'Order tea, bread, and everyday Persian dishes', zh: '点茶、面包与日常波斯美食' },
      grammarRule: { fa: 'برای اتصال صفت به اسم از صدای اضافه (-e / ezafe) استفاده می‌شود: چایِ داغ (chāy-e dāgh).', en: 'Link noun + adjective with the unwritten ezafe "-e" sound: chāy-e dāgh (hot tea).', zh: '用轻音 -e（ezafe）连接名词与形容词：chāy-e dāgh。' },
      pronunciationTip: { fa: 'حرف «خ» در «خوشمزه» نرم و پیوسته از گلو تلفظ می‌شود.', en: 'Pronounce "kh" gently like the "ch" in Scottish "loch".', zh: '字母 kh 发柔和的小舌擦音。' },
      culturalNote: { fa: 'چای داغ با نبات نماد گرم مهمان‌نوازی ایرانی است.', en: 'Hot tea with saffron rock candy (nabāt) is the heart of Iranian hospitality.', zh: '藏红花冰糖热茶是伊朗待客象征。' },
      vocab: [
        { target: 'چای', translit: 'Chāy', meaning: { fa: 'چای', en: 'Tea', zh: '茶' }, exampleTarget: 'یک فنجان چای داغ لطفاً.', exampleTranslit: 'Yek fenjān chāy-e dāgh lotfan.', exampleNative: { fa: 'یک فنجان چای داغ لطفاً.', en: 'One cup of hot tea, please.', zh: '请给我一杯热茶。' } },
        { target: 'آب', translit: 'Āb', meaning: { fa: 'آب', en: 'Water', zh: '水' }, exampleTarget: 'یک لیوان آب خنک می‌خواهم.', exampleTranslit: 'Yek livān āb-e khonak mikhāham.', exampleNative: { fa: 'یک لیوان آب خنک می‌خواهم.', en: 'I would like a glass of cool water.', zh: '我想要一杯凉水。' } },
        { target: 'نان', translit: 'Nān', meaning: { fa: 'نان', en: 'Bread', zh: '面包' }, exampleTarget: 'این نان خیلی تازه است.', exampleTranslit: 'In nān kheyli tāzeh ast.', exampleNative: { fa: 'این نان خیلی تازه است.', en: 'This bread is very fresh.', zh: '这面包很新鲜。' } },
        { target: 'برنج', translit: 'Berenj', meaning: { fa: 'برنج', en: 'Rice', zh: '米饭' }, exampleTarget: 'برنج ایرانی عطر خوبی دارد.', exampleTranslit: 'Berenj-e irāni atr-e khubi dārad.', exampleNative: { fa: 'برنج ایرانی عطر خوبی دارد.', en: 'Persian rice smells wonderful.', zh: '波斯米饭香气扑鼻。' } },
        { target: 'قهوه', translit: 'Ghahveh', meaning: { fa: 'قهوه', en: 'Coffee', zh: '咖啡' }, exampleTarget: 'قهوه با شیر دوست دارم.', exampleTranslit: 'Ghahveh bā shir dust dāram.', exampleNative: { fa: 'قهوه با شیر دوست دارم.', en: 'I like coffee with milk.', zh: '我喜欢加奶的咖啡。' } },
        { target: 'خوشمزه', translit: 'Khoshmazeh', meaning: { fa: 'خوشمزه', en: 'Delicious', zh: '好吃' }, exampleTarget: 'این غذا خیلی خوشمزه است!', exampleTranslit: 'In ghazā kheyli khoshmazeh ast!', exampleNative: { fa: 'این غذا خیلی خوشمزه است!', en: 'This food is delicious!', zh: '这道菜非常好吃！' } },
      ],
    },
    {
      id: 'fa-u3', cefrLevel: 'A1', emoji: '🏠', colorTheme: 'sky',
      title: { fa: 'خانواده و خانه', en: 'Family & Home', zh: '家庭与居家' },
      description: { fa: 'نام اعضای خانواده و واژگان صمیمی خانه', en: 'Talk about relatives and home life', zh: '介绍家人与家居词汇' },
      grammarRule: { fa: 'پسوندهای مالکیت (-am، -at، -ash) به آخر اسم می‌چسبند: خانه‌ام = خانه من.', en: 'Attach possessive endings directly: khāneh-am (my home), dust-am (my friend).', zh: '物主后缀直接附在名词后：khāneh-am（我家）。' },
      pronunciationTip: { fa: 'در فارسی همه خط‌ها از راست به چپ نوشته و خوانده می‌شوند.', en: 'Persian script flows smoothly right-to-left (RTL).', zh: '波斯语文字从右向左书写阅读。' },
      culturalNote: { fa: 'احترام به پدر و مادر و جمع‌های خانوادگی در فرهنگ ایران بسیار پررنگ است.', en: 'Family gatherings are warm, lively, and central to daily life.', zh: '家庭聚会在伊朗文化中非常温暖重要。' },
      vocab: [
        { target: 'خانه', translit: 'Khāneh', meaning: { fa: 'خانه', en: 'Home', zh: '家' }, exampleTarget: 'خانه ما نزدیک پارک است.', exampleTranslit: 'Khāneh-ye mā nazdik-e pārk ast.', exampleNative: { fa: 'خانه ما نزدیک پارک است.', en: 'Our home is near the park.', zh: '我家在公园附近。' } },
        { target: 'پدر', translit: 'Pedar', meaning: { fa: 'پدر', en: 'Father', zh: '父亲' }, exampleTarget: 'پدرم بسیار مهربان است.', exampleTranslit: 'Pedar-am besyār mehrabān ast.', exampleNative: { fa: 'پدرم بسیار مهربان است.', en: 'My father is very kind.', zh: '我爸爸非常善良。' } },
        { target: 'مادر', translit: 'Mādar', meaning: { fa: 'مادر', en: 'Mother', zh: '母亲' }, exampleTarget: 'مادرم کتاب می‌خواند.', exampleTranslit: 'Mādar-am ketāb mikhānad.', exampleNative: { fa: 'مادرم کتاب می‌خواند.', en: 'My mother is reading a book.', zh: '我妈妈正在看书。' } },
        { target: 'دوست', translit: 'Dust', meaning: { fa: 'دوست', en: 'Friend', zh: '朋友' }, exampleTarget: 'او دوست خوب من است.', exampleTranslit: 'U dust-e khub-e man ast.', exampleNative: { fa: 'او دوست خوب من است.', en: 'They are my good friend.', zh: '他是我的好朋友。' } },
        { target: 'خانواده', translit: 'Khānevādeh', meaning: { fa: 'خانواده', en: 'Family', zh: '家庭' }, exampleTarget: 'خانواده من در تهران هستند.', exampleTranslit: 'Khānevādeh-ye man dar Tehrān hastand.', exampleNative: { fa: 'خانواده من در تهران هستند.', en: 'My family is in Tehran.', zh: '我家人住在德黑兰。' } },
        { target: 'برادر', translit: 'Barādar', meaning: { fa: 'برادر', en: 'Brother', zh: '兄弟' }, exampleTarget: 'یک برادر بزرگ‌تر دارم.', exampleTranslit: 'Yek barādar-e bozorgtar dāram.', exampleNative: { fa: 'یک برادر بزرگ‌تر دارم.', en: 'I have an older brother.', zh: '我有一个哥哥。' } },
      ],
    },
    {
      id: 'fa-u4', cefrLevel: 'A2', emoji: '⏰', colorTheme: 'violet',
      title: { fa: 'زمان، ساعت و روزها', en: 'Time & Daily Schedule', zh: '时间与日常安排' },
      description: { fa: 'پرسیدن ساعت و برنامه‌ریزی روزهای هفته', en: 'Tell time and plan your days naturally', zh: '学会表达时间与日程' },
      grammarRule: { fa: 'برای مفعول معین در فارسی نشانه «را» بعد از اسم می‌آید: کتاب را می‌خوانم.', en: 'Place "rā" right after a definite direct object: ketāb rā mikhānam.', zh: '特指宾语后加助词 rā。' },
      pronunciationTip: { fa: 'در «صبح» صدای «ح» شبیه «ه» نرم در فارسی امروز تلفظ می‌شود.', en: 'In modern Persian, "ح" and "ه" share a soft "h" sound.', zh: '现代波斯语中 ح 和 ه 均发柔和的 /h/。' },
      culturalNote: { fa: 'اولین روز هفته در تقویم ایران «شنبه» و روز تعطیل هفتگی «جمعه» است.', en: 'The Persian week begins on Saturday (Shanbeh) and rests on Friday.', zh: '伊朗一周从周六开始，周五为休息日。' },
      vocab: [
        { target: 'امروز', translit: 'Emruz', meaning: { fa: 'امروز', en: 'Today', zh: '今天' }, exampleTarget: 'امروز هوا بسیار دلپذیر است.', exampleTranslit: 'Emruz havā besyār delpazir ast.', exampleNative: { fa: 'امروز هوا بسیار دلپذیر است.', en: 'Today the weather is lovely.', zh: '今天天气非常宜人。' } },
        { target: 'فردا', translit: 'Fardā', meaning: { fa: 'فردا', en: 'Tomorrow', zh: '明天' }, exampleTarget: 'فردا همدیگر را می‌بینیم.', exampleTranslit: 'Fardā hamdigar rā mibinim.', exampleNative: { fa: 'فردا همدیگر را می‌بینیم.', en: 'We see each other tomorrow.', zh: '我们明天见面。' } },
        { target: 'دیروز', translit: 'Diruz', meaning: { fa: 'دیروز', en: 'Yesterday', zh: '昨天' }, exampleTarget: 'دیروز به کتابخانه رفتم.', exampleTranslit: 'Diruz be ketābkhāneh raftam.', exampleNative: { fa: 'دیروز به کتابخانه رفتم.', en: 'Yesterday I went to the library.', zh: '我昨天去了图书馆。' } },
        { target: 'ساعت', translit: 'Sā’at', meaning: { fa: 'ساعت', en: 'Hour / clock', zh: '钟表 / 点' }, exampleTarget: 'ساعت هفت صبح بیدار می‌شوم.', exampleTranslit: 'Sā’at-e haft-e sobh bidār mishavam.', exampleNative: { fa: 'ساعت هفت صبح بیدار می‌شوم.', en: 'I wake up at 7 AM.', zh: '我早上七点起床。' } },
        { target: 'صبح', translit: 'Sobh', meaning: { fa: 'صبح', en: 'Morning', zh: '早上' }, exampleTarget: 'صبح بخیر دوست عزیز!', exampleTranslit: 'Sobh bekheyr dust-e aziz!', exampleNative: { fa: 'صبح بخیر دوست عزیز!', en: 'Good morning, dear friend!', zh: '早上好，亲爱的朋友！' } },
        { target: 'شب', translit: 'Shab', meaning: { fa: 'شب', en: 'Night', zh: '夜晚' }, exampleTarget: 'شب خوش، خوب بخوابید.', exampleTranslit: 'Shab khosh, khub bekhābid.', exampleNative: { fa: 'شب خوش، خوب بخوابید.', en: 'Good night, sleep well.', zh: '晚安，睡个好觉。' } },
      ],
    },
    {
      id: 'fa-u5', cefrLevel: 'A2', emoji: '🛍️', colorTheme: 'rose',
      title: { fa: 'بازار، خرید و قیمت', en: 'Bazaar & Shopping', zh: '巴扎与购物' },
      description: { fa: 'پرسیدن قیمت، تخفیف و خرید سوغاتی', en: 'Shop at bazaars and ask prices politely', zh: '在巴扎询价与购买伴手礼' },
      grammarRule: { fa: 'برای پرسیدن قیمت بگویید «قیمت این چند است؟» یا صمیمی «چند؟».', en: 'Ask prices politely with "Gheymat-e in chand ast?"', zh: '礼貌询价说“Gheymat-e in chand ast?”。' },
      pronunciationTip: { fa: 'حرف «ق» در «قیمت» نرم و شفاف در گلو تلفظ می‌شود.', en: 'Keep the "gh" sound smooth and voiced.', zh: '注意 gh 的浊小舌擦音。' },
      culturalNote: { fa: 'بازارهای سنتی ایران مثل بازار تبریز، اصفهان و شیراز قلب هنر و تجارت هستند.', en: 'Historic bazaars blend spices, handicrafts, and friendly conversation.', zh: '传统巴扎融合香料、手工艺与热情交流。' },
      vocab: [
        { target: 'بازار', translit: 'Bāzār', meaning: { fa: 'بازار', en: 'Bazaar / market', zh: '市场' }, exampleTarget: 'بازار شیراز خیلی دیدنی است.', exampleTranslit: 'Bāzār-e Shirāz kheyli didani ast.', exampleNative: { fa: 'بازار شیراز خیلی دیدنی است.', en: 'Shiraz Bazaar is very scenic.', zh: '设拉子巴扎很值得逛。' } },
        { target: 'قیمت', translit: 'Gheymat', meaning: { fa: 'قیمت', en: 'Price', zh: '价格' }, exampleTarget: 'قیمت این فرش چند است؟', exampleTranslit: 'Gheymat-e in farsh chand ast?', exampleNative: { fa: 'قیمت این فرش چند است؟', en: 'How much is this carpet?', zh: '这块地毯多少钱？' } },
        { target: 'ارزان', translit: 'Arzān', meaning: { fa: 'ارزان', en: 'Cheap', zh: '便宜' }, exampleTarget: 'این کتاب خیلی ارزان است.', exampleTranslit: 'In ketāb kheyli arzān ast.', exampleNative: { fa: 'این کتاب خیلی ارزان است.', en: 'This book is very affordable.', zh: '这本书很便宜。' } },
        { target: 'گران', translit: 'Gerān', meaning: { fa: 'گران', en: 'Expensive', zh: '昂贵' }, exampleTarget: 'این کیف کمی گران است.', exampleTranslit: 'In kif kami gerān ast.', exampleNative: { fa: 'این کیف کمی گران است.', en: 'This bag is a bit expensive.', zh: '这个包有点贵。' } },
        { target: 'خرید', translit: 'Kharid', meaning: { fa: 'خرید', en: 'Shopping', zh: '购物' }, exampleTarget: 'برای خرید به شهر رفتیم.', exampleTranslit: 'Barāye kharid be shahr raftim.', exampleNative: { fa: 'برای خرید به شهر رفتیم.', en: 'We went downtown to shop.', zh: '我们去城里购物了。' } },
        { target: 'هدیه', translit: 'Hedyeh', meaning: { fa: 'هدیه / سوغاتی', en: 'Gift', zh: '礼物' }, exampleTarget: 'این هدیه برای تو است.', exampleTranslit: 'In hedyeh barāye to ast.', exampleNative: { fa: 'این هدیه برای تو است.', en: 'This gift is for you.', zh: '这件礼物是送给你的。' } },
      ],
    },
    {
      id: 'fa-u6', cefrLevel: 'A2', emoji: '🚆', colorTheme: 'emerald',
      title: { fa: 'سفر، شهر و مسیرها', en: 'Travel & Cities', zh: '旅行与城市交通' },
      description: { fa: 'سفر به شهرها، فرودگاه و آدرس پرسیدن', en: 'Navigate cities, taxis, and directions', zh: '乘坐出租与问路' },
      grammarRule: { fa: 'برای جهت‌ها از «به سمت راست/چپ» و «مستقیم» استفاده کنید.', en: 'Use "be samt-e rāst/chap" (right/left) and "mostaghim" (straight).', zh: '指路用 rāst（右）、chap（左）、mostaghim（直走）。' },
      pronunciationTip: { fa: 'در «فرودگاه» هجای آخر «گاه» کشیده و صاف خوانده می‌شود.', en: 'Notice the "-gāh" suffix meaning "place" (forudgāh = airport).', zh: '后缀 -gāh 常表“场所”（如 forudgāh 机场）。' },
      culturalNote: { fa: 'در سفر به ایران، شهرهایی مثل اصفهان، یزد و شیراز پر از معماری تاریخی‌اند.', en: 'Historic cities like Isfahan, Yazd, and Shiraz shine with Persian art.', zh: '伊斯法罕、亚兹德与设拉子以古建闻名。' },
      vocab: [
        { target: 'سفر', translit: 'Safar', meaning: { fa: 'سفر', en: 'Journey / trip', zh: '旅行' }, exampleTarget: 'سفر خوبی داشته باشید!', exampleTranslit: 'Safar-e khubi dāshteh bāshid!', exampleNative: { fa: 'سفر خوبی داشته باشید!', en: 'Have a great trip!', zh: '祝您旅途愉快！' } },
        { target: 'فرودگاه', translit: 'Forudgāh', meaning: { fa: 'فرودگاه', en: 'Airport', zh: '机场' }, exampleTarget: 'تاکسی به فرودگاه می‌رود.', exampleTranslit: 'Tāksi be forudgāh miravad.', exampleNative: { fa: 'تاکسی به فرودگاه می‌رود.', en: 'The taxi goes to the airport.', zh: '出租车去往机场。' } },
        { target: 'ایستگاه', translit: 'Istgāh', meaning: { fa: 'ایستگاه', en: 'Station', zh: '车站' }, exampleTarget: 'ایستگاه مترو اینجاست.', exampleTranslit: 'Istgāh-e metro injāst.', exampleNative: { fa: 'ایستگاه مترو اینجاست.', en: 'The metro station is here.', zh: '地铁站就在这里。' } },
        { target: 'شهر', translit: 'Shahr', meaning: { fa: 'شهر', en: 'City', zh: '城市' }, exampleTarget: 'این شهر خیلی زیباست.', exampleTranslit: 'In shahr kheyli zibāst.', exampleNative: { fa: 'این شهر خیلی زیباست.', en: 'This city is very beautiful.', zh: '这座城市非常美。' } },
        { target: 'تاکسی', translit: 'Tāksi', meaning: { fa: 'تاکسی', en: 'Taxi', zh: '出租车' }, exampleTarget: 'لطفاً یک تاکسی صدا بزنید.', exampleTranslit: 'Lotfan yek tāksi sedā bezanid.', exampleNative: { fa: 'لطفاً یک تاکسی صدا بزنید.', en: 'Please call a taxi.', zh: '请帮忙叫一辆出租车。' } },
        { target: 'نقشه', translit: 'Naghsheh', meaning: { fa: 'نقشه', en: 'Map', zh: '地图' }, exampleTarget: 'نقشه را روی گوشی ببین.', exampleTranslit: 'Naghsheh rā ruye gushi bebin.', exampleNative: { fa: 'نقشه را روی گوشی ببین.', en: 'Check the map on the phone.', zh: '在手机上看地图。' } },
      ],
    },
    {
      id: 'fa-u7', cefrLevel: 'B1', emoji: '📚', colorTheme: 'sky',
      title: { fa: 'کار، تحصیل و کتاب', en: 'Work, Study & Books', zh: '工作、学习与书籍' },
      description: { fa: 'واژگان دانشگاه، کار و یادگیری مهارت', en: 'Talk about university, study, and careers', zh: '谈论大学、学习与职业' },
      grammarRule: { fa: 'پیشوند «می-» زمان حال استمراری و عادی می‌سازد: می‌خوانم، می‌نویسم.', en: 'Add prefix "mi-" to form Present tense: mikhānam (I read).', zh: '动词前加前缀 mi- 构成现在时。' },
      pronunciationTip: { fa: 'در «کتابخانه» تکیه روی بخش دوم «خانه» می‌آید.', en: 'Compound nouns combine smoothly: ketāb (book) + khāneh (house) = library.', zh: '复合词直观易记：ketāb+khāneh=图书馆。' },
      culturalNote: { fa: 'شعر و ادبیات فارسی (حافظ، سعدی، مولانا) بخشی زنده از گفتار روزمره است.', en: 'Poetry by Hafez, Saadi, and Rumi is quoted warmly in everyday Persian.', zh: '波斯古典诗歌融入日常交流之中。' },
      vocab: [
        { target: 'کتاب', translit: 'Ketāb', meaning: { fa: 'کتاب', en: 'Book', zh: '书' }, exampleTarget: 'این کتاب خیلی آموزنده است.', exampleTranslit: 'In ketāb kheyli āmuzandeh ast.', exampleNative: { fa: 'این کتاب خیلی آموزنده است.', en: 'This book is very informative.', zh: '这本书很有启发。' } },
        { target: 'دانشگاه', translit: 'Dāneshgāh', meaning: { fa: 'دانشگاه', en: 'University', zh: '大学' }, exampleTarget: 'در دانشگاه زبان می‌خوانم.', exampleTranslit: 'Dar dāneshgāh zabān mikhānam.', exampleNative: { fa: 'در دانشگاه زبان می‌خوانم.', en: 'I study languages at university.', zh: '我在大学学语言。' } },
        { target: 'کار', translit: 'Kār', meaning: { fa: 'کار', en: 'Work', zh: '工作' }, exampleTarget: 'کار تیمی خیلی مهم است.', exampleTranslit: 'Kār-e timi kheyli mohem ast.', exampleNative: { fa: 'کار تیمی خیلی مهم است.', en: 'Teamwork is very important.', zh: '团队合作很重要。' } },
        { target: 'زبان', translit: 'Zabān', meaning: { fa: 'زبان', en: 'Language', zh: '语言' }, exampleTarget: 'یادگیری زبان لذت‌بخش است.', exampleTranslit: 'Yādgiri-ye zabān lezzatbakhsh ast.', exampleNative: { fa: 'یادگیری زبان لذت‌بخش است.', en: 'Learning a language is joyful.', zh: '学习语言令人愉悦。' } },
        { target: 'معلم', translit: 'Mo’allem', meaning: { fa: 'معلم', en: 'Teacher', zh: '老师' }, exampleTarget: 'معلم ما صبور و دقیق است.', exampleTranslit: 'Mo’allem-e mā sabur va daghigh ast.', exampleNative: { fa: 'معلم ما صبور و دقیق است.', en: 'Our teacher is patient and clear.', zh: '我们的老师很有耐心。' } },
        { target: 'کلاس', translit: 'Kelās', meaning: { fa: 'کلاس', en: 'Class', zh: '课堂' }, exampleTarget: 'کلاس ساعت نه شروع می‌شود.', exampleTranslit: 'Kelās sā’at-e noh shoru’ mishavad.', exampleNative: { fa: 'کلاس ساعت نه شروع می‌شود.', en: 'Class starts at nine.', zh: '九点开始上课。' } },
      ],
    },
    {
      id: 'fa-u8', cefrLevel: 'B1', emoji: '🌤️', colorTheme: 'amber',
      title: { fa: 'هوا، احساسات و سلامت', en: 'Weather & Feelings', zh: '天气、情绪与健康' },
      description: { fa: 'بیان حال روحی، هوای فصل‌ها و آرامش', en: 'Share moods, seasons, and wellbeing', zh: '表达情绪、季节与健康' },
      grammarRule: { fa: 'برای گذشته ساده از ستاک گذشته + شناسه استفاده کنید: رفتم، دیدم.', en: 'Simple past adds endings directly to the past stem: raft-am (I went).', zh: '一般过去时在过去词干后加人称词尾。' },
      pronunciationTip: { fa: 'حرف «ر» در فارسی یک‌بار به کام بالایی می‌خورد (خورشید، بهار).', en: 'Give Persian "r" a single light tap, never heavy.', zh: '波斯语 r 为轻弹音。' },
      culturalNote: { fa: 'نوروز، جشن آغاز بهار، بزرگ‌ترین و شادترین عید فرهنگی فارسی‌زبانان است.', en: 'Nowruz celebrates the spring equinox with renewal and joy.', zh: '诺鲁孜节是波斯文化最盛大的迎春节日。' },
      vocab: [
        { target: 'خورشید', translit: 'Khorshid', meaning: { fa: 'خورشید', en: 'Sun', zh: '太阳' }, exampleTarget: 'خورشید در آسمان می‌درخشد.', exampleTranslit: 'Khorshid dar āsemān miderakhshad.', exampleNative: { fa: 'خورشید در آسمان می‌درخشد.', en: 'The sun shines in the sky.', zh: '太阳在天空闪耀。' } },
        { target: 'باران', translit: 'Bārān', meaning: { fa: 'باران', en: 'Rain', zh: '雨' }, exampleTarget: 'بوی باران عالی است.', exampleTranslit: 'Bu-ye bārān āli ast.', exampleNative: { fa: 'بوی باران عالی است.', en: 'The smell of rain is wonderful.', zh: '雨的气息真好闻。' } },
        { target: 'خوشحال', translit: 'Khoshhāl', meaning: { fa: 'خوشحال', en: 'Happy', zh: '开心' }, exampleTarget: 'از دیدنت خیلی خوشحالم.', exampleTranslit: 'Az didan-at kheyli khoshhālam.', exampleNative: { fa: 'از دیدنت خیلی خوشحالم.', en: 'I am so happy to see you.', zh: '见到你我很开心。' } },
        { target: 'بهار', translit: 'Bahār', meaning: { fa: 'بهار', en: 'Spring', zh: '春天' }, exampleTarget: 'بهار فصل شکوفه‌هاست.', exampleTranslit: 'Bahār fasl-e shekufeh-hāst.', exampleNative: { fa: 'بهار فصل شکوفه‌هاست.', en: 'Spring is the season of blossoms.', zh: '春天是繁花盛开的季节。' } },
        { target: 'سلامتی', translit: 'Salāmati', meaning: { fa: 'سلامتی', en: 'Health', zh: '健康' }, exampleTarget: 'سلامتی مهم‌ترین نعمت است.', exampleTranslit: 'Salāmati mohemtarin ne’mat ast.', exampleNative: { fa: 'سلامتی مهم‌ترین نعمت است.', en: 'Health is the greatest blessing.', zh: '健康是最宝贵的财富。' } },
        { target: 'آرامش', translit: 'Ārāmesh', meaning: { fa: 'آرامش', en: 'Peace / calm', zh: '平静' }, exampleTarget: 'موسیقی آرامش می‌دهد.', exampleTranslit: 'Musighi ārāmesh midahad.', exampleNative: { fa: 'موسیقی آرامش می‌دهد.', en: 'Music brings peace.', zh: '音乐带来平静。' } },
      ],
    },
    {
      id: 'fa-u9', cefrLevel: 'B2', emoji: '🎭', colorTheme: 'violet',
      title: { fa: 'فرهنگ، هنر و اندیشه', en: 'Culture, Art & Ideas', zh: '文化、艺术与思想' },
      description: { fa: 'گفتگو درباره شعر، تاریخ، موسیقی و نظر شخصی', en: 'Discuss poetry, history, music, and ideas', zh: '探讨诗歌、历史与观点' },
      grammarRule: { fa: 'برای بیان نظر بگویید «به نظر من...» و با «اما / ولی» تضاد بسازید.', en: 'Start opinions with "Be nazar-e man..." and contrast with "ammā".', zh: '用“Be nazar-e man...”表达看法。' },
      pronunciationTip: { fa: 'در «فرهنگ» دو بخش هم‌وزن و شفاف خوانده می‌شوند.', en: 'Keep rhythm balanced across both halves of two-syllable words.', zh: '双音节词节奏均匀清晰。' },
      culturalNote: { fa: 'فرهنگ فارسی پیوند عمیقی با مهمان‌نوازی، هنر معماری و شعر دارد.', en: 'Persian culture celebrates generosity, architecture, and poetic wit.', zh: '波斯文化以热情、建筑与诗意著称。' },
      vocab: [
        { target: 'فرهنگ', translit: 'Farhang', meaning: { fa: 'فرهنگ', en: 'Culture', zh: '文化' }, exampleTarget: 'فرهنگ ایران بسیار کهن است.', exampleTranslit: 'Farhang-e Irān besyār kohan ast.', exampleNative: { fa: 'فرهنگ ایران بسیار کهن است.', en: 'Persian culture is very ancient.', zh: '波斯文化源远流长。' } },
        { target: 'شعر', translit: 'She’r', meaning: { fa: 'شعر', en: 'Poetry', zh: '诗歌' }, exampleTarget: 'شعر حافظ آرامش‌بخش است.', exampleTranslit: 'She’r-e Hāfez ārāmeshbakhsh ast.', exampleNative: { fa: 'شعر حافظ آرامش‌بخش است.', en: 'Hafez’s poetry is soothing.', zh: '哈菲兹的诗令人心安。' } },
        { target: 'تاریخ', translit: 'Tārikh', meaning: { fa: 'تاریخ', en: 'History', zh: '历史' }, exampleTarget: 'به تاریخ جهان علاقه‌مندم.', exampleTranslit: 'Be tārikh-e jahān alāghemandam.', exampleNative: { fa: 'به تاریخ جهان علاقه‌مندم.', en: 'I am interested in world history.', zh: '我对世界历史感兴趣。' } },
        { target: 'هنر', translit: 'Honar', meaning: { fa: 'هنر', en: 'Art', zh: '艺术' }, exampleTarget: 'هنر زبان مشترک انسان‌هاست.', exampleTranslit: 'Honar zabān-e moshtarak-e ensān-hāst.', exampleNative: { fa: 'هنر زبان مشترک انسان‌هاست.', en: 'Art is a shared human language.', zh: '艺术是人类共同的语言。' } },
        { target: 'تجربه', translit: 'Tajrobeh', meaning: { fa: 'تجربه', en: 'Experience', zh: '经验' }, exampleTarget: 'این سفر تجربه عالی بود.', exampleTranslit: 'In safar tajrobeh-ye āli bud.', exampleNative: { fa: 'این سفر تجربه عالی بود.', en: 'This trip was a great experience.', zh: '这次旅行体验很棒。' } },
        { target: 'دیدگاه', translit: 'Didgāh', meaning: { fa: 'دیدگاه', en: 'Perspective', zh: '视角' }, exampleTarget: 'دیدگاه جالبی داری!', exampleTranslit: 'Didgāh-e jālebi dāri!', exampleNative: { fa: 'دیدگاه جالبی داری!', en: 'You have an interesting perspective!', zh: '你的观点很有趣！' } },
      ],
    },
    {
      id: 'fa-u10', cefrLevel: 'C1', emoji: '🏆', colorTheme: 'rose',
      title: { fa: 'تسلط، انگیزه و ضرب‌المثل', en: 'Mastery & Proverbs', zh: '进阶表达与谚语' },
      description: { fa: 'واژگان الهام‌بخش و اصطلاحات ناب فارسی', en: 'Master timeless Persian expressions and fluency', zh: '掌握经典波斯语谚语与高级词汇' },
      grammarRule: { fa: 'در فارسی گفتاری و نوشتاری با «می‌توانم» و «باید» برنامه‌ها را دقیق بیان کنید.', en: 'Pair "mitavānam" (I can) and "bāyad" (must) with the subjunctive verb.', zh: '“mitavānam/bāyad”后接虚拟式动词。' },
      pronunciationTip: { fa: 'در «موفقیت» حرف «ف» و «ی» کمی تاکید طبیعی می‌گیرند.', en: 'Give gentle stress to doubled letters (tashdid) like in "movaffaghiyat".', zh: '注意叠音辅音略微加重。' },
      culturalNote: { fa: 'عبارت «موفق باشی!» و «خسته نباشید!» هر روز برای تشویق و احترام به کار می‌روند.', en: '"Khasteh nabāshid!" (may you not be tired!) is a uniquely warm Persian thank-you.', zh: '“Khasteh nabāshid!”意为“您辛苦了！”。' },
      vocab: [
        { target: 'موفقیت', translit: 'Movaffaghiyat', meaning: { fa: 'موفقیت', en: 'Success', zh: '成功' }, exampleTarget: 'پشتکار کلید موفقیت است.', exampleTranslit: 'Poshtekār kelid-e movaffaghiyat ast.', exampleNative: { fa: 'پشتکار کلید موفقیت است.', en: 'Persistence is the key to success.', zh: '坚持是成功的关键。' } },
        { target: 'صبر', translit: 'Sabr', meaning: { fa: 'صبر', en: 'Patience', zh: '耐心' }, exampleTarget: 'با صبر همه‌چیز ممکن است.', exampleTranslit: 'Bā sabr hameh-chiz momken ast.', exampleNative: { fa: 'با صبر همه‌چیز ممکن است.', en: 'With patience anything is possible.', zh: '有耐心一切皆有可能。' } },
        { target: 'آینده', translit: 'Āyandeh', meaning: { fa: 'آینده', en: 'Future', zh: '未来' }, exampleTarget: 'آینده روشن است!', exampleTranslit: 'Āyandeh rowshan ast!', exampleNative: { fa: 'آینده روشن است!', en: 'The future is bright!', zh: '未来一片光明！' } },
        { target: 'امید', translit: 'Omid', meaning: { fa: 'امید', en: 'Hope', zh: '希望' }, exampleTarget: 'همیشه امید را حفظ کن.', exampleTranslit: 'Hamisheh omid rā hefz kon.', exampleNative: { fa: 'همیشه امید را حفظ کن.', en: 'Always keep hope alive.', zh: '永远保持希望。' } },
        { target: 'پشتکار', translit: 'Poshtekār', meaning: { fa: 'پشتکار', en: 'Perseverance', zh: '毅力' }, exampleTarget: 'پشتکار تو تحسین‌برانگیز است.', exampleTranslit: 'Poshtekār-e to tahsin-bar-angiz ast.', exampleNative: { fa: 'پشتکار تو تحسین‌برانگیز است.', en: 'Your perseverance is admirable.', zh: '你的毅力令人钦佩。' } },
        { target: 'خسته نباشید', translit: 'Khasteh nabāshid', meaning: { fa: 'خسته نباشید', en: 'Thank you for your effort', zh: '辛苦了' }, exampleTarget: 'خسته نباشید، عالی بود!', exampleTranslit: 'Khasteh nabāshid, āli bud!', exampleNative: { fa: 'خسته نباشید، عالی بود!', en: 'Great effort, well done!', zh: '辛苦了，做得太棒了！' } },
      ],
    },
  ],
};

const STAGE_TITLES: { en: string; fa: string; zh: string; icon: string }[] = [
  { en: 'Core Intro', fa: 'معرفی پایه', zh: '核心导入', icon: '✨' },
  { en: 'Recognition & Contrast', fa: 'تشخیص و مقایسه', zh: '辨认与对比', icon: '🎯' },
  { en: 'Sentence Builder', fa: 'جمله‌سازی', zh: '句子构建', icon: '🧩' },
  { en: 'Language Focus', fa: 'تمرکز زبانی', zh: '语言专项', icon: '🔬' },
  { en: 'Pair & Audio Sprint', fa: 'جفت‌سازی و شنیداری', zh: '配对与听力', icon: '🎧' },
  { en: 'Real-Life Context', fa: 'موقعیت واقعی', zh: '真实语境', icon: '💬' },
  { en: 'Listening Deep-Dive', fa: 'درک شنیداری عمیق', zh: '听力强化', icon: '👂' },
  { en: 'Word-Bank Workshop', fa: 'کارگاه ساخت جمله', zh: '句型工坊', icon: '🛠️' },
  { en: 'Rapid Recall Drill', fa: 'مرور سریع حافظه', zh: '速记挑战', icon: '⚡' },
  { en: 'Speaking Lab', fa: 'تمرین گفتار', zh: '口语练习', icon: '🎤' },
  { en: 'Mixed Challenge', fa: 'چالش ترکیبی', zh: '综合挑战', icon: '🔥' },
  { en: 'Unit Mastery Check', fa: 'آزمون تسلط بخش', zh: '单元掌握测试', icon: '🏆' },
];

function makeMcExplanation(nativeLang: UILanguageId, target: string, meaning: string, rule: string): string {
  if (nativeLang === 'fa') return `«${target}» یعنی «${meaning}». ${rule}`;
  if (nativeLang === 'zh') return `“${target}” 的意思是 “${meaning}”。${rule}`;
  return `"${target}" means "${meaning}". ${rule}`;
}

function buildStageExercises(
  unitSeed: DeepUnitSeed,
  stageIdx: number,
  targetLang: ActiveLanguageId,
  nativeLang: UILanguageId
): CourseExercise[] {
  const vocab = unitSeed.vocab;
  const ex: CourseExercise[] = [];
  const prefix = `${unitSeed.id}-s${stageIdx + 1}`;
  const pick = (i: number) => vocab[(i + stageIdx) % vocab.length];
  const mcOpts = (correctIdx: number) => {
    const correct = vocab[correctIdx];
    const distractors = vocab.filter((_, i) => i !== correctIdx).slice(0, 3);
    const all = [correct, ...distractors];
    // deterministic rotation so answer position varies cleanly across exercises
    const shift = (correctIdx + stageIdx) % all.length;
    const rotated = all.map((_, i) => all[(i + shift) % all.length]);
    return {
      options: rotated.map((v) => v.meaning[nativeLang]),
      correctIndex: rotated.findIndex((v) => v.target === correct.target),
    };
  };

  const ruleHint = unitSeed.grammarRule[nativeLang];
  const promptMean = nativeLang === 'fa' ? 'معنی این واژه چیست؟' : nativeLang === 'zh' ? '这个词的意思是？' : 'What does this mean?';
  const promptListen = nativeLang === 'fa' ? 'بشنوید و گزینه درست را انتخاب کنید' : nativeLang === 'zh' ? '听音选择正确答案' : 'Listen and choose the meaning';
  const promptMatch = nativeLang === 'fa' ? 'جفت‌های درست را به هم وصل کنید' : nativeLang === 'zh' ? '配对正确的词义' : 'Match the pairs';
  const promptBuild = nativeLang === 'fa' ? 'جمله درست را بسازید' : nativeLang === 'zh' ? '拼出正确的句子' : 'Build the sentence';
  const promptSpeak = nativeLang === 'fa' ? 'این عبارت را با صدای بلند بخوانید' : nativeLang === 'zh' ? '大声朗读这句话' : 'Read this phrase aloud';

  // Helper generators
  const addFlash = (k: number, v: DeepVocabSeed) => {
    ex.push({
      id: `${prefix}-fc-${k}`,
      type: 'flashcard',
      prompt: nativeLang === 'fa' ? 'کلمه و مثال را با صدا یاد بگیرید' : nativeLang === 'zh' ? '听音记忆单词与例句' : 'Learn word & example with audio',
      targetText: v.target,
      transliteration: v.translit,
      audioText: v.target,
      exampleTarget: v.exampleTarget,
      exampleTranslit: v.exampleTranslit,
      exampleNative: v.exampleNative[nativeLang],
      article: v.article,
      explanation: makeMcExplanation(nativeLang, v.target, v.meaning[nativeLang], ruleHint),
    });
  };

  const addMC = (k: number, idx: number) => {
    const v = vocab[idx % vocab.length];
    const { options, correctIndex } = mcOpts(idx % vocab.length);
    ex.push({
      id: `${prefix}-mc-${k}`,
      type: 'multiple-choice',
      prompt: promptMean,
      targetText: v.target,
      transliteration: v.translit,
      audioText: v.target,
      options,
      correctIndex,
      explanation: makeMcExplanation(nativeLang, v.target, v.meaning[nativeLang], ruleHint),
    });
  };

  const addListen = (k: number, idx: number) => {
    const v = vocab[idx % vocab.length];
    const { options, correctIndex } = mcOpts(idx % vocab.length);
    ex.push({
      id: `${prefix}-li-${k}`,
      type: 'listening',
      prompt: promptListen,
      audioText: v.target,
      options,
      correctIndex,
      explanation: makeMcExplanation(nativeLang, v.target, v.meaning[nativeLang], unitSeed.pronunciationTip[nativeLang]),
    });
  };

  const addPair = (k: number, offset: number) => {
    const slice = [0, 1, 2, 3].map((j) => vocab[(j + offset) % vocab.length]);
    ex.push({
      id: `${prefix}-pm-${k}`,
      type: 'pair-match',
      prompt: promptMatch,
      pairs: slice.map((v, j) => ({
        id: `${prefix}-p-${k}-${j}`,
        target: v.target,
        translit: v.translit,
        native: v.meaning[nativeLang],
        audioText: v.target,
      })),
      explanation: `${unitSeed.title[nativeLang]} — ${ruleHint}`,
    });
  };

  const addWordBank = (k: number, v: DeepVocabSeed) => {
    const tokens =
      targetLang === 'zh'
        ? Array.from(v.exampleTarget.replace(/[！？。，、.!?,]/g, '')).filter((c) => c.trim())
        : v.exampleTarget.replace(/[!?.,]/g, '').split(/\s+/).filter(Boolean);
    const shortTokens = tokens.slice(0, 6);
    const extra = vocab[(k + 1) % vocab.length].target.split(/\s+/)[0] || '';
    const bank = [...shortTokens, ...(extra && !shortTokens.includes(extra) ? [extra] : [])];
    ex.push({
      id: `${prefix}-wb-${k}`,
      type: 'word-bank',
      prompt: `${promptBuild}: "${v.exampleNative[nativeLang]}"`,
      targetText: v.exampleTarget,
      transliteration: v.exampleTranslit,
      audioText: v.exampleTarget,
      wordBank: bank,
      answerTokens: shortTokens,
      hint: v.exampleNative[nativeLang],
      explanation: makeMcExplanation(nativeLang, v.exampleTarget, v.exampleNative[nativeLang], ruleHint),
    });
  };

  const addSpeak = (k: number, v: DeepVocabSeed) => {
    ex.push({
      id: `${prefix}-sp-${k}`,
      type: 'speaking',
      prompt: promptSpeak,
      targetText: v.target,
      transliteration: v.translit,
      audioText: v.target,
      expectedSpeech: v.target,
      explanation: makeMcExplanation(nativeLang, v.target, v.meaning[nativeLang], unitSeed.pronunciationTip[nativeLang]),
    });
  };

  const addLangFocus = (k: number, v: DeepVocabSeed) => {
    if (targetLang === 'zh' && v.tone && v.syllable) {
      ex.push({
        id: `${prefix}-tn-${k}`,
        type: 'tone-trainer',
        prompt: nativeLang === 'fa' ? 'آهنگ درست این هجا را انتخاب کنید' : nativeLang === 'zh' ? '选择该音节的正确声调' : 'Choose the right tone',
        targetText: v.target,
        syllable: v.syllable,
        audioText: v.target,
        correctTone: v.tone,
        explanation: makeMcExplanation(nativeLang, v.target, v.meaning[nativeLang], unitSeed.pronunciationTip[nativeLang]),
      });
    } else if ((targetLang === 'de' || targetLang === 'fr') && v.article) {
      const bare = v.target.replace(/^(der|die|das|le|la|les|l’|un|une)\s*/i, '');
      ex.push({
        id: `${prefix}-ar-${k}`,
        type: 'article-trainer',
        prompt: nativeLang === 'fa' ? `حرف تعریف درست برای «${bare}» کدام است؟` : nativeLang === 'zh' ? `选择 “${bare}” 的正确冠词` : `Pick the correct article for "${bare}"`,
        targetText: bare,
        audioText: v.target,
        articleOptions: targetLang === 'de' ? ['der', 'die', 'das'] : ['le', 'la', 'les'],
        correctArticle: v.article,
        explanation: makeMcExplanation(nativeLang, v.target, v.meaning[nativeLang], ruleHint),
      });
    } else {
      addMC(k, (stageIdx + k) % vocab.length);
    }
  };

  // Deliberate 8-stage progressive arc (8-10 varied exercises per stage)
  switch (stageIdx) {
    case 0: // Core Intro
      addFlash(1, pick(0)); addFlash(2, pick(1)); addMC(3, 0); addListen(4, 1);
      addPair(5, 0); addFlash(6, pick(2)); addMC(7, 2); addSpeak(8, pick(0));
      break;
    case 1: // Recognition & Contrast
      addMC(1, 0); addMC(2, 1); addListen(3, 2); addMC(4, 3);
      addPair(5, 1); addListen(6, 4); addFlash(7, pick(3)); addMC(8, 5);
      break;
    case 2: // Sentence Builder
      addWordBank(1, pick(0)); addMC(2, 1); addWordBank(3, pick(2)); addListen(4, 3);
      addFlash(5, pick(4)); addMC(6, 4); addListen(7, 0); addSpeak(8, pick(1));
      break;
    case 3: // Language Focus Drill
      addLangFocus(1, pick(0)); addLangFocus(2, pick(1)); addMC(3, 2); addListen(4, 3);
      addPair(5, 2); addLangFocus(6, pick(2)); addWordBank(7, pick(3)); addMC(8, 5);
      break;
    case 4: // Pair & Audio Sprint
      addPair(1, 0); addListen(2, 1); addListen(3, 2); addMC(4, 3);
      addPair(5, 2); addListen(6, 4); addMC(7, 5); addSpeak(8, pick(2));
      break;
    case 5: // Real-Life Context
      addFlash(1, pick(4)); addWordBank(2, pick(1)); addMC(3, 2); addListen(4, 3);
      addWordBank(5, pick(4)); addMC(6, 0); addListen(7, 5); addSpeak(8, pick(3));
      break;
    case 6: // Listening Deep-Dive
      addListen(1, 0); addListen(2, 2); addMC(3, 1); addPair(4, 1);
      addListen(5, 3); addListen(6, 4); addWordBank(7, pick(2)); addMC(8, 5);
      break;
    case 7: // Word-Bank Workshop
      addWordBank(1, pick(0)); addWordBank(2, pick(1)); addMC(3, 2); addWordBank(4, pick(3));
      addListen(5, 4); addWordBank(6, pick(5)); addPair(7, 3); addSpeak(8, pick(4));
      break;
    case 8: // Rapid Recall Drill
      addMC(1, 5); addMC(2, 4); addPair(3, 0); addMC(4, 3);
      addListen(5, 2); addMC(6, 1); addLangFocus(7, pick(0)); addMC(8, 0);
      break;
    case 9: // Speaking Lab
      addSpeak(1, pick(0)); addListen(2, 1); addSpeak(3, pick(2)); addFlash(4, pick(5));
      addMC(5, 3); addListen(6, 4); addWordBank(7, pick(5)); addMC(8, 1);
      break;
    case 10: // Mixed Challenge
      addPair(1, 2); addWordBank(2, pick(1)); addLangFocus(3, pick(3)); addListen(4, 0);
      addSpeak(5, pick(5)); addMC(6, 2); addWordBank(7, pick(4)); addListen(8, 3);
      break;
    default: // Unit Mastery Checkpoint (10 exercises!)
      addMC(1, 0); addListen(2, 1); addLangFocus(3, pick(2)); addPair(4, 0);
      addWordBank(5, pick(3)); addMC(6, 4); addListen(7, 5); addWordBank(8, pick(0));
      addSpeak(9, pick(4)); addMC(10, 2);
      break;
  }

  return ex;
}

const DEEP_COURSE_CACHE = new Map<string, LanguagePairCourse>();

const COURSE_TITLES: Record<ActiveLanguageId, L> = {
  zh: { fa: 'چینی ماندارین (دوره جامع)', en: 'Mandarin Chinese', zh: '中文（系统进阶）' },
  en: { fa: 'انگلیسی (دوره جامع)', en: 'English', zh: '英语（系统进阶）' },
  fa: { fa: 'فارسی (دوره جامع)', en: 'Persian (Farsi)', zh: '波斯语（系统进阶）' },
  de: { fa: 'آلمانی (دوره جامع)', en: 'German', zh: '德语（系统进阶）' },
  fr: { fa: 'فرانسوی (دوره جامع)', en: 'French', zh: '法语（系统进阶）' },
};

const COURSE_SUBTITLES: Record<UILanguageId, string> = {
  fa: '۲۰ بخش تخصصی (A1–C2) × ۱۲ مرحله آموزشی (۲۴۰ درس) با توضیح صوتی و مرور اشتباهات',
  en: '20 themed units (A1–C2) × 12 progressive stages (240 lessons) with audio walkthrough & mistake review',
  zh: '20 大主题单元（A1–C2）× 12 个递进关卡（240 节课），含语音讲解与错题回顾',
};

export function getDeepCourseForPair(
  nativeLang: UILanguageId,
  targetLang: ActiveLanguageId
): LanguagePairCourse {
  const key = `${nativeLang}->${targetLang}`;
  const cached = DEEP_COURSE_CACHE.get(key);
  if (cached) return cached;

  const EXTRA_BANKS: Record<ActiveLanguageId, DeepUnitSeed[]> = {
    zh: ZH_EXTRA_UNITS,
    en: EN_EXTRA_UNITS,
    fa: FA_EXTRA_UNITS,
    de: DE_EXTRA_UNITS,
    fr: FR_EXTRA_UNITS,
  };
  const seeds = [...DEEP_UNIT_BANKS[targetLang], ...EXTRA_BANKS[targetLang]];

  const buildCommonMistake = (u: DeepUnitSeed): string => {
    if (u.commonMistake?.[nativeLang]) return u.commonMistake[nativeLang];
    const first = u.vocab[0];
    const second = u.vocab[1];
    if (targetLang === 'zh') {
      if (nativeLang === 'fa') return `در «${first.target}» فقط به معنی نگاه نکنید؛ آهنگ صدا (${first.translit ?? ''}) معنی واژه را عوض می‌کند و باید آن را در جمله «${first.exampleTarget}» تمرین کنید.`;
      if (nativeLang === 'zh') return `避免只死记单字而忽略声调和搭配，请在例句“${first.exampleTarget}”中整体巩固“${first.target}”。`;
      return `Avoid ignoring tones on "${first.target}" (${first.translit ?? ''}) — practice it inside "${first.exampleTarget}" rather than translating word by word.`;
    }
    if (targetLang === 'de') {
      const art = first.article ? ` (${first.article})` : '';
      if (nativeLang === 'fa') return `اسم «${first.target}» را بدون حرف تعریف${art} حفظ نکنید و جایگاه دوم فعل (V2) را در جمله «${first.exampleTarget}» رعایت کنید.`;
      if (nativeLang === 'zh') return `切忌脱离冠词记忆“${first.target}”${art}，并注意句中动词第二位和名词首字母大写。`;
      return `Don’t memorize "${first.target}" without its gender article${art} or capitalization — say it aloud inside "${first.exampleTarget}".`;
    }
    if (targetLang === 'fr') {
      const art = first.article ? ` (${first.article})` : '';
      if (nativeLang === 'fa') return `حروف صامت پایانی و جنسیت اسم «${first.target}»${art} را فراموش نکنید؛ همراه با «${second.target}» در جمله بخوانید.`;
      if (nativeLang === 'zh') return `不要把法语词尾不发音辅音读出来，并连同阴阳性冠词记忆“${first.target}”${art}。`;
      return `Avoid pronouncing silent final consonants and never drop the article${art} for "${first.target}" when speaking full phrases.`;
    }
    if (targetLang === 'fa') {
      if (nativeLang === 'fa') return `تفاوت لحن رسمی و محاوره‌ای «${first.target}» را در نظر داشته باشید و آن را در بافت واقعی مثل «${first.exampleTarget}» تمرین کنید.`;
      if (nativeLang === 'zh') return `注意区分“${first.target}”在正式与口语中的用法，结合例句“${first.exampleTarget}”练习更自然。`;
      return `Avoid reading "${first.target}" without the ezāfeh linking vowel where needed — practice the full flow of "${first.exampleTarget}".`;
    }
    // en
    if (nativeLang === 'fa') return `ترجمه تحت‌اللفظی «${first.target}» باعث جمله غیرطبیعی می‌شود؛ آن را با همان ترکیب اصلی در «${first.exampleTarget}» به کار ببرید.`;
    if (nativeLang === 'zh') return `避免对“${first.target}”逐字直译，请直接在例句“${first.exampleTarget}”中掌握自然搭配。`;
    return `Avoid translating "${first.target}" word for word — keep the natural collocation inside "${first.exampleTarget}".`;
  };
  const units: CourseUnit[] = seeds.map((u) => {
    const unitVocab: CourseVocab[] = u.vocab.map((v, vi) => ({
      id: `${u.id}-v${vi + 1}`,
      target: v.target,
      transliteration: v.translit,
      native: v.meaning[nativeLang],
      exampleTarget: v.exampleTarget,
      exampleTranslit: v.exampleTranslit,
      exampleNative: v.exampleNative[nativeLang],
      audioText: v.target,
      article: v.article,
    }));

    const unitGuide: UnitTeachingGuide = {
      title: u.title[nativeLang],
      grammarRule: u.grammarRule[nativeLang],
      pronunciationTip: u.pronunciationTip[nativeLang],
      commonMistake: buildCommonMistake(u),
      culturalNote: u.culturalNote[nativeLang],
      examples: u.vocab.slice(0, 3).map((v) => ({
        target: v.exampleTarget,
        translit: v.exampleTranslit,
        meaning: v.exampleNative[nativeLang],
      })),
    };

    const lessons: CourseLesson[] = STAGE_TITLES.map((stage, stageIdx) => {
      let cachedExercises: CourseExercise[] | null = null;
      const lesson: CourseLesson = {
        id: `${u.id}-stage-${stageIdx + 1}`,
        unitId: u.id,
        title: `${stage[nativeLang]}`,
        subtitle: `${u.title[nativeLang]} · ${stageIdx + 1}/12`,
        xpReward: stageIdx === 11 ? 50 : 25 + stageIdx * 2,
        estimatedMinutes: stageIdx === 11 ? 5 : 3,
        icon: stage.icon,
        vocab: unitVocab,
        get exercises(): CourseExercise[] {
          if (!cachedExercises) {
            const base = buildStageExercises(u, stageIdx, targetLang, nativeLang);
            cachedExercises = expandStageExercises4x(u, stageIdx, targetLang, nativeLang, base);
          }
          return cachedExercises;
        },
      };
      return lesson;
    });

    return {
      id: u.id,
      title: u.title[nativeLang],
      description: u.description[nativeLang],
      colorTheme: u.colorTheme,
      emoji: u.emoji,
      cefrLevel: u.cefrLevel,
      unitGuide,
      lessons,
    };
  });

  const course: LanguagePairCourse = {
    id: `deep-${key}`,
    nativeLang,
    targetLang,
    title: COURSE_TITLES[targetLang][nativeLang],
    subtitle: COURSE_SUBTITLES[nativeLang],
    units,
  };

  DEEP_COURSE_CACHE.set(key, course);
  return course;
}
