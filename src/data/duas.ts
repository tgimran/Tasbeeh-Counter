import {DuaCategory, DuaItem} from '../types/tasbeeh';

export const DUA_CATEGORIES: DuaCategory[] = [
  'Morning Dua',
  'Evening Dua',
  'Before Sleeping',
  'After Waking Up',
  'Before Eating',
  'After Eating',
  'Travel Dua',
  'Protection Dua',
  'Forgiveness Dua',
];

export const DAILY_DUAS: DuaItem[] = [
  {
    id: 'dua-morning-1',
    title: 'Upon Entering the Morning',
    category: 'Morning Dua',
    arabic:
      'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    transliteration:
      'Allahumma bika asbahna, wa bika amsayna, wa bika nahya, wa bika namutu, wa ilaykan-nushur.',
    meaning:
      'O Allah, by You we enter the morning, by You we enter the evening, by You we live, by You we die, and to You is the resurrection.',
    hindi: 'ऐ अल्लाह, तेरे ही सहारे हमने सुबह की और शाम की, तेरे ही सहारे हम जीते हैं और मरते हैं, और तेरी ही तरफ़ लौट कर जाना है।',
    reference: 'Jami at-Tirmidhi 3391',
  },
  {
    id: 'dua-evening-1',
    title: 'Upon Entering the Evening',
    category: 'Evening Dua',
    arabic:
      'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ',
    transliteration:
      'Allahumma bika amsayna, wa bika asbahna, wa bika nahya, wa bika namutu, wa ilaykal-masir.',
    meaning:
      'O Allah, by You we enter the evening, by You we enter the morning, by You we live, by You we die, and to You is the final return.',
    hindi: 'ऐ अल्लाह, तेरे ही सहारे हमने शाम की और सुबह की, तेरे ही सहारे हम जीते हैं और मरते हैं, और तेरी ही तरफ़ लौटना है।',
    reference: 'Jami at-Tirmidhi 3391',
  },
  {
    id: 'dua-sleep-1',
    title: 'Before Sleeping',
    category: 'Before Sleeping',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya.',
    meaning: 'In Your name, O Allah, I die (sleep) and I live (wake).',
    hindi: 'ऐ अल्लाह, तेरे ही नाम के साथ मैं सोता हूँ और जागता हूँ।',
    reference: 'Sahih al-Bukhari 6324',
  },
  {
    id: 'dua-wake-1',
    title: 'After Waking Up',
    category: 'After Waking Up',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
    transliteration: 'Alhamdulillahilladhi ahyana ba’da ma amatana wa ilayhin-nushur.',
    meaning: 'All praise is due to Allah who gave us life after causing us to die (sleep), and to Him is the resurrection.',
    hindi: 'तमाम तारीफ़ें उस अल्लाह के लिए हैं जिसने हमें मौत (नींद) के बाद ज़िंदगी दी और उसी की तरफ़ उठाकर जाना है।',
    reference: 'Sahih al-Bukhari 6312',
  },
  {
    id: 'dua-eat-before-1',
    title: 'Before Eating',
    category: 'Before Eating',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillah.',
    meaning: 'In the name of Allah.',
    hindi: 'अल्लाह के नाम से शुरू।',
    reference: 'Sahih al-Bukhari 5376',
  },
  {
    id: 'dua-eat-before-forgot',
    title: 'If Forgotten at the Start of a Meal',
    category: 'Before Eating',
    arabic: 'بِسْمِ اللَّهِ أَوَّلَهُ وَآخِرَهُ',
    transliteration: 'Bismillahi awwalahu wa akhirahu.',
    meaning: 'In the name of Allah at the beginning and at the end.',
    hindi: 'अल्लाह के नाम से, इसके शुरू में भी और आख़िर में भी।',
    reference: 'Sunan Abi Dawud 3767',
  },
  {
    id: 'dua-eat-after-1',
    title: 'After Eating',
    category: 'After Eating',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَٰذَا، وَرَزَقَنِيهِ، مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
    transliteration: 'Alhamdulillahilladhi at’amani hadha wa razaqanihi min ghayri hawlin minni wa la quwwatin.',
    meaning: 'All praise is due to Allah who fed me this and provided it for me without any power or strength from myself.',
    hindi: 'तमाम तारीफ़ें अल्लाह के लिए हैं जिसने मुझे यह खिलाया और मेरी किसी ताक़त व क़ुव्वत के बग़ैर मुझे यह रिज़्क़ दिया।',
    reference: 'Sunan Abi Dawud 4023 & Jami at-Tirmidhi 3458',
  },
  {
    id: 'dua-travel-1',
    title: 'When Starting a Journey',
    category: 'Travel Dua',
    arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَىٰ رَبِّنَا لَمُنْقَلِبُونَ',
    transliteration:
      'Subhanalladhi sakhkhara lana hadha wa ma kunna lahu muqrinin, wa inna ila Rabbina lamunqalibun.',
    meaning:
      'Glory be to Him who has subjected this to us, and we could never have done so ourselves. Surely, to our Lord we will return.',
    hindi: 'पाक है वह ज़ात जिसने इसे हमारे क़ाबू में कर दिया हालांकि हम इसे क़ाबू में करने वाले न थे, और बेशक हमें अपने रब की तरफ़ लौट कर जाना है।',
    reference: 'Quran 43:13–14 · Sahih Muslim 1342',
  },
  {
    id: 'dua-protection-1',
    title: 'Seeking Protection from Harm',
    category: 'Protection Dua',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: 'A’udhu bi kalimatillahit-tammati min sharri ma khalaq.',
    meaning: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    hindi: 'मैं अल्लाह के कामिल (पूर्ण) कलिमात की पनाह माँगता हूँ हर उस चीज़ की बुराई से जो उसने पैदा की।',
    reference: 'Sahih Muslim 2708',
  },
  {
    id: 'dua-forgiveness-1',
    title: 'Sayyidul Istighfar (Chief Prayer for Forgiveness)',
    category: 'Forgiveness Dua',
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    transliteration:
      'Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana abduka, wa ana ala ahdika wa wa’dika mastata’tu, a’udhu bika min sharri ma sana’tu, abu’u laka bi ni’matika alayya wa abu’u bi dhanbi, faghfir li fa innahu la yaghfirudh-dhunuba illa Anta.',
    meaning:
      'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for none forgives sins except You.',
    hindi:
      'ऐ अल्लाह, तू मेरा रब है, तेरे सिवा कोई माबूद नहीं। तूने मुझे पैदा किया और मैं तेरा बंदा हूँ, जहाँ तक हो सके तेरे अहद और वादे पर क़ायम हूँ। जो बुराइयाँ मैंने कीं उनके शर से पनाह माँगता हूँ। तेरी नेमतों का और अपने गुनाहों का इक़रार करता हूँ, मुझे माफ़ फ़रमा दे क्योंकि तेरे सिवा कोई गुनाह माफ़ नहीं करता।',
    reference: 'Sahih al-Bukhari 6306',
  },
];
