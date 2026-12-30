import {DhikrCategory, DhikrItem, LanguageMode} from '../types/tasbeeh';

export const PRESET_TARGETS = [33, 99, 100, 500, 1000] as const;

export const DHIKR_CATEGORIES: DhikrCategory[] = [
  'Core Tasbeeh',
  'Morning Azkar',
  'Evening Azkar',
  'After Salah Azkar',
  'Sleep Azkar',
  'General Dhikr',
];

export const DHIKR_COLLECTION: DhikrItem[] = [
  {
    id: 'subhanallah',
    name: 'SubhanAllah',
    arabic: 'سُبْحَانَ اللَّهِ',
    meaning: 'Glory be to Allah.',
    hindi: 'अल्लाह पाक है (हर कमी से)।',
    defaultTarget: 33,
    recommendedLabel: '33 times after Salah',
    category: 'Core Tasbeeh',
    reference: 'Sahih Muslim 597',
    virtue: 'Part of the prophetic remembrance recited after obligatory prayers.',
  },
  {
    id: 'alhamdulillah',
    name: 'Alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    meaning: 'All praise is due to Allah.',
    hindi: 'तमाम तारीफ़ें अल्लाह के लिए हैं।',
    defaultTarget: 33,
    recommendedLabel: '33 times after Salah',
    category: 'Core Tasbeeh',
    reference: 'Sahih Muslim 597',
    virtue: 'Words of gratitude recited after Salah and throughout the day.',
  },
  {
    id: 'allahu-akbar',
    name: 'Allahu Akbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    meaning: 'Allah is the Greatest.',
    hindi: 'अल्लाह सबसे बड़ा है।',
    defaultTarget: 33,
    recommendedLabel: '33 or 34 times after Salah',
    category: 'Core Tasbeeh',
    reference: 'Sahih Muslim 597 & Sahih al-Bukhari 843',
    virtue: 'Completes the Tasbeeh after obligatory prayers with magnification of Allah.',
  },
  {
    id: 'la-ilaha-illallah',
    name: 'La ilaha illallah',
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ',
    meaning: 'There is no deity worthy of worship except Allah.',
    hindi: 'अल्लाह के सिवा कोई इबादत के लायक़ नहीं।',
    defaultTarget: 100,
    recommendedLabel: 'Open count · 100 for full tahleel formula',
    category: 'Core Tasbeeh',
    reference: 'Sahih al-Bukhari 3293 & Jami at-Tirmidhi 3383',
    virtue: 'Described in authentic narration as the best form of remembrance.',
  },
  {
    id: 'astaghfirullah',
    name: 'Astaghfirullah',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    meaning: 'I seek forgiveness from Allah.',
    hindi: 'मैं अल्लाह से माफ़ी माँगता हूँ।',
    defaultTarget: 3,
    recommendedLabel: '3 times after Salah · 70+ daily',
    category: 'After Salah Azkar',
    reference: 'Sahih Muslim 591 & Sahih al-Bukhari 6307',
    virtue: 'The Prophet (peace be upon him) sought forgiveness immediately after ending Salah.',
  },
  {
    id: 'subhanallahi-wa-bihamdihi',
    name: 'SubhanAllahi wa bihamdihi',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    meaning: 'Glory be to Allah and praise Him.',
    hindi: 'अल्लाह पाक है और उसकी तारीफ़ के साथ।',
    defaultTarget: 100,
    recommendedLabel: '100 times morning & evening',
    category: 'Morning Azkar',
    reference: 'Sahih al-Bukhari 6405 & Sahih Muslim 2692',
    virtue: 'Authentic prophetic remembrance established for daily morning and evening recitation.',
  },
  {
    id: 'la-hawla',
    name: 'La hawla wa la quwwata illa billah',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    meaning: 'There is no power and no strength except through Allah.',
    hindi: 'अल्लाह के सिवा न कोई ताक़त है और न कोई क़ुव्वत।',
    defaultTarget: 33,
    recommendedLabel: 'Open count',
    category: 'General Dhikr',
    reference: 'Sahih al-Bukhari 4205 & Sahih Muslim 2704',
    virtue: 'Described by the Prophet (peace be upon him) as a treasure from Paradise.',
  },
  {
    id: 'durood-ibrahim',
    name: 'Durood Ibrahim',
    arabic:
      'اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ',
    meaning:
      'O Allah, send blessings upon Muhammad and the family of Muhammad, as You sent blessings upon Ibrahim and the family of Ibrahim; indeed You are Praiseworthy, Glorious. O Allah, bless Muhammad and the family of Muhammad, as You blessed Ibrahim and the family of Ibrahim; indeed You are Praiseworthy, Glorious.',
    hindi:
      'ऐ अल्लाह, मुहम्मद और आले-मुहम्मद पर रहमत नाज़िल फ़रमा जैसे तूने इब्राहीम और आले-इब्राहीम पर रहमत नाज़िल फ़रमाई, बेशक तू तारीफ़ के लायक़ और बुज़ुर्गी वाला है। ऐ अल्लाह, मुहम्मद और आले-मुहम्मद पर बरकत नाज़िल फ़रमा जैसे तूने इब्राहीम और आले-इब्राहीम पर बरकत नाज़िल फ़रमाई।',
    defaultTarget: 10,
    recommendedLabel: 'Open count (authentic wording from Tashahhud)',
    category: 'General Dhikr',
    reference: 'Sahih al-Bukhari 3370',
    virtue: 'The complete salutations upon the Prophet (peace be upon him) as taught in Salah.',
  },
  {
    id: 'hasbiyallahu-morning',
    name: 'Hasbiyallahu la ilaha illa Huwa',
    arabic: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    meaning:
      'Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.',
    hindi: 'मेरे लिए अल्लाह काफ़ी है, उसके सिवा कोई माबूद नहीं, उसी पर मैंने भरोसा किया और वही अर्शे-अज़ीम का रब है।',
    defaultTarget: 7,
    recommendedLabel: '7 times morning & evening',
    category: 'Evening Azkar',
    reference: 'Quran 9:129 · Sunan Abi Dawud 5081 (graded authentic by some, weak by others — Quranic verse)',
    virtue: 'A Quranic affirmation of complete trust and reliance upon Allah.',
  },
  {
    id: 'raditu-billahi',
    name: 'Raditu billahi Rabban',
    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ نَبِيًّا',
    meaning: 'I am pleased with Allah as Lord, with Islam as religion, and with Muhammad as Prophet.',
    hindi: 'मैं अल्लाह के रब होने, इस्लाम के दीन होने और मुहम्मद (सल्लल्लाहु अलैहि व सल्लम) के नबी होने पर राज़ी हूँ।',
    defaultTarget: 3,
    recommendedLabel: '3 times morning & evening',
    category: 'Morning Azkar',
    reference: 'Sahih Muslim 1884 (wording) · Musnad Ahmad 18967',
    virtue: 'Renewing contentment with faith each morning and evening.',
  },
  {
    id: 'subhanallahil-azeem',
    name: 'SubhanAllahi wa bihamdihi, SubhanAllahil-Azeem',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    meaning: 'Glory be to Allah and praise Him; Glory be to Allah the Supreme.',
    hindi: 'अल्लाह पाक है और उसकी तारीफ़ के साथ, अल्लाह सबसे बुज़ुर्ग पाक है।',
    defaultTarget: 33,
    recommendedLabel: 'Open count',
    category: 'General Dhikr',
    reference: 'Sahih al-Bukhari 6406',
    virtue: 'Two phrases light on the tongue, heavy on the scale, beloved to the Most Merciful.',
  },
  {
    id: 'bismika-allahumma-sleep',
    name: 'Bismika Allahumma amutu wa ahya',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    meaning: 'In Your name, O Allah, I die (sleep) and I live (wake).',
    hindi: 'ऐ अल्लाह, तेरे ही नाम से मैं मरता (सोता) हूँ और जीता (जागता) हूँ।',
    defaultTarget: 1,
    recommendedLabel: '1 time before sleep',
    category: 'Sleep Azkar',
    reference: 'Sahih al-Bukhari 6324',
    virtue: 'Supplication of the Prophet (peace be upon him) upon lying down to rest.',
  },
  {
    id: 'tasbeeh-fatimah-after-salah',
    name: 'La ilaha illallahu wahdahu (After Salah)',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    meaning:
      'There is no deity worthy of worship except Allah alone, with no partner. To Him belongs the dominion and praise, and He is over all things capable.',
    hindi:
      'अल्लाह के सिवा कोई इबादत के लायक़ नहीं, वह अकेला है, उसका कोई शरीक नहीं, उसी की बादशाहत और उसी के लिए तारीफ़ है और वह हर चीज़ पर क़ादिर है।',
    defaultTarget: 1,
    recommendedLabel: '1 time to complete 100 after Salah',
    category: 'After Salah Azkar',
    reference: 'Sahih Muslim 597',
    virtue: 'Recited once after 33 SubhanAllah, 33 Alhamdulillah, and 33 Allahu Akbar.',
  },
  {
    id: 'allahumma-anta-salam',
    name: 'Allahumma Antas-Salam',
    arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    meaning: 'O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of majesty and honor.',
    hindi: 'ऐ अल्लाह, तू ही सलाम (अमन देने वाला) है और तुझी से सलामती है। तू बा-बरकत है ऐ जलाल और इज़्ज़त वाले।',
    defaultTarget: 1,
    recommendedLabel: '1 time after Salah',
    category: 'After Salah Azkar',
    reference: 'Sahih Muslim 591',
    virtue: 'Recited after saying Astaghfirullah three times following obligatory prayer.',
  },
  {
    id: 'bismillahi-la-yadurru',
    name: 'Bismillahilladhi la yadurru',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    meaning:
      'In the name of Allah, with whose name nothing can cause harm on earth or in the heavens, and He is the All-Hearing, All-Knowing.',
    hindi:
      'अल्लाह के नाम से जिसके नाम के साथ ज़मीन या आसमान की कोई चीज़ नुक़सान नहीं पहुँचा सकती, और वही सब सुनने और जानने वाला है।',
    defaultTarget: 3,
    recommendedLabel: '3 times morning & evening',
    category: 'Evening Azkar',
    reference: 'Sunan Abi Dawud 5088 & Jami at-Tirmidhi 3388',
    virtue: 'Authentic remembrance seeking Allah’s protection morning and evening.',
  },
  {
    id: 'allahumma-innaka-afuw',
    name: 'Allahumma innaka Afuwwun',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    meaning: 'O Allah, indeed You are Pardoning and love pardon, so pardon me.',
    hindi: 'ऐ अल्लाह, बेशक तू माफ़ करने वाला है और माफ़ी को पसंद करता है, इसलिए मुझे माफ़ फ़रमा दे।',
    defaultTarget: 33,
    recommendedLabel: 'Encouraged in Ramadan & Laylatul Qadr',
    category: 'General Dhikr',
    reference: 'Jami at-Tirmidhi 3513',
    virtue: 'The supplication taught by the Prophet (peace be upon him) to Aisha for Laylatul Qadr.',
  },
];

export const RAMADAN_DHIKR_IDS = [
  'astaghfirullah',
  'allahumma-innaka-afuw',
  'la-ilaha-illallah',
  'subhanallahi-wa-bihamdihi',
  'durood-ibrahim',
  'subhanallah',
];

export const DEFAULT_DHIKR = DHIKR_COLLECTION[0];

export function getDhikrById(id: string, customItems: DhikrItem[] = []): DhikrItem {
  return (
    DHIKR_COLLECTION.find((item) => item.id === id) ??
    customItems.find((item) => item.id === id) ??
    DEFAULT_DHIKR
  );
}

export interface UILabels {
  nav: {
    home: string;
    tasbeeh: string;
    dhikr: string;
    azkar: string;
    dua: string;
    goals: string;
    history: string;
    statistics: string;
    prayer: string;
    ramadan: string;
    favourites: string;
    settings: string;
    about: string;
  };
  counter: {
    tapHint: string;
    targetLabel: string;
    remainingLabel: string;
    progressLabel: string;
    roundLabel: string;
    undo: string;
    reset: string;
    save: string;
  };
  hero: {
    heading: string;
    startBtn: string;
    exploreBtn: string;
  };
}

export const UI_LABELS: Record<LanguageMode, UILabels> = {
  en: {
    nav: {
      home: 'Home',
      tasbeeh: 'Tasbeeh',
      dhikr: 'Dhikr Library',
      azkar: 'Azkar',
      dua: 'Daily Dua',
      goals: 'Daily Goals',
      history: 'History',
      statistics: 'Statistics',
      prayer: 'Prayer Times',
      ramadan: 'Ramadan',
      favourites: 'Favourites',
      settings: 'Settings',
      about: 'About',
    },
    counter: {
      tapHint: 'Tap to count',
      targetLabel: 'Target',
      remainingLabel: 'Remaining',
      progressLabel: 'Progress',
      roundLabel: 'Cycle',
      undo: 'Undo',
      reset: 'Reset',
      save: 'Save',
    },
    hero: {
      heading: 'Find Peace in Every Dhikr',
      startBtn: 'Start Tasbeeh',
      exploreBtn: 'Explore Library',
    },
  },
  ar: {
    nav: {
      home: 'الرئيسية',
      tasbeeh: 'التسبيح',
      dhikr: 'مكتبة الأذكار',
      azkar: 'الأذكار',
      dua: 'الأدعية',
      goals: 'الأهداف',
      history: 'السجل',
      statistics: 'الإحصائيات',
      prayer: 'المواقيت',
      ramadan: 'رمضان',
      favourites: 'المفضلة',
      settings: 'الإعدادات',
      about: 'حول',
    },
    counter: {
      tapHint: 'اضغط للتسبيح',
      targetLabel: 'الهدف',
      remainingLabel: 'المتبقي',
      progressLabel: 'التقدم',
      roundLabel: 'الجولة',
      undo: 'تراجع',
      reset: 'إعادة',
      save: 'حفظ',
    },
    hero: {
      heading: 'اطمئن بذكر الله في كل حين',
      startBtn: 'ابدأ التسبيح',
      exploreBtn: 'تصفح الأذكار',
    },
  },
  translit: {
    nav: {
      home: 'Home',
      tasbeeh: 'Tasbeeh',
      dhikr: 'Adhkar Library',
      azkar: 'Azkar',
      dua: 'Daily Dua',
      goals: 'Goals',
      history: 'History',
      statistics: 'Analytics',
      prayer: 'Salah Times',
      ramadan: 'Ramadan',
      favourites: 'Favourites',
      settings: 'Settings',
      about: 'About',
    },
    counter: {
      tapHint: 'Tap to recite',
      targetLabel: 'Goal',
      remainingLabel: 'Left',
      progressLabel: 'Progress',
      roundLabel: 'Round',
      undo: 'Undo',
      reset: 'Reset',
      save: 'Save',
    },
    hero: {
      heading: 'Find Peace in Every Dhikr',
      startBtn: 'Begin Dhikr',
      exploreBtn: 'Explore Adhkar',
    },
  },
};
