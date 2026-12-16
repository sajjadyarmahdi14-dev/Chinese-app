export type NovelBand = 'Beginner (HSK 1–2)' | 'Intermediate (HSK 3–4)' | 'Advanced (HSK 5–6)';

export interface NovelSentence {
  id: string;
  hanzi: string;
  pinyin: string;
  english: string;
}

export interface NovelQuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface NovelChapter {
  id: string;
  chapterNumber: number;
  title: string;
  englishTitle: string;
  readTimeMin: number;
  xpReward: number;
  teaser: string;
  sentences: NovelSentence[];
  quiz: NovelQuizQuestion[];
}

export interface GradedNovel {
  id: string;
  title: string;
  englishTitle: string;
  subtitle: string;
  band: NovelBand;
  hskLabel: string;
  hskLevel: number;
  seasonLabel: string;
  coverGradient: string;
  spineColor: string;
  coverEmoji: string;
  genre: string;
  synopsis: string;
  chapters: NovelChapter[];
}

export function getChapterHanziCount(chapter: NovelChapter): number {
  let count = 0;
  for (const s of chapter.sentences) {
    const m = s.hanzi.match(/[\u4e00-\u9fff]/g);
    if (m) count += m.length;
  }
  return count;
}

export function getNovelHanziCount(novel: GradedNovel): number {
  return novel.chapters.reduce((sum, ch) => sum + getChapterHanziCount(ch), 0);
}

export const GRADED_NOVELS: GradedNovel[] = [
  // ==========================================================================
  // NOVEL 1 (HSK 1–2): Mysterious School (神秘的学校) — 5 Connected Chapters
  // ==========================================================================
  {
    id: 'novel-school',
    title: '神秘的学校',
    englishTitle: 'Mysterious School',
    subtitle: 'Season 1 • Campus Mystery',
    band: 'Beginner (HSK 1–2)',
    hskLabel: 'HSK 1–2',
    hskLevel: 2,
    seasonLabel: 'Season 1',
    coverGradient: 'from-emerald-500 via-teal-600 to-cyan-700',
    spineColor: 'bg-emerald-800',
    coverEmoji: '🏫',
    genre: 'Light Mystery • Campus Life',
    synopsis:
      'Exchange student Leo arrives at an old historic Beijing campus and stumbles upon an old locked tower, cryptic notes, and a forgotten secret from 1958.',
    chapters: [
      {
        id: 'school-ch1',
        chapterNumber: 1,
        title: '到达老校园',
        englishTitle: 'Arrival at the Old Campus',
        readTimeMin: 3,
        xpReward: 25,
        teaser: 'Leo enters the red-brick Beijing school gate and hears about an off-limits tower.',
        sentences: [
          {
            id: 's1-1',
            hanzi: '九月的北京天气很好，不冷也不热。',
            pinyin: 'Jiǔyuè de Běijīng tiānqì hěn hǎo, bù lěng yě bú rè.',
            english: 'September weather in Beijing is wonderful—neither cold nor hot.',
          },
          {
            id: 's1-2',
            hanzi: '我叫里奥，是新来的外国交换生。',
            pinyin: 'Wǒ jiào Lǐào, shì xīn lái de wàiguó jiāohuànshēng.',
            english: 'My name is Leo, and I am a newly arrived foreign exchange student.',
          },
          {
            id: 's1-3',
            hanzi: '我的新学校很老，有很多高大的树。',
            pinyin: 'Wǒ de xīn xuéxiào hěn lǎo, yǒu hěn duō gāodà de shù.',
            english: 'My new school is very old and has many tall trees.',
          },
          {
            id: 's1-4',
            hanzi: '中国同学林小雨带我参观教学楼和操场。',
            pinyin: 'Zhōngguó tóngxué Lín Xiǎoyǔ dài wǒ cānguān jiàoxuélóu hé cāochǎng.',
            english: 'Chinese classmate Lin Xiaoyu shows me around the classroom building and sports field.',
          },
          {
            id: 's1-5',
            hanzi: '走过图书馆后面时，我看到了一座旧钟楼。',
            pinyin: 'Zǒuguò túshūguǎn hòumiàn shí, wǒ kàndào le yí zuò jiù zhōnglóu.',
            english: 'Passing behind the library, I spotted an old clock tower.',
          },
          {
            id: 's1-6',
            hanzi: '那座钟楼的门上有一把很大的铜锁。',
            pinyin: 'Nà zuò zhōnglóu de mén shàng yǒu yì bǎ hěn dà de tóngsuǒ.',
            english: 'On the door of that clock tower hung a huge brass lock.',
          },
          {
            id: 's1-7',
            hanzi: '小雨低声说：“大家说这里二十年没开过了。”',
            pinyin: 'Xiǎoyǔ dīshēng shuō: "Dàjiā shuō zhèlǐ èrshí nián méi kāi guò le."',
            english: 'Xiaoyu whispered: "Everyone says this place hasn’t been opened in twenty years."',
          },
          {
            id: 's1-8',
            hanzi: '可是我抬头看时，三楼的窗户似乎闪了一下光。',
            pinyin: 'Kěshì wǒ táitóu kàn shí, sān lóu de chuānghu sìhū shǎn le yíxià guāng.',
            english: 'Yet when I looked up, a window on the third floor seemed to flash with light.',
          },
        ],
        quiz: [
          {
            prompt: 'Where did Leo see the old clock tower?',
            options: [
              'Next to the school cafeteria',
              'Behind the library',
              'Inside the subway station',
            ],
            correctIndex: 1,
            explanation: 'Line 5 says: 走过图书馆后面时，我看到了一座旧钟楼 ("Passing behind the library...").',
          },
          {
            prompt: 'What surprised Leo when he looked up at the third-floor window?',
            options: [
              'A bird flew out of the clock',
              'A teacher waved at him',
              'The window seemed to flash with light',
            ],
            correctIndex: 2,
            explanation: '三楼的窗户似乎闪了一下光 means the 3rd-floor window seemed to flash briefly.',
          },
        ],
      },
      {
        id: 'school-ch2',
        chapterNumber: 2,
        title: '图书馆里的旧钥匙',
        englishTitle: 'The Old Key in the Library',
        readTimeMin: 3,
        xpReward: 25,
        teaser: 'An old campus map falls out of a history book with an unfamiliar number.',
        sentences: [
          {
            id: 's2-1',
            hanzi: '第二天中午，我去学校图书馆借几本中文书。',
            pinyin: 'Dì èr tiān zhōngwǔ, wǒ qù xuéxiào túshūguǎn jiè jǐ běn Zhōngwén shū.',
            english: 'At noon the next day, I went to the school library to borrow some Chinese books.',
          },
          {
            id: 's2-2',
            hanzi: '在最里面的书架上，我发现了一本厚厚的校史书。',
            pinyin: 'Zài zuì lǐmiàn de shūjià shàng, wǒ fāxiàn le yì běn hòuhòu de xiàoshǐshū.',
            english: 'On the innermost shelf, I found a thick school-history book.',
          },
          {
            id: 's2-3',
            hanzi: '我打开书，一张黄色的旧纸条掉了出来。',
            pinyin: 'Wǒ dǎkāi shū, yì zhāng huángsè de jiù zhǐtiáo diào le chūlái.',
            english: 'When I opened the book, a yellowed old note slipped out.',
          },
          {
            id: 's2-4',
            hanzi: '纸条上画着一张老地图，还有四个字：“星辰之间”。',
            pinyin: 'Zhǐtiáo shàng huàzhe yì zhāng lǎo dìtú, hái yǒu sì gè zì: "Xīngchén zhī jiān".',
            english: 'Drawn on the note was an old map and four characters: "Between the Stars".',
          },
          {
            id: 's2-5',
            hanzi: '书页中间藏着一把小小的银色钥匙，上面写着1958。',
            pinyin: 'Shūyè zhōngjiān cángzhe yì bǎ xiǎoxiǎo de yínsè yàoshi, shàngmiàn xiězhe 1958.',
            english: 'Hidden between pages was a small silver key engraved with 1958.',
          },
          {
            id: 's2-6',
            hanzi: '我立刻给小雨发了一条微信，请她放学后别走。',
            pinyin: 'Wǒ lìkè gěi Xiǎoyǔ fā le yì tiáo Wēixìn, qǐng tā fàngxué hòu bié zǒu.',
            english: 'I immediately texted Xiaoyu on WeChat asking her to stay after school.',
          },
          {
            id: 's2-7',
            hanzi: '小雨看了钥匙和地图，惊讶地说：“这和钟楼有关！”',
            pinyin: 'Xiǎoyǔ kàn le yàoshi hé dìtú, jīngyà de shuō: "Zhè hé zhōnglóu yǒuguān!"',
            english: 'Seeing the key and map, Xiaoyu gasped: "This has to do with the clock tower!"',
          },
        ],
        quiz: [
          {
            prompt: 'What fell out when Leo opened the old history book?',
            options: [
              'A subway ticket',
              'A yellowed note with a map',
              'A student ID card',
            ],
            correctIndex: 1,
            explanation: '一张黄色的旧纸条 ("a yellow old note") with a map drawn on it fell out.',
          },
          {
            prompt: 'What year was written on the small silver key?',
            options: ['1958', '1985', '2008'],
            correctIndex: 0,
            explanation: '上面写着1958 means "1958 was written on it."',
          },
        ],
      },
      {
        id: 'school-ch3',
        chapterNumber: 3,
        title: '黄昏的脚步声',
        englishTitle: 'Footsteps at Dusk',
        readTimeMin: 3,
        xpReward: 30,
        teaser: 'After evening classes, Leo and Xiaoyu hear footsteps near the garden gate.',
        sentences: [
          {
            id: 's3-1',
            hanzi: '下午五点半，天慢慢黑了下来。',
            pinyin: 'Xiàwǔ wǔ diǎn bàn, tiān mànmàn hēi le xiàlái.',
            english: 'At 5:30 PM, the sky slowly began turning dark.',
          },
          {
            id: 's3-2',
            hanzi: '学生们大多回家了，校园比白天安静多了。',
            pinyin: 'Xuéshengmen dàduō huí jiā le, xiàoyuán bǐ báitiān ānjìng duō le.',
            english: 'Most students went home; the campus was much quieter than in daytime.',
          },
          {
            id: 's3-3',
            hanzi: '我和小雨拿着手电筒，小心地走到钟楼旁的小花园。',
            pinyin: 'Wǒ hé Xiǎoyǔ názhe shǒudiàntǒng, xiǎoxīn de zǒudào zhōnglóu páng de xiǎo huāyuán.',
            english: 'Holding flashlights, Xiaoyu and I carefully walked to the small garden beside the tower.',
          },
          {
            id: 's3-4',
            hanzi: '忽然，前面传来了“沙沙”的脚步声！',
            pinyin: 'Hūrán, qiánmiàn chuánlái le "shāshā" de jiǎobùshēng!',
            english: 'Suddenly, soft rustling footsteps came from ahead!',
          },
          {
            id: 's3-5',
            hanzi: '我们吓了一跳，马上躲到大树后面。',
            pinyin: 'Wǒmen xià le yí tiào, mǎshàng duǒ dào dàshù hòumiàn.',
            english: 'Startled, we immediately hid behind a big tree.',
          },
          {
            id: 's3-6',
            hanzi: '走过来的是图书馆的白发张爷爷，手里提着一盏小灯。',
            pinyin: 'Zǒu guòlái de shì túshūguǎn de báifà Zhāng Yéye, shǒulǐ tízhe yì zhǎn xiǎodēng.',
            english: 'Walking over was white-haired Grandpa Zhang from the library, carrying a small lantern.',
          },
          {
            id: 's3-7',
            hanzi: '张爷爷笑着说：“我知道你们找到了那把1958年的钥匙。”',
            pinyin: 'Zhāng Yéye xiàozhe shuō: "Wǒ zhīdào nǐmen zhǎodào le nà bǎ 1958 nián de yàoshi."',
            english: 'Grandpa Zhang smiled: "I knew you two found that 1958 key."',
          },
        ],
        quiz: [
          {
            prompt: 'Who was making the footsteps in the garden?',
            options: [
              'Another exchange student',
              'White-haired Grandpa Zhang from the library',
              'The school basketball coach',
            ],
            correctIndex: 1,
            explanation: '走过来的是图书馆的白发张爷爷 identifies Grandpa Zhang from the library.',
          },
          {
            prompt: 'What did Leo and Xiaoyu do right when they heard footsteps?',
            options: [
              'They ran back to the subway',
              'They hid behind a big tree',
              'They shouted loudly',
            ],
            correctIndex: 1,
            explanation: '马上躲到大树后面 means "immediately hid behind a big tree."',
          },
        ],
      },
      {
        id: 'school-ch4',
        chapterNumber: 4,
        title: '屋顶的天文地图',
        englishTitle: 'The Star Map in the Loft',
        readTimeMin: 3,
        xpReward: 30,
        teaser: 'Grandpa Zhang unlocks the clock tower side door to reveal a wooden star globe.',
        sentences: [
          {
            id: 's4-1',
            hanzi: '张爷爷打开钟楼旁的小门，带我们走上木头楼梯。',
            pinyin: 'Zhāng Yéye dǎkāi zhōnglóu páng de xiǎomén, dài wǒmen zǒushàng mùtou lóutī.',
            english: 'Grandpa Zhang unlocked the small side door and led us up the wooden stairs.',
          },
          {
            id: 's4-2',
            hanzi: '三楼虽然有一点灰尘，但是非常干净整齐。',
            pinyin: 'Sān lóu suīrán yǒu yìdiǎn huīchén, dànshì fēicháng gānjìng zhěngqí.',
            english: 'Although the 3rd floor had a little dust, it was remarkably tidy.',
          },
          {
            id: 's4-3',
            hanzi: '房间中央放着一台老望远镜和一面画满星星的墙。',
            pinyin: 'Fángjiān zhōngyāng fàngzhe yì tái lǎo wàngyuǎnjìng hé yí miàn huàmǎn xīngxing de qiáng.',
            english: 'In the center stood an old telescope and a wall painted full of stars.',
          },
          {
            id: 's4-4',
            hanzi: '“昨晚我上来擦望远镜，不小心打开了手电筒。”张爷爷解释道。',
            pinyin: '"Zuówǎn wǒ shànglái cā wàngyuǎnjìng, bù xiǎoxīn dǎkāi le shǒudiàntǒng." Zhāng Yéye jiěshì dào.',
            english: '"Last night I came up to clean the telescope and accidentally turned on my flashlight," Grandpa Zhang explained.',
          },
          {
            id: 's4-5',
            hanzi: '我拿出地图对小雨说：“看！墙上的北极星旁边有一个小木盒！”',
            pinyin: 'Wǒ náchū dìtú duì Xiǎoyǔ shuō: "Kàn! Qiáng shàng de Běijíxīng pángbiān yǒu yí gè xiǎo mùhé!"',
            english: 'Pulling out the map, I told Xiaoyu: "Look! Beside the North Star on the wall is a small wooden box!"',
          },
          {
            id: 's4-6',
            hanzi: '我轻轻插进银色钥匙，“咔哒”一声，木盒打开了。',
            pinyin: 'Wǒ qīngqīng chājìn yínsè yàoshi, "kādā" yì shēng, mùhé dǎkāi le.',
            english: 'Gently inserting the silver key, with a "click," the wooden box opened.',
          },
        ],
        quiz: [
          {
            prompt: 'Why had the third-floor window flashed the day before?',
            options: [
              'A lightning storm hit the clock',
              'Grandpa Zhang turned on his flashlight while cleaning the telescope',
              'Students were having a party',
            ],
            correctIndex: 1,
            explanation: '张爷爷说他昨晚擦望远镜时不小心打开了手电筒.',
          },
          {
            prompt: 'Where was the locked wooden box located?',
            options: [
              'Inside the telescope lens',
              'Under the wooden stairs',
              'Beside the North Star painted on the wall',
            ],
            correctIndex: 2,
            explanation: '墙上的北极星旁边有一个小木盒!',
          },
        ],
      },
      {
        id: 'school-ch5',
        chapterNumber: 5,
        title: '1958年的时光信件',
        englishTitle: 'The 1958 Time Capsule Letter',
        readTimeMin: 3,
        xpReward: 40,
        teaser: 'Inside the wooden box rests a heartfelt message from the school’s first astronomy club.',
        sentences: [
          {
            id: 's5-1',
            hanzi: '木盒里没有金子，只有一叠保护得很好的黑白照片和一封信。',
            pinyin: 'Mùhé lǐ méiyǒu jīnzi, zhǐyǒu yì dié bǎohù de hěn hǎo de hēibái zhàopiàn hé yì fēng xìn.',
            english: 'There was no gold in the box—only a well-preserved stack of black-and-white photos and a letter.',
          },
          {
            id: 's5-2',
            hanzi: '照片上是一群年轻学生，正在钟楼前笑着看天空。',
            pinyin: 'Zhàopiàn shàng shì yì qún niánqīng xuésheng, zhèngzài zhōnglóu qián xiàozhe kàn tiānkōng.',
            english: 'In the photos were young students smiling and gazing at the sky in front of the clock tower.',
          },
          {
            id: 's5-3',
            hanzi: '信上写着：“给未来的朋友：无论世界怎么变化，请永远保持好奇心。”',
            pinyin: 'Xìn shàng xiězhe: "Gěi wèilái de péngyou: wúlùn shìjiè zěnme biànhuà, qǐng yǒngyuǎn bǎochí hàoqíxīn."',
            english: 'The letter read: "To friends of the future: no matter how the world changes, always stay curious."',
          },
          {
            id: 's5-4',
            hanzi: '张爷爷眼眶有点红：“五十多年前，我也是这个天文社的学生。”',
            pinyin: 'Zhāng Yéye yǎnkuàng yǒudiǎn hóng: "Wǔshí duō nián qián, wǒ yě shì zhège tiānwénshè de xuésheng."',
            english: 'Grandpa Zhang’s eyes glistened: "Over fifty years ago, I too was a student in this astronomy club."',
          },
          {
            id: 's5-5',
            hanzi: '小雨兴奋地提议：“里奥，我们把学校的天文社重新办起来吧！”',
            pinyin: 'Xiǎoyǔ xīngfèn de tíyì: "Lǐào, wǒmen bǎ xuéxiào de tiānwénshè chóngxīn bàn qǐlái ba!"',
            english: 'Xiaoyu suggested excitedly: "Leo, let’s restart the school’s astronomy club!"',
          },
          {
            id: 's5-6',
            hanzi: '那天晚上，北京的星空特别明亮，我们的新故事才刚刚开始。',
            pinyin: 'Nà tiān wǎnshang, Běijīng de xīngkōng tèbié míngliàng, wǒmen de xīn gùshi cái gānggāng kāishǐ.',
            english: 'That night, Beijing’s starry sky was especially bright—our new story had only just begun.',
          },
        ],
        quiz: [
          {
            prompt: 'What was Grandpa Zhang’s personal connection to the box?',
            options: [
              'He was a student in the 1958 astronomy club himself',
              'He built the library yesterday',
              'He wrote Leo’s exchange application',
            ],
            correctIndex: 0,
            explanation: '张爷爷说五十多年前他也是这个天文社的学生.',
          },
          {
            prompt: 'What did Leo and Xiaoyu decide to do at the end?',
            options: [
              'Lock the clock tower forever',
              'Restart the school astronomy club',
              'Sell the photos to a museum',
            ],
            correctIndex: 1,
            explanation: '小雨提议把学校的天文社重新办起来吧!',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // NOVEL 2 (HSK 3–4): Midnight Dumpling Shop (午夜饺子馆) — 5 Chapters
  // ==========================================================================
  {
    id: 'novel-dumpling',
    title: '午夜饺子馆',
    englishTitle: 'Midnight Dumpling Shop',
    subtitle: 'Season 1 • Slice-of-Life Mystery',
    band: 'Intermediate (HSK 3–4)',
    hskLabel: 'HSK 3–4',
    hskLevel: 4,
    seasonLabel: 'Season 1',
    coverGradient: 'from-amber-500 via-orange-600 to-rose-600',
    spineColor: 'bg-rose-800',
    coverEmoji: '🥟',
    genre: 'Slice-of-Life Mystery • Chengdu',
    synopsis:
      'Down a misty Chengdu alley, a warm dumpling shop opens only from 11 PM to 3 AM—where every midnight guest carries a story waiting to be understood.',
    chapters: [
      {
        id: 'dump-ch1',
        chapterNumber: 1,
        title: '玉林巷的灯笼',
        englishTitle: 'Lanterns in Yulin Alley',
        readTimeMin: 4,
        xpReward: 30,
        teaser: 'Working late in Chengdu, An Ran discovers a steam-filled shop open past midnight.',
        sentences: [
          {
            id: 'd1-1',
            hanzi: '在成都的冬天，夜里十一点半以后往往飘着细雨。',
            pinyin: 'Zài Chéngdū de dōngtiān, yèlǐ shíyī diǎn bàn yǐhòu wǎngwǎng piāozhe xìyǔ.',
            english: 'During Chengdu winters, a fine mist often drifts after 11:30 PM.',
          },
          {
            id: 'd1-2',
            hanzi: '安然刚加完班，又累又饿地走在回出租屋的巷子里。',
            pinyin: 'Ānrán gāng jiāwán bān, yòu lèi yòu è de zǒu zài huí chūzūwū de xiàngzi lǐ.',
            english: 'Just finished working overtime, An Ran walked down the alley toward her apartment, tired and hungry.',
          },
          {
            id: 'd1-3',
            hanzi: '平时这个时间，街上的餐馆早就打烊关门了。',
            pinyin: 'Píngshí zhège shíjiān, jiē shàng de cānguǎn zǎo jiù dǎyàng guānmén le.',
            english: 'Usually at this hour, street restaurants had long closed for the night.',
          },
          {
            id: 'd1-4',
            hanzi: '可是拐角处却亮着一盏暖黄色的灯笼，牌子上写着“午夜饺子馆”。',
            pinyin: 'Kěshì guǎijiǎo chù què liàngzhe yì zhǎn nuǎn huángsè de dēnglong, páizi shàng xiězhe "Wǔyè Jiǎoziguǎn".',
            english: 'Yet around the corner glowed a warm yellow lantern; the sign read "Midnight Dumpling Shop."',
          },
          {
            id: 'd1-5',
            hanzi: '推开木门，热腾腾的白雾和姜葱香气立刻扑面而来。',
            pinyin: 'Tuīkāi mùmén, rèténgténg de báiwù hé jiāngcōng xiāngqì lìkè pūmiàn ér lái.',
            english: 'Pushing open the wooden door, steaming white mist and the aroma of ginger and scallions rushed over her.',
          },
          {
            id: 'd1-6',
            hanzi: '年轻的老板阿哲抬头微笑：“欢迎，想点一份什么馅的饺子？”',
            pinyin: 'Niánqīng de lǎobǎn Ā Zhé táitóu wēixiào: "Huānyíng, xiǎng diǎn yí fèn shénme xiàn de jiǎozi?"',
            english: 'The young owner A-Zhe looked up smiling: "Welcome—what dumpling filling would you like?"',
          },
        ],
        quiz: [
          {
            prompt: 'Why was An Ran walking outside so late at night?',
            options: [
              'She just finished working overtime',
              'She was catching an early train',
              'She was looking for her lost cat',
            ],
            correctIndex: 0,
            explanation: '安然刚加完班 means "An Ran just finished overtime."',
          },
          {
            prompt: 'What greeted An Ran when she pushed open the wooden door?',
            options: [
              'Loud live music',
              'Warm steam and ginger-scallion aroma',
              'An empty dark kitchen',
            ],
            correctIndex: 1,
            explanation: '热腾腾的白雾和姜葱香气立刻扑面而来.',
          },
        ],
      },
      {
        id: 'dump-ch2',
        chapterNumber: 2,
        title: '修表老人与韭菜饺',
        englishTitle: 'The Watchmaker’s Order',
        readTimeMin: 4,
        xpReward: 35,
        teaser: 'An elderly watchmaker arrives every Tuesday at 1 AM and always leaves a second untouched bowl.',
        sentences: [
          {
            id: 'd2-1',
            hanzi: '从那以后，安然每周加完班都会来这里吃一碗热饺子。',
            pinyin: 'Cóng nà yǐhòu, Ānrán měi zhōu jiāwán bān dōu huì lái zhèlǐ chī yì wǎn rè jiǎozi.',
            english: 'From then on, whenever An Ran worked late each week, she came here for a hot bowl of dumplings.',
          },
          {
            id: 'd2-2',
            hanzi: '她注意到，每周二凌晨一点，总有一位戴眼镜的老爷爷准时进来。',
            pinyin: 'Tā zhùyì dào, měi Zhōu’èr língchén yì diǎn, zǒng yǒu yí wèi dài yǎnjìng de lǎoyéye zhǔnshí jìnlái.',
            english: 'She noticed that every Tuesday at 1 AM sharp, a bespectacled elderly gentleman walked in.',
          },
          {
            id: 'd2-3',
            hanzi: '奇怪的是，老爷爷每次只点一份猪肉韭菜馅，却总是要两双筷子。',
            pinyin: 'Qíguài de shì, lǎoyéye měicì zhǐ diǎn yí fèn zhūròu jiǔcài xiàn, què zǒngshì yào liǎng shuāng kuàizi.',
            english: 'Strangely, he ordered only one pork-chive portion each time, yet always asked for two pairs of chopsticks.',
          },
          {
            id: 'd2-4',
            hanzi: '他静静地吃完一半，把剩下的放在对面，看一眼怀表便离开。',
            pinyin: 'Tā jìngjìng de chīwán yíbàn, bǎ shèngxià de fàng zài duìmiàn, kàn yì yǎn huáibiǎo biàn líkāi.',
            english: 'Quietly eating half, he set the rest across the table, glanced at a pocket watch, and left.',
          },
          {
            id: 'd2-5',
            hanzi: '安然好奇地问阿哲：“那位老爷爷是在等人吗？”',
            pinyin: 'Ānrán hàoqí de wèn Ā Zhé: "Nà wèi lǎoyéye shì zài děng rén ma?"',
            english: 'Curiously, An Ran asked A-Zhe: "Is that grandpa waiting for someone?"',
          },
          {
            id: 'd2-6',
            hanzi: '阿哲点点头，擦干手说：“他在等四十年前走散的学徒。”',
            pinyin: 'Ā Zhé diǎndian tóu, cāgān shǒu shuō: "Tā zài děng sìshí nián qián zǒusàn de xuétú."',
            english: 'A-Zhe nodded, wiping his hands: "He’s waiting for an apprentice he lost touch with forty years ago."',
          },
        ],
        quiz: [
          {
            prompt: 'What unusual request did the old man always make?',
            options: [
              'He asked for ice-cold dumplings',
              'He ordered one plate of dumplings with two pairs of chopsticks',
              'He only drank vinegar',
            ],
            correctIndex: 1,
            explanation: '老爷爷每次只点一份…却总是要两双筷子.',
          },
          {
            prompt: 'Who had the elderly watchmaker been hoping to meet again?',
            options: [
              'A former apprentice from forty years ago',
              'His high-school math teacher',
              'The alley landlord',
            ],
            correctIndex: 0,
            explanation: '他在等四十年前走散的学徒.',
          },
        ],
      },
      {
        id: 'dump-ch3',
        chapterNumber: 3,
        title: '没有署名的明信片',
        englishTitle: 'The Unsigned Postcard',
        readTimeMin: 4,
        xpReward: 35,
        teaser: 'An Ran helps trace an old Shanghai watch-factory stamp pinned to the wall.',
        sentences: [
          {
            id: 'd3-1',
            hanzi: '第二天，老爷爷不小心把一张旧明信片落在了座位旁。',
            pinyin: 'Dì èr tiān, lǎoyéye bù xiǎoxīn bǎ yì zhāng jiù míngxìnpiàn là zài le zuòwèi páng.',
            english: 'The next night, the old man accidentally left an old postcard beside his seat.',
          },
          {
            id: 'd3-2',
            hanzi: '安然捡起来一看，上面盖着杭州一家老钟表铺的邮戳。',
            pinyin: 'Ānrán jiǎn qǐlái yí kàn, shàngmiàn gàizhe Hángzhōu yì jiā lǎo zhōngbiǎopù de yóuchuō.',
            english: 'Picking it up, An Ran saw a postmark from an old clock shop in Hangzhou.',
          },
          {
            id: 'd3-3',
            hanzi: '背面只有一行工整的钢笔字：“师傅，听说成都玉林巷的饺子还是老味道。”',
            pinyin: 'Bèimiàn zhǐyǒu yì háng gōngzhěng de gāngbǐzì: "Shīfu, tīngshuō Chéngdū Yùlínxiàng de jiǎozi háishi lǎo wèidao."',
            english: 'On the back was one neat line of fountain-pen writing: "Master, I heard Yulin Alley dumplings still taste the same."',
          },
          {
            id: 'd3-4',
            hanzi: '安然激动地喊住正准备收摊的阿哲：“快看寄出日期，就是上周！”',
            pinyin: 'Ānrán jīdòng de hǎnzhù zhèng zhǔnbèi shōutān de Ā Zhé: "Kuài kàn jìchū rìqī, jiùshì shàng zhōu!"',
            english: 'Excitedly stopping A-Zhe as he closed up: "Look at the postmark date—it was last week!"',
          },
          {
            id: 'd3-5',
            hanzi: '阿哲突然想到：“对了！我叔叔正好在杭州那条老街开茶馆，我请他帮忙打听！”',
            pinyin: 'Ā Zhé tūrán xiǎngdào: "Duìle! Wǒ shūshu zhènghǎo zài Hángzhōu nà tiáo lǎojiē kāi cháguǎn, wǒ qǐng tā bāngmáng dǎting!"',
            english: 'A-Zhe suddenly recalled: "My uncle runs a teahouse on that Hangzhou street—I’ll ask him to inquire!"',
          },
        ],
        quiz: [
          {
            prompt: 'Where had the postcard been mailed from?',
            options: ['Beijing', 'Hangzhou', 'Xi’an'],
            correctIndex: 1,
            explanation: '上面盖着杭州一家老钟表铺的邮戳 points clearly to Hangzhou.',
          },
          {
            prompt: 'Why was A-Zhe able to help track the sender so easily?',
            options: [
              'He owns a watch factory',
              'His uncle runs a teahouse on that same old Hangzhou street',
              'He works at the post office',
            ],
            correctIndex: 1,
            explanation: '我叔叔正好在杭州那条老街开茶馆.',
          },
        ],
      },
      {
        id: 'dump-ch4',
        chapterNumber: 4,
        title: '雪夜重逢的准备',
        englishTitle: 'Preparing for a Snowy Reunion',
        readTimeMin: 4,
        xpReward: 40,
        teaser: 'Word arrives from Hangzhou: the apprentice is boarding the evening train to Chengdu.',
        sentences: [
          {
            id: 'd4-1',
            hanzi: '三天后，阿哲的手机收到了一段语音，是杭州那家钟表铺的老板发来的。',
            pinyin: 'Sān tiān hòu, Ā Zhé de shǒujī shōudào le yí duàn yǔyīn, shì Hángzhōu nà jiā zhōngbiǎopù de lǎobǎn fā lái de.',
            english: 'Three days later, A-Zhe’s phone received a voice message from the Hangzhou watch-shop owner.',
          },
          {
            id: 'd4-2',
            hanzi: '原来当年搬迁失联后，那位学徒一直留着师傅送他的修表工具盒。',
            pinyin: 'Yuánlái dāngnián bānqiān shīlián hòu, nà wèi xuétú yìzhí liúzhe shīfu sòng tā de xiūbiǎo gōngjùhé.',
            english: 'It turned out after losing contact during a move, the apprentice had always kept his master’s watch-repair toolbox.',
          },
          {
            id: 'd4-3',
            hanzi: '他现在买好了动车票，打算周二深夜亲自回成都看看。',
            pinyin: 'Tā xiànzài mǎi hǎo le dòngchēpiào, dǎsuàn Zhōu’èr shēnyè qīnzì huí Chéngdū kànkan.',
            english: 'He had just bought a high-speed train ticket, planning to visit Chengdu late Tuesday night.',
          },
          {
            id: 'd4-4',
            hanzi: '为了让老爷爷有个惊喜，安然和阿哲决定提前一起多包几盘手工饺子。',
            pinyin: 'Wèile ràng lǎoyéye yǒu gè jīngxǐ, Ānrán hé Ā Zhé juédìng tíqián yìqǐ duō bāo jǐ pán shǒugōng jiǎozi.',
            english: 'To surprise the old master, An Ran and A-Zhe decided to fold extra trays of handmade dumplings ahead of time.',
          },
          {
            id: 'd4-5',
            hanzi: '窗外飘起了今年第一场细雪，小店里却暖洋洋的。',
            pinyin: 'Chuāngwài piāo qǐ le jīnnián dì yī chǎng xìxuě, xiǎodiàn lǐ què nuǎnyángyáng de.',
            english: 'Outside drifted the year’s first light snow, yet inside the little shop it felt wonderfully cozy.',
          },
        ],
        quiz: [
          {
            prompt: 'What keepsake had the apprentice preserved all those decades?',
            options: [
              'The master’s watch-repair toolbox',
              'A recipe for hotpot broth',
              'A silver key from 1958',
            ],
            correctIndex: 0,
            explanation: '那位学徒一直留着师傅送他的修表工具盒.',
          },
          {
            prompt: 'What did An Ran and A-Zhe do to prepare for Tuesday night?',
            options: [
              'Closed the shop early',
              'Folded extra handmade dumplings together',
              'Booked a flight to Shanghai',
            ],
            correctIndex: 1,
            explanation: '决定提前一起多包几盘手工饺子.',
          },
        ],
      },
      {
        id: 'dump-ch5',
        chapterNumber: 5,
        title: '清晨的灯光',
        englishTitle: 'Warm Light at Dawn',
        readTimeMin: 4,
        xpReward: 45,
        teaser: 'At 1:05 AM, the bell above the door rings twice—and two pairs of chopsticks are finally used.',
        sentences: [
          {
            id: 'd5-1',
            hanzi: '周二凌晨一点零五分，门上的铜铃轻轻响了两声。',
            pinyin: 'Zhōu’èr língchén yì diǎn líng wǔ fēn, mén shàng de tónglíng qīngqīng xiǎng le liǎng shēng.',
            english: 'At 1:05 AM Tuesday, the brass bell over the door chimed softly twice.',
          },
          {
            id: 'd5-2',
            hanzi: '一位五十多岁的男士背着双肩包走进来，肩膀上还落着雪花。',
            pinyin: 'Yí wèi wǔshí duō suì de nánshì bēizhe shuāngjiānbāo zǒu jìnlái, jiānbǎng shàng hái luòzhe xuěhuā.',
            english: 'A man in his fifties wearing a backpack walked in, snowflakes still resting on his shoulders.',
          },
          {
            id: 'd5-3',
            hanzi: '老爷爷慢慢抬起头，握着筷子的手忍不住微微发抖：“小周……是你吗？”',
            pinyin: 'Lǎoyéye mànmàn táiqǐ tóu, wòzhe kuàizi de shǒu rěnbuzhù wēiwēi fādǒu: "Xiǎo Zhōu... shì nǐ ma?"',
            english: 'Slowly raising his head, the old man’s chopstick-holding hand trembled slightly: "Xiao Zhou... is that you?"',
          },
          {
            id: 'd5-4',
            hanzi: '男士红着眼圈坐在他对面：“师傅，我回来了！饺子还热着呢。”',
            pinyin: 'Nánshì hóngzhe yǎnquān zuò zài tā duìmiàn: "Shīfu, wǒ huílái le! Jiǎozi hái rèzhe ne."',
            english: 'Eyes reddening, the man sat opposite him: "Master, I’m back! The dumplings are still steaming."',
          },
          {
            id: 'd5-5',
            hanzi: '那晚，那双平时一直空着的筷子终于被人拿了起来。',
            pinyin: 'Nà wǎn, nà shuāng píngshí yìzhí kōngzhe de kuàizi zhōngyú bèi rén ná le qǐlái.',
            english: 'That night, the pair of chopsticks usually left untouched was finally picked up.',
          },
          {
            id: 'd5-6',
            hanzi: '安然走出饺子馆时天快亮了，整条小巷仿佛比以前更温暖了。',
            pinyin: 'Ānrán zǒuchū jiǎoziguǎn shí tiān kuài liàng le, zhěng tiáo xiǎoxiàng fǎngfú bǐ yǐqián gèng wēnnuǎn le.',
            english: 'As An Ran stepped outside near dawn, the entire alley felt warmer than ever before.',
          },
        ],
        quiz: [
          {
            prompt: 'Why is the scene with the second pair of chopsticks meaningful?',
            options: [
              'The chopsticks were broken',
              'The apprentice finally sat across from his master and used them',
              'An Ran forgot her chopsticks',
            ],
            correctIndex: 1,
            explanation: '那双平时一直空着的筷子终于被人拿了起来 shows the long-awaited reunion.',
          },
          {
            prompt: 'How did the weather and mood compare at the end of Chapter 5?',
            options: [
              'Snow outside, yet the alley felt warmer than ever at dawn',
              'The shop ran out of flour',
              'Nobody came to the shop',
            ],
            correctIndex: 0,
            explanation: '整条小巷仿佛比以前更温暖了 closes the Chengdu story on a heartwarming note.',
          },
        ],
      },
    ],
  },

  // ==========================================================================
  // NOVEL 3 (HSK 5–6): The Silk Road Cipher (丝路密码) — 4 Chapters
  // ==========================================================================
  {
    id: 'novel-silkroad',
    title: '丝路密码',
    englishTitle: 'The Silk Road Cipher',
    subtitle: 'Season 1 • Historical Adventure',
    band: 'Advanced (HSK 5–6)',
    hskLabel: 'HSK 5–6',
    hskLevel: 6,
    seasonLabel: 'Season 1',
    coverGradient: 'from-violet-600 via-indigo-700 to-slate-900',
    spineColor: 'bg-indigo-950',
    coverEmoji: '🧭',
    genre: 'Historical Adventure • Silk Road',
    synopsis:
      'While cataloging her great-grandfather’s Xi’an chest, translator Su Jin uncovers ciphered caravan journals leading toward the desert archives of Dunhuang.',
    chapters: [
      {
        id: 'silk-ch1',
        chapterNumber: 1,
        title: '西安阁楼的樟木箱',
        englishTitle: 'The Camphor Chest in Xi’an',
        readTimeMin: 4,
        xpReward: 40,
        teaser: 'Cleaning an attic in Xi’an reveals bilingual Silk Road ledgers written in a rhythmic number code.',
        sentences: [
          {
            id: 'r1-1',
            hanzi: '整理曾祖父位于西安古城的老宅阁楼时，苏瑾发现了一只散发淡香的樟木箱。',
            pinyin: 'Zhěnglǐ zēngzǔfù wèiyú Xī’ān gǔchéng de lǎozhái gélóu shí, Sū Jǐn fāxiàn le yì zhī sànfà dànxiāng de zhāngmùxiāng.',
            english: 'While sorting her great-grandfather’s old attic in Xi’an, Su Jin discovered a faintly fragrant camphorwood chest.',
          },
          {
            id: 'r1-2',
            hanzi: '箱底静静躺着一册丝绸装订的商旅日记，墨迹虽浅却依然清晰。',
            pinyin: 'Xiāngdǐ jìngjìng tǎngzhe yí cè sīchóu zhuāngdìng de shānglǚ rìjì, mòjì suī qiǎn què yīrán qīngxī.',
            english: 'At the bottom lay a silk-bound merchant travelogue whose ink, though faded, remained crisp.',
          },
          {
            id: 'r1-3',
            hanzi: '日记前几页记录着茶叶、药材与玉器的账目，但从第十二页起却夹杂着古怪的数字组合。',
            pinyin: 'Rìjì qián jǐ yè jìlùzhe cháyè, yàocái yǔ yùqì de zhàngmù, dàn cóng dì shí’èr yè qǐ què jiázázhe gǔguài de shùzì zǔhé.',
            english: 'Early pages logged tea, herbs, and jade ledgers, yet from page twelve onward odd number clusters appeared.',
          },
          {
            id: 'r1-4',
            hanzi: '每组数字旁都画着微小的月亮阴晴符号，仿佛暗示着某种历法或方向。',
            pinyin: 'Měi zǔ shùzì páng dōu huàzhe wēixiǎo de yuèliang yīnqíng fúhào, fǎngfú ànshìzhe mǒu zhǒng lìfǎ huò fāngxiàng.',
            english: 'Beside each cluster were tiny waxing-and-waning moon symbols, hinting at some calendar or bearing.',
          },
          {
            id: 'r1-5',
            hanzi: '日记夹层里还有一张前往敦煌的车票存根，背面潦草地写着：“莫高西窟，待归还。”',
            pinyin: 'Rìjì jiácéng lǐ hái yǒu yì zhāng qiánwǎng Dūnhuáng de chēpiào cúngēn, bèimiàn liáocǎo de xiězhe: "Mògāo xīkū, dài guīhuán."',
            english: 'Tucked in the binding was an old ticket stub to Dunhuang bearing the note: "Mogao West Caves, awaiting return."',
          },
        ],
        quiz: [
          {
            prompt: 'What unusual detail did Su Jin spot starting from page twelve of the journal?',
            options: [
              'Blank torn pages',
              'Strange number sequences paired with moon-phase symbols',
              'Receipts from a tea festival',
            ],
            correctIndex: 1,
            explanation: '从第十二页起却夹杂着古怪的数字组合 alongside tiny moon-phase marks.',
          },
          {
            prompt: 'Which Silk Road destination was written on the hidden ticket stub?',
            options: ['Dunhuang (Mogao West Caves)', 'Chengdu', 'Shanghai'],
            correctIndex: 0,
            explanation: '前往敦煌的车票存根 — destination is Dunhuang / Mogao Caves.',
          },
        ],
      },
      {
        id: 'silk-ch2',
        chapterNumber: 2,
        title: '沙丘间的星历密文',
        englishTitle: 'Celestial Coordinates Along the Dunes',
        readTimeMin: 4,
        xpReward: 45,
        teaser: 'Historical linguist Lu Ming helps Su Jin link the numbers to an ancient Dunhuang star chart.',
        sentences: [
          {
            id: 'r2-1',
            hanzi: '抵达敦煌后，苏瑾拜访了长期研究丝路文献的修复专家陆铭。',
            pinyin: 'Dǐdá Dūnhuáng hòu, Sū Jǐn bàifǎng le chángqī yánjiū Sīlù wénxiàn de xiūfù zhuānjiā Lù Míng.',
            english: 'Upon arriving in Dunhuang, Su Jin visited conservation specialist Lu Ming, a scholar of Silk Road manuscripts.',
          },
          {
            id: 'r2-2',
            hanzi: '陆铭仔细端详日记中的数字排列，忽然眼睛一亮：“这不是账本，而是经纬度偏移！”',
            pinyin: 'Lù Míng zǐxì duānxiáng rìjì zhōng de shùzì páiliè, hūrán yǎnjīng yí liàng: "Zhè bú shì zhàngběn, ér shì jīngwěidù piānyí!"',
            english: 'Examining the numeral layout closely, Lu Ming’s eyes lit up: "Not accounting—these are coordinate offsets!"',
          },
          {
            id: 'r2-3',
            hanzi: '他取出一幅唐代《敦煌星图》的复制卷轴，与日记中的月相符号一一对照。',
            pinyin: 'Tā qǔchū yì fú Tángdài "Dūnhuáng Xīngtú" de fùzhì juànzhóu, yǔ rìjì zhōng de yuèxiàng fúhào yīyī duìzhào.',
            english: 'He brought out a replica scroll of the Tang-era Dunhuang Star Chart, aligning each lunar symbol one by one.',
          },
          {
            id: 'r2-4',
            hanzi: '令人惊叹的是，所有数字竟然构成了一段基于二十八宿方位角的古典暗语。',
            pinyin: 'Lìng rén jīngtàn de shì, suǒyǒu shùzì jìngrán gòuchéng le yí duàn jīyú èrshíbā xiù fāngwèijiǎo de gǔdiǎn ànyǔ.',
            english: 'Remarkably, the numbers formed a classical cipher anchored to the bearings of the 28 Lunar Mansions.',
          },
          {
            id: 'r2-5',
            hanzi: '破译出的那句话简洁而庄重：“风起沙移之处，守护文脉之匣存焉。”',
            pinyin: 'Pòyì chū de nà jù huà jiǎnjié ér zhuāngzhòng: "Fēng qǐ shā yí zhī chù, shǒuhù wénmài zhī xiá cún yān."',
            english: 'The decoded sentence was brief and solemn: "Where wind rises and sands shift, the coffer guarding our heritage rests."',
          },
        ],
        quiz: [
          {
            prompt: 'How did Lu Ming realize the numerals could be decoded?',
            options: [
              'He translated them as tea prices',
              'He matched the lunar symbols against the Tang-era Dunhuang Star Chart',
              'He scanned them with a phone barcode reader',
            ],
            correctIndex: 1,
            explanation: '他取出《敦煌星图》复制卷轴，与月相符号一一对照.',
          },
          {
            prompt: 'What astronomical system formed the cipher’s key?',
            options: [
              'The 28 Lunar Mansions (二十八宿)',
              'Lunar eclipse timestamps',
              'Clock tower bells',
            ],
            correctIndex: 0,
            explanation: '基于二十八宿方位角的古典暗语 identifies the 28 Lunar Mansions.',
          },
        ],
      },
      {
        id: 'silk-ch3',
        chapterNumber: 3,
        title: '西窟遗址的铜匣',
        englishTitle: 'The Bronze Case in the West Wing',
        readTimeMin: 4,
        xpReward: 45,
        teaser: 'With institute permission, they locate a wartime preservation vault behind an archive alcove.',
        sentences: [
          {
            id: 'r3-1',
            hanzi: '向研究院提交申请并获批准后，二人在老档案管理员陪同下走进了西侧藏室。',
            pinyin: 'Xiàng yánjiūyuàn tíjiāo shēnqǐng bìng huò pīzhǔn hòu, èr rén zài lǎo dàng’àn guǎnlǐyuán péitóng xià zǒujìn le xīcè cángshì.',
            english: 'After applying and winning approval from the institute, the two entered the west archive chamber accompanied by the senior archivist.',
          },
          {
            id: 'r3-2',
            hanzi: '根据暗语推算，苏瑾的曾祖父当年曾受托转移一批珍贵手抄本，以免战火损毁。',
            pinyin: 'Gēnjù ànyǔ tuīsuàn, Sū Jǐn de zēngzǔfù dāngnián céng shòutuō zhuǎnyí yì pī zhēnguì shǒuchāoběn, yǐmiǎn zhànhuǒ sǔnhuǐ.',
            english: 'Judging by the cipher, Su Jin’s great-grandfather had once been entrusted with moving precious manuscripts to spare them from wartime damage.',
          },
          {
            id: 'r3-3',
            hanzi: '在编号为“甲十七”的石龛深处，一只包着油布的青铜匣完好地保存在干燥砂层下。',
            pinyin: 'Zài biānhào wéi "Jiǎ-Shíqī" de shíkān shēnchù, yì zhī bāozhe yóubù de qīngtóngxiá wánhǎo de bǎocún zài gānzào shācéng xià.',
            english: 'Deep within stone niche "Jia-17," an oilcloth-wrapped bronze coffer rested intact beneath dry sand.',
          },
          {
            id: 'r3-4',
            hanzi: '打开铜匣时，里面既无金银珠宝，也无稀世奇珍，而是一整卷波斯文与汉文对照词典残卷！',
            pinyin: 'Dǎkāi tóngxiá shí, lǐmiàn jì wú jīnyín zhūbǎo, yě wú xīshì qízhēn, ér shì yì zhěng juǎn Bōsīwén yǔ Hànwén duìzhào cídiǎn cánjuǎn!',
            english: 'Inside the bronze case lay neither gold nor jewels, but an entire bilingual Persian-Chinese lexicon scroll!',
          },
          {
            id: 'r3-5',
            hanzi: '此外还有一叠商队互助契约，见证了千年前不同语言人群之间的信任与往来。',
            pinyin: 'Cǐwài hái yǒu yì dié shāngduì hùzhù qìyuē, jiànzhèng le qiān nián qián bùtóng yǔyán rénqún zhījiān de xìnrèn yǔ wǎnglái.',
            english: 'Alongside it sat caravan mutual-aid contracts witnessing trust and exchange among multilingual peoples a millennium ago.',
          },
        ],
        quiz: [
          {
            prompt: 'Why had the bronze coffer been hidden inside the dry stone niche?',
            options: [
              'To protect precious manuscripts during wartime',
              'To win a campus treasure hunt',
              'To store caravan spices',
            ],
            correctIndex: 0,
            explanation: '以免战火损毁 explains it was safeguarded from wartime destruction.',
          },
          {
            prompt: 'What treasure was actually inside the bronze coffer?',
            options: [
              'A Persian-Chinese bilingual glossary scroll and caravan contracts',
              'Gold ingots from the Ming court',
              'A pocket watch',
            ],
            correctIndex: 0,
            explanation: '一整卷波斯文与汉文对照词典残卷 plus caravan mutual-aid contracts.',
          },
        ],
      },
      {
        id: 'silk-ch4',
        chapterNumber: 4,
        title: '跨越百年的回响',
        englishTitle: 'Echoes Across Centuries',
        readTimeMin: 4,
        xpReward: 50,
        teaser: 'The scroll enters digital preservation—fulfilling a pledge carried silently for generations.',
        sentences: [
          {
            id: 'r4-1',
            hanzi: '随着微距扫描仪一寸寸掠过泛黄的纸面，这批沉睡多年的文献正式归档敦煌数字库。',
            pinyin: 'Suízhe wēijù sǎomiáoyí yícùn-cùn lüèguò fànhuáng de zhǐmiàn, zhè pī chénshuì duō nián de wénxiàn zhèngshì guīdàng Dūnhuáng shùzìkù.',
            english: 'As macro scanners swept inch by inch across the yellowed paper, the long-slumbering texts entered Dunhuang’s digital archive.',
          },
          {
            id: 'r4-2',
            hanzi: '苏瑾站在鸣沙山黄昏的余晖里，终于理解了车票背面“待归还”三个字的分量。',
            pinyin: 'Sū Jǐn zhàn zài Míngshāshān huánghūn de yúhuī lǐ, zhōngyú lǐjiě le chēpiào bèimiàn "dài guīhuán" sān gè zì de fènliàng.',
            english: 'Standing in the twilight glow of Singing Sand Dunes, Su Jin finally understood the weight of "awaiting return" on that ticket.',
          },
          {
            id: 'r4-3',
            hanzi: '百年前的承诺并非宏大宣言，而是普通人在动荡年代里彼此守信的坚持。',
            pinyin: 'Bǎi nián qián de chéngnuò bìngfēi hóngdà xuānyán, ér shì pǔtōngrén zài dòngdàng niándài lǐ bǐcǐ shǒuxìn de jiānchí.',
            english: 'A pledge across a century is rarely a grand manifesto—rather ordinary people steadfastly keeping faith in turbulent times.',
          },
          {
            id: 'r4-4',
            hanzi: '陆铭递给她一本刚印好的展册，扉页印着那张古老的双语词典：“欢迎明年再来。”',
            pinyin: 'Lù Míng dì gěi tā yì běn gāng yìnhǎo de zhǎncè, fēiyè yìnzhe nà zhāng gǔlǎo de shuāngyǔ cídiǎn: "Huānyíng míngnián zài lái."',
            english: 'Lu Ming handed her a freshly printed exhibition catalog showcasing the ancient bilingual dictionary: "Welcome back next year."',
          },
          {
            id: 'r4-5',
            hanzi: '风声掠过古老的丝绸之路，不同文明写下的词句，仍在今日继续对话。',
            pinyin: 'Fēngshēng lüèguò gǔlǎo de Sīchóu zhī Lù, bùtóng wénmíng xiěxià de cíjù, réng zài jīnrì jìxù duìhuà.',
            english: 'The desert wind swept across the ancient Silk Road—words penned by diverse civilizations still converse today.',
          },
        ],
        quiz: [
          {
            prompt: 'How were the newly recovered scrolls preserved for the public?',
            options: [
              'Locked back in Xi’an’s attic',
              'Macro-scanned and entered into the Dunhuang digital archive',
              'Sold at an auction',
            ],
            correctIndex: 1,
            explanation: '正式归档敦煌数字库 means archived into the Dunhuang digital repository.',
          },
          {
            prompt: 'What did "awaiting return" (待归还) on the old ticket ultimately symbolize?',
            options: [
              'A refundable train fare',
              'A promise to return the safeguarded cultural documents to Dunhuang',
              'A late library fee',
            ],
            correctIndex: 1,
            explanation: 'Her great-grandfather always intended for the protected manuscripts to return home to Dunhuang.',
          },
        ],
      },
    ],
  },
];
