export interface ScenarioChoice {
  id: string;
  hanzi: string;
  pinyin: string;
  english: string;
  toneTag: string;
  xpBonus: number;
  feedback: string;
  nextNodeId: string;
}

export interface ScenarioNode {
  id: string;
  speakerName: string;
  hanzi: string;
  pinyin: string;
  english: string;
  culturalNote?: string;
  choices?: ScenarioChoice[];
  isEnd?: boolean;
  endOutcome?: string;
}

export interface BranchingScenario {
  id: string;
  title: string;
  hanziTitle: string;
  hskTag: string;
  aiScenarioId: string;
  description: string;
  startNodeId: string;
  nodes: Record<string, ScenarioNode>;
}

export const BRANCHING_SCENARIOS: BranchingScenario[] = [
  {
    id: 'sc-street-food',
    title: 'Ordering Night Market Street Food',
    hanziTitle: '夜市点小吃',
    hskTag: 'HSK 1–2',
    aiScenarioId: 'cafe',
    description: 'Order skewers and customize spice levels at a bustling Taipei/Chengdu night market.',
    startNodeId: 'n1',
    nodes: {
      n1: {
        id: 'n1',
        speakerName: 'Stall Owner (摊主)',
        hanzi: '帅哥/美女，来看看！新鲜的烤串和臭豆腐，要尝一尝吗？',
        pinyin: 'Shuàigē/Měinǚ, lái kànkan! Xīnxiān de kǎochuàn hé chòudòufu, yào cháng yi cháng ma?',
        english: 'Hey there, come have a look! Fresh skewers and stinky tofu—want to try some?',
        culturalNote: 'Street vendors in China often warmly greet shoppers as 帅哥 (handsome) or 美女 (pretty)!',
        choices: [
          {
            id: 'c1a',
            hanzi: '好呀！我要三串牛肉串，不要太辣。',
            pinyin: 'Hǎo ya! Wǒ yào sān chuàn niúròuchuàn, bú yào tài là.',
            english: 'Sure! Three beef skewers, not too spicy please.',
            toneTag: 'Friendly Local',
            xpBonus: 10,
            feedback: 'Smooth and natural! Adding 不要太辣 helps control street-food heat.',
            nextNodeId: 'n2a',
          },
          {
            id: 'c1b',
            hanzi: '请问，一份小份的多少钱？',
            pinyin: 'Qǐngwèn, yí fèn xiǎofèn de duōshao qián?',
            english: 'Excuse me, how much is a small portion?',
            toneTag: 'Polite Shopper',
            xpBonus: 8,
            feedback: 'Smart to check the price first with 请问!',
            nextNodeId: 'n2b',
          },
        ],
      },
      n2a: {
        id: 'n2a',
        speakerName: 'Stall Owner (摊主)',
        hanzi: '没问题！给你微辣的，一共二十四块。在这儿吃还是打包？',
        pinyin: 'Méi wèntí! Gěi nǐ wēilà de, yígòng èrshísì kuài. Zài zhèr chī háishi dǎbāo?',
        english: 'No problem! Mild spice for you—24 yuan total. Eating here or takeout?',
        choices: [
          {
            id: 'c2a1',
            hanzi: '我边走边吃，能扫码付款吗？',
            pinyin: 'Wǒ biān zǒu biān chī, néng sǎomǎ fùkuǎn ma?',
            english: "I'll eat while walking—can I scan the QR code to pay?",
            toneTag: 'Native Pro',
            xpBonus: 12,
            feedback: '边走边吃 + 扫码付款 sounds completely authentic in China!',
            nextNodeId: 'n3_end_great',
          },
          {
            id: 'c2a2',
            hanzi: '打包吧，再给我一瓶冰水，谢谢！',
            pinyin: 'Dǎbāo ba, zài gěi wǒ yì píng bīngshuǐ, xièxie!',
            english: 'Takeout please, and give me a cold water too, thanks!',
            toneTag: 'Practical',
            xpBonus: 10,
            feedback: 'Clear order! 打包 (dǎbāo) is essential for takeout.',
            nextNodeId: 'n3_end_good',
          },
        ],
      },
      n2b: {
        id: 'n2b',
        speakerName: 'Stall Owner (摊主)',
        hanzi: '小份十块钱，大份十五。今天刚烤出来的，特别香！',
        pinyin: 'Xiǎofèn shí kuài qián, dàfèn shíwǔ. Jīntiān gāng kǎo chūlái de, tèbié xiāng!',
        english: 'Small is 10 yuan, large is 15. Fresh off the grill today—extra fragrant!',
        choices: [
          {
            id: 'c2b1',
            hanzi: '那来一份小的尝尝，微辣就行。',
            pinyin: 'Nà lái yí fèn xiǎo de chángchang, wēilà jiù xíng.',
            english: "Then I'll take a small one to try, mild spice is good.",
            toneTag: 'Natural Casual',
            xpBonus: 12,
            feedback: 'Using 微辣就行 (mild is fine) sounds effortlessly conversational.',
            nextNodeId: 'n3_end_great',
          },
        ],
      },
      n3_end_great: {
        id: 'n3_end_great',
        speakerName: 'Stall Owner (摊主)',
        hanzi: '好嘞！扫这边二维码就行。慢慢吃，欢迎下次再来！',
        pinyin: 'Hǎo lei! Sǎo zhèbiān èrwéimǎ jiù xíng. Mànman chī, huānyíng xiàcì zài lái!',
        english: 'Gotcha! Just scan this QR code here. Enjoy your food and come again!',
        isEnd: true,
        endOutcome: 'Night Market Pro! You ordered, customized spice, and paid seamlessly.',
      },
      n3_end_good: {
        id: 'n3_end_good',
        speakerName: 'Stall Owner (摊主)',
        hanzi: '给你装好了，拿好别烫着！祝你今晚玩得开心！',
        pinyin: 'Gěi nǐ zhuāng hǎo le, náhǎo bié tàngzhe! Zhù nǐ jīnwǎn wán de kāixīn!',
        english: 'Packed up for you—careful, it is hot! Have a great evening!',
        isEnd: true,
        endOutcome: 'Takeout Ordered! Clean, polite Mandarin handling food & drinks.',
      },
    },
  },
  {
    id: 'sc-market-bargain',
    title: 'Haggling at a Souvenir Market',
    hanziTitle: '市场砍价',
    hskTag: 'HSK 2–3',
    aiScenarioId: 'shopping',
    description: 'Negotiate prices politely with humor and walk away with a fair deal on tea sets.',
    startNodeId: 'm1',
    nodes: {
      m1: {
        id: 'm1',
        speakerName: 'Shopkeeper (老板)',
        hanzi: '这套手工茶具很适合送朋友，特价两百八十块！',
        pinyin: 'Zhè tào shǒugōng chájù hěn shìhé sòng péngyou, tèjià liǎngbǎi bāshí kuài!',
        english: 'This handmade tea set makes a great gift—special price 280 yuan!',
        choices: [
          {
            id: 'mc1',
            hanzi: '老板，太贵了吧！能便宜一点儿吗？我买两套。',
            pinyin: 'Lǎobǎn, tài guì le ba! Néng piányi yìdiǎnr ma? Wǒ mǎi liǎng tào.',
            english: "Boss, that's too steep! Can you make it cheaper? I'll buy two sets.",
            toneTag: 'Savvy Negotiator',
            xpBonus: 12,
            feedback: 'Bundling two items gives real leverage while staying friendly!',
            nextNodeId: 'm2a',
          },
          {
            id: 'mc2',
            hanzi: '确实挺好看的，不过我预算有限，两百行不行？',
            pinyin: 'Quèshí tǐng hǎokàn de, búguò wǒ yùsuàn yǒuxiàn, liǎngbǎi xíng bu xíng?',
            english: 'It is indeed pretty, though my budget is tight—would 200 work?',
            toneTag: 'Polite Counter',
            xpBonus: 10,
            feedback: 'Complimenting first before giving a concrete number builds rapport.',
            nextNodeId: 'm2b',
          },
        ],
      },
      m2a: {
        id: 'm2a',
        speakerName: 'Shopkeeper (老板)',
        hanzi: '哎呀，你真会讲价！买两套的话，算你四百四好了，最低了！',
        pinyin: 'Āiyā, nǐ zhēn huì jiǎngjià! Mǎi liǎng tào de huà, suàn nǐ sìbǎi sì hǎo le, zuì dī le!',
        english: 'Oh my, you really know how to bargain! For two sets, 440 total—rock bottom!',
        choices: [
          {
            id: 'mc2a1',
            hanzi: '四百块整数吧，我们马上成交！',
            pinyin: 'Sìbǎi kuài zhěngshù ba, wǒmen mǎshàng chéngjiāo!',
            english: "Let's make it an even 400 and close the deal right now!",
            toneTag: 'Deal Closer',
            xpBonus: 15,
            feedback: 'Asking for a round number (整数) with immediate commitment works like magic!',
            nextNodeId: 'm3_deal',
          },
          {
            id: 'mc2a2',
            hanzi: '好吧，四百四也行，不过能再送几个茶杯垫吗？',
            pinyin: 'Hǎo ba, sìbǎi sì yě xíng, búguò néng zài sòng jǐ gè chábēidiàn ma?',
            english: 'Alright 440 works, though could you throw in a few coasters?',
            toneTag: 'Gift Bonus',
            xpBonus: 12,
            feedback: 'When price floors out, asking for small extras (再送…) is classic market wisdom!',
            nextNodeId: 'm3_deal',
          },
        ],
      },
      m2b: {
        id: 'm2b',
        speakerName: 'Shopkeeper (老板)',
        hanzi: '两百真不行，成本都不够！这样吧，二百三，交个朋友！',
        pinyin: 'Liǎngbǎi zhēn bù xíng, chéngběn dōu bú gòu! Zhèyàng ba, èrbǎi sān, jiāo gè péngyou!',
        english: "200 won't even cover cost! Tell you what—230, let's be friends!",
        choices: [
          {
            id: 'mc2b1',
            hanzi: '谢谢老板这么痛快！二百三成交！',
            pinyin: 'Xièxie lǎobǎn zhème tòngkuài! Èrbǎi sān chéngjiāo!',
            english: 'Thanks boss for being so decisive! 230 it is!',
            toneTag: 'Warm Deal',
            xpBonus: 12,
            feedback: 'Praising 痛快 (generous/decisive) leaves everyone smiling!',
            nextNodeId: 'm3_deal',
          },
        ],
      },
      m3_deal: {
        id: 'm3_deal',
        speakerName: 'Shopkeeper (老板)',
        hanzi: '爽快！给你仔细包好，放在盒子里不会碎。下次朋友来记得推荐我家啊！',
        pinyin: 'Shuǎngkuài! Gěi nǐ zǐxì bāo hǎo, fàng zài hézi lǐ bú huì suì. Xiàcì péngyou lái jìde tuījiàn wǒ jiā a!',
        english: 'Love your decisiveness! Wrapping it safely in a box. Recommend my shop to friends next time!',
        isEnd: true,
        endOutcome: 'Master Negotiator! You bargained respectfully and landed a win-win deal.',
      },
    },
  },
  {
    id: 'sc-taxi-ride',
    title: 'Taking a Taxi in Rush Hour',
    hanziTitle: '打车与指路',
    hskTag: 'HSK 2–3',
    aiScenarioId: 'directions',
    description: 'Confirm your destination, avoid traffic jams, and tell the driver where to pull over.',
    startNodeId: 't1',
    nodes: {
      t1: {
        id: 't1',
        speakerName: 'Driver (司机师傅)',
        hanzi: '你好，尾号5821是吧？咱们去博物馆，走高架还是走地面？',
        pinyin: 'Nǐ hǎo, wěihào wǔ-bā-èr-yāo shì ba? Zánmen qù Bówùguǎn, zǒu gāojià háishi zǒu dìmiàn?',
        english: 'Hi, last digits 5821 right? Going to the Museum—take the overpass or local roads?',
        culturalNote: 'Ride-hailing drivers verify the last 4 digits of your phone number (手机尾号) at pickup!',
        choices: [
          {
            id: 'tc1',
            hanzi: '对，是我。请问哪条路不堵车？我有点赶时间。',
            pinyin: 'Duì, shì wǒ. Qǐngwèn nǎ tiáo lù bù dǔchē? Wǒ yǒudiǎn gǎn shíjiān.',
            english: "Yes, that's me. Which route avoids traffic? I'm in a bit of a hurry.",
            toneTag: 'Efficient',
            xpBonus: 12,
            feedback: 'Great way to trust local driver knowledge while signaling urgency!',
            nextNodeId: 't2',
          },
          {
            id: 'tc2',
            hanzi: '是的，听导航的就行，麻烦空调开凉快一点儿。',
            pinyin: 'Shì de, tīng dǎoháng de jiù xíng, máfan kōngtiáo kāi liángkuai yìdiǎnr.',
            english: 'Yes, following GPS is fine—could you please make the AC cooler?',
            toneTag: 'Polite Comfort',
            xpBonus: 10,
            feedback: 'Using 麻烦… is the gold standard for polite service requests.',
            nextNodeId: 't2',
          },
        ],
      },
      t2: {
        id: 't2',
        speakerName: 'Driver (司机师傅)',
        hanzi: '前面快到了，博物馆正门不让停车，我在东门红绿灯前面靠边行吗？',
        pinyin: 'Qiánmiàn kuài dào le, Bówùguǎn zhèngmén bú ràng tíngchē, wǒ zài dōngmén hónglǜdēng qiánmiàn kàobiān xíng ma?',
        english: 'Almost there—no stopping at the main gate. Can I pull over before the East Gate light?',
        choices: [
          {
            id: 'tc2a',
            hanzi: '好的，就在前面路口右转靠边停吧，辛苦师傅了！',
            pinyin: 'Hǎo de, jiù zài qiánmiàn lùkǒu yòuzhuǎn kàobiān tíng ba, xīnkǔ shīfu le!',
            english: 'Okay, turn right at the intersection ahead and pull over—thanks for your hard work!',
            toneTag: 'Warm Local',
            xpBonus: 12,
            feedback: 'Calling drivers 师傅 (shīfu) and saying 辛苦了 earns instant smiles!',
            nextNodeId: 't3_end',
          },
        ],
      },
      t3_end: {
        id: 't3_end',
        speakerName: 'Driver (司机师傅)',
        hanzi: '不客气！后排下车注意看后边电动车，东西别落车上了，再见！',
        pinyin: 'Bú kèqi! Hòupái xiàchē zhùyì kàn hòubiān diàndòngchē, dōngxi bié là chē shàng le, zàijiàn!',
        english: "You're welcome! Watch for e-bikes before opening the door, and don't leave your things!",
        isEnd: true,
        endOutcome: 'Arrived Safely! You handled ride verification, routing, and polite drop-off.',
      },
    },
  },
  {
    id: 'sc-new-friend',
    title: 'Making a Friend at a Language Exchange',
    hanziTitle: '认识新朋友',
    hskTag: 'HSK 1–2',
    aiScenarioId: 'intro',
    description: 'Break the ice, share hobbies, and swap WeChat contacts at a cafe meetup.',
    startNodeId: 'f1',
    nodes: {
      f1: {
        id: 'f1',
        speakerName: 'Yuting (雨婷)',
        hanzi: '你好！请问这个座位有人吗？我看你也在看中文书呢！',
        pinyin: 'Nǐ hǎo! Qǐngwèn zhège zuòwèi yǒu rén ma? Wǒ kàn nǐ yě zài kàn Zhōngwén shū ne!',
        english: 'Hi! Is this seat taken? I noticed you are reading a Chinese book too!',
        choices: [
          {
            id: 'fc1',
            hanzi: '没人，请坐！我刚学中文几个月，还在努力中。',
            pinyin: 'Méi rén, qǐng zuò! Wǒ gāng xué Zhōngwén jǐ gè yuè, hái zài nǔlì zhōng.',
            english: "It's free, please sit! I only started learning Chinese a few months ago, still working on it.",
            toneTag: 'Warm & Modest',
            xpBonus: 10,
            feedback: 'Modest and welcoming! Showing effort naturally sparks encouragement.',
            nextNodeId: 'f2',
          },
          {
            id: 'fc2',
            hanzi: '请坐请坐！你叫什么名字？平时喜欢做什么？',
            pinyin: 'Qǐng zuò qǐng zuò! Nǐ jiào shénme míngzi? Píngshí xǐhuan zuò shénme?',
            english: "Please sit! What's your name? What do you like to do in your free time?",
            toneTag: 'Curious',
            xpBonus: 10,
            feedback: 'Friendly energy! Repeating 请坐请坐 is super warm in Mandarin.',
            nextNodeId: 'f2',
          },
        ],
      },
      f2: {
        id: 'f2',
        speakerName: 'Yuting (雨婷)',
        hanzi: '你的发音很标准啊！我周末常和朋友去爬山和打羽毛球，有空一起吗？要不加个微信？',
        pinyin: 'Nǐ de fāyīn hěn biāozhǔn a! Wǒ zhōumò cháng hé péngyou qù páshān hé dǎ yǔmáoqiú, yǒukòng yìqǐ ma? Yàobù jiā gè Wēixìn?',
        english: 'Your pronunciation is super standard! My friends and I hike and play badminton on weekends—want to swap WeChat?',
        choices: [
          {
            id: 'fc2a',
            hanzi: '太好了！我扫你的二维码还是你扫我？',
            pinyin: 'Tài hǎo le! Wǒ sǎo nǐ de èrwéimǎ háishi nǐ sǎo wǒ?',
            english: 'Awesome! Shall I scan your QR code or you scan mine?',
            toneTag: 'Social Pro',
            xpBonus: 14,
            feedback: 'That exact line happens millions of times a day in real Chinese social life!',
            nextNodeId: 'f3_end',
          },
        ],
      },
      f3_end: {
        id: 'f3_end',
        speakerName: 'Yuting (雨婷)',
        hanzi: '好呀，你扫我吧！加上了，下周六早上咱们群里联系！',
        pinyin: 'Hǎo ya, nǐ sǎo wǒ ba! Jiā shàng le, xià zhōuliù zǎoshang zánmen qúnlǐ liánxì!',
        english: "Sure, scan mine! Added—let's message in our group next Saturday morning!",
        isEnd: true,
        endOutcome: 'New Friend Unlocked! Ready for weekend badminton and language practice.',
      },
    },
  },
  {
    id: 'sc-doctor-visit',
    title: 'Visiting a Clinic for a Cold',
    hanziTitle: '去医院看病',
    hskTag: 'HSK 3–4',
    aiScenarioId: 'daily',
    description: 'Describe fever and throat symptoms clearly and confirm medicine dosage instructions.',
    startNodeId: 'd1',
    nodes: {
      d1: {
        id: 'd1',
        speakerName: 'Doctor (医生)',
        hanzi: '请坐。今天哪里不舒服？这些症状持续几天了？',
        pinyin: 'Qǐng zuò. Jīntiān nǎlǐ bù shūfu? Zhèxiē zhèngzhuàng chíxù jǐ tiān le?',
        english: 'Have a seat. What is bothering you today? How many days have symptoms lasted?',
        choices: [
          {
            id: 'dc1',
            hanzi: '医生好，我从前天开始发烧，还有点咳嗽、嗓子疼。',
            pinyin: 'Yīshēng hǎo, wǒ cóng qiántiān kāishǐ fāshāo, hái yǒudiǎn késou, sǎngzi téng.',
            english: 'Hi Doctor, I have had a fever since the day before yesterday, plus a cough and sore throat.',
            toneTag: 'Clear Symptoms',
            xpBonus: 12,
            feedback: 'Precise medical timeline and symptoms (发烧, 咳嗽, 嗓子疼)!',
            nextNodeId: 'd2',
          },
          {
            id: 'dc2',
            hanzi: '我可能感冒了，浑身没力气，请问需要抽血检查吗？',
            pinyin: 'Wǒ kěnéng gǎnmào le, húnshēn méi lìqi, qǐngwèn xūyào chōuxuè jiǎnchá ma?',
            english: 'I might have caught a cold, feeling weak all over—do I need a blood test?',
            toneTag: 'Proactive',
            xpBonus: 12,
            feedback: 'Clear description with 浑身没力气 (weak/exhausted all over)!',
            nextNodeId: 'd2',
          },
        ],
      },
      d2: {
        id: 'd2',
        speakerName: 'Doctor (医生)',
        hanzi: '只是普通上呼吸道感染，别担心。对青霉素或任何药物过敏吗？',
        pinyin: 'Zhǐshì pǔtōng shàng hūxīdào gǎnrǎn, bié dānxīn. Duì qīngméisù huò rènhé yàowù guòmǐn ma?',
        english: "Just a mild upper respiratory infection, don't worry. Any allergy to penicillin or other medicine?",
        choices: [
          {
            id: 'dc2a',
            hanzi: '没有药物过敏。请问这药是一天吃几次、饭前还是饭后吃？',
            pinyin: 'Méiyǒu yàowù guòmǐn. Qǐngwèn zhè yào shì yì tiān chī jǐ cì, fànqián háishi fànhòu chī?',
            english: 'No drug allergies. How many times a day should I take this, before or after meals?',
            toneTag: 'Thorough',
            xpBonus: 14,
            feedback: 'Asking dosage + 饭前/饭后 ensures safe medication use!',
            nextNodeId: 'd3_end',
          },
        ],
      },
      d3_end: {
        id: 'd3_end',
        speakerName: 'Doctor (医生)',
        hanzi: '一天三次，每次两粒，温水饭后服用。多喝水多休息，过两天就会好！',
        pinyin: 'Yì tiān sān cì, měi cì liǎng lì, wēnshuǐ fànhòu fúyòng. Duō hē shuǐ duō xiūxi, guò liǎng tiān jiù huì hǎo!',
        english: 'Three times a day, two capsules each, after meals with warm water. Drink water and rest well!',
        isEnd: true,
        endOutcome: 'Clinic Checkup Complete! You clearly explained symptoms and confirmed dosage.',
      },
    },
  },
  {
    id: 'sc-job-interview',
    title: 'Handling a Bilingual Job Interview',
    hanziTitle: '工作面试',
    hskTag: 'HSK 4–5',
    aiScenarioId: 'intro',
    description: 'Present your strengths, explain teamwork under pressure, and ask thoughtful closing questions.',
    startNodeId: 'j1',
    nodes: {
      j1: {
        id: 'j1',
        speakerName: 'Hiring Manager (总监)',
        hanzi: '欢迎来面试！看了你的简历，能用一分钟介绍你最自豪的项目经验吗？',
        pinyin: 'Huānyíng lái miànshì! Kàn le nǐ de jiǎnlì, néng yòng yì fēnzhōng jièshào nǐ zuì zìháo de xiàngmù jīngyàn ma?',
        english: 'Welcome! After reading your resume, can you take one minute to present a project you are proud of?',
        choices: [
          {
            id: 'jc1',
            hanzi: '好的，去年我负责一个跨文化项目，不仅按时上线，还让用户量提升了三成。',
            pinyin: 'Hǎo de, qùnián wǒ fùzé yí gè kuàwénhuà xiàngmù, bùjǐn ànshí shàngxiàn, hái ràng yònghùliàng tíshēng le sān chéng.',
            english: 'Sure—last year I led a cross-cultural project that not only launched on time, but grew users by 30%.',
            toneTag: 'Result-Driven',
            xpBonus: 14,
            feedback: 'Using 不仅…还… paired with measurable impact (三成 = 30%) shines!',
            nextNodeId: 'j2',
          },
          {
            id: 'jc2',
            hanzi: '当然。那次虽然遇到时间压力，但我们团队充分沟通，最终顺利解决了难题。',
            pinyin: 'Dāngrán. Nà cì suīrán yùdào shíjiān yālì, dàn wǒmen tuánduì chōngfèn gōutōng, zuìzhōng shùnlì jiějué le nántí.',
            english: 'Of course. Though we faced tight deadlines then, our team communicated well and solved it smoothly.',
            toneTag: 'Collaborative',
            xpBonus: 12,
            feedback: 'Balanced storytelling highlighting resilience and teamwork!',
            nextNodeId: 'j2',
          },
        ],
      },
      j2: {
        id: 'j2',
        speakerName: 'Hiring Manager (总监)',
        hanzi: '表达很清晰！最后，你对我们公司或者这个岗位有什么想了解的问题吗？',
        pinyin: 'Biǎodá hěn qīngxī! Zuìhòu, nǐ duì wǒmen gōngsī huòzhě zhège gǎngwèi yǒu shénme xiǎng liǎojiě de wèntí ma?',
        english: 'Very clear delivery! Lastly, do you have any questions about our company or this role?',
        choices: [
          {
            id: 'jc2a',
            hanzi: '我想请问，如果入职，前三个月最核心的工作目标是什么？',
            pinyin: 'Wǒ xiǎng qǐngwèn, rúguǒ rùzhí, qián sān gè yuè zuì héxīn de gōngzuò mùbiāo shì shénme?',
            english: 'If I join, what would be the top core goals during the first three months?',
            toneTag: 'Executive Poise',
            xpBonus: 15,
            feedback: 'An insightful closing question that shows genuine ownership and foresight!',
            nextNodeId: 'j3_end',
          },
        ],
      },
      j3_end: {
        id: 'j3_end',
        speakerName: 'Hiring Manager (总监)',
        hanzi: '问得非常好！我们最看重主动沟通与持续学习能力。本周内人事会联系你！',
        pinyin: 'Wèn de fēicháng hǎo! Wǒmen zuì kànzhòng zhǔdòng gōutōng yǔ chíxù xuéxí nénglì. Běnzhōu nèi rénshì huì liánxì nǐ!',
        english: 'Great question! We value proactive communication and continuous learning most. HR will reach out this week!',
        isEnd: true,
        endOutcome: 'Interview Aced! Strong connectors, clear impact, and sharp closing question.',
      },
    },
  },
  {
    id: 'sc-rail-ticket',
    title: 'Changing a High-Speed Rail Ticket',
    hanziTitle: '高铁改签',
    hskTag: 'HSK 4',
    aiScenarioId: 'directions',
    description: 'Rebook a missed/earlier bullet train at the station window with passport ID.',
    startNodeId: 'r1',
    nodes: {
      r1: {
        id: 'r1',
        speakerName: 'Ticket Agent (工作人员)',
        hanzi: '您好，请把护照给我看一下。您是想退票还是改签下一班车？',
        pinyin: 'Nínhǎo, qǐng bǎ hùzhào gěi wǒ kàn yíxià. Nín shì xiǎng tuìpiào háishi gǎiqiān xià yì bān chē?',
        english: 'Hello, please show me your passport. Would you like a refund or to change to the next train?',
        choices: [
          {
            id: 'rc1',
            hanzi: '麻烦帮我改签下午两点左右的高铁，二等座就可以。',
            pinyin: 'Máfan bāng wǒ gǎiqiān xiàwǔ liǎng diǎn zuǒyòu de gāotiě, èrděngzuò jiù kěyǐ.',
            english: 'Please help me switch to a high-speed train around 2 PM—second class is fine.',
            toneTag: 'Clear Request',
            xpBonus: 12,
            feedback: 'Knowing 改签 (change ticket) and 二等座 (2nd class) is super handy!',
            nextNodeId: 'r2',
          },
        ],
      },
      r2: {
        id: 'r2',
        speakerName: 'Ticket Agent (工作人员)',
        hanzi: '下午两点零五的G128还有靠窗座位，不收额外手续费。需要帮您出纸质报销凭证吗？',
        pinyin: 'Xiàwǔ liǎng diǎn líng wǔ de G128 hái yǒu kàochuāng zuòwèi, bù shōu éwài shǒuxùfèi. Xūyào bāng nín chū zhǐzhì bàoxiāo píngzhèng ma?',
        english: 'The 2:05 PM G128 still has window seats with zero extra fee. Do you need a paper receipt?',
        choices: [
          {
            id: 'rc2a',
            hanzi: '太感谢了！不用纸质票，手机上刷护照进站对吗？',
            pinyin: 'Tài gǎnxiè le! Búyòng zhǐzhì piào, shǒujī shàng shuā hùzhào jìnzhàn duì ma?',
            english: 'Thank you so much! No paper ticket needed—just scan my passport at the gate right?',
            toneTag: 'Travel Pro',
            xpBonus: 14,
            feedback: 'Smart confirmation for modern e-tickets in China!',
            nextNodeId: 'r3_end',
          },
        ],
      },
      r3_end: {
        id: 'r3_end',
        speakerName: 'Ticket Agent (工作人员)',
        hanzi: '对的，直接走人工通道刷护照就行，检票口在二楼8B，祝您旅途愉快！',
        pinyin: 'Duì de, zhíjiē zǒu réngōng tōngdào shuā hùzhào jiù xíng, jiǎnpiàokǒu zài èrlóu 8B, zhù nín lǚtú yúkuài!',
        english: 'Correct, use the staffed lane with your passport—gate 8B on the 2nd floor. Have a pleasant trip!',
        isEnd: true,
        endOutcome: 'Train Rebooked! Window seat secured on G128 with zero extra fee.',
      },
    },
  },
];
