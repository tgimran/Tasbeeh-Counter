import {ArabicStudioVoiceId, AudioReciterMode} from '../types/tasbeeh';

export type VoiceCategoryFilter = 'all' | 'deep-calm' | 'gentle-clear' | 'quran-reciters';

export interface VoiceCategoryOption {
  id: VoiceCategoryFilter;
  label: string;
}

export interface StudioVoiceOption {
  id: ArabicStudioVoiceId;
  name: string;
  monogram: string;
  category: Exclude<VoiceCategoryFilter, 'all' | 'quran-reciters'>;
  register: string;
  paceLabel: string;
  subtitle: string;
  description: string;
  accentGradient: string;
  styleHint: string;
}

export interface QuranReciterOption {
  id: Exclude<AudioReciterMode, 'studio'>;
  name: string;
  shortName: string;
  monogram: string;
  category: 'quran-reciters';
  styleLabel: string;
  subtitle: string;
  description: string;
  attribution: string;
  accentGradient: string;
}

export interface QuranAyahRef {
  ayahKey: string;
  referenceLabel: string;
  syncNote: string;
}

export const AUDIO_SPEED_OPTIONS = [0.75, 0.85, 1, 1.25, 1.5] as const;

export const VOICE_CATEGORY_TABS: VoiceCategoryOption[] = [
  {id: 'all', label: 'All Voices'},
  {id: 'deep-calm', label: 'Deep & Calm'},
  {id: 'gentle-clear', label: 'Gentle & Clear'},
  {id: 'quran-reciters', label: 'Quran Reciters'},
];

// Licensed built-in neural studio voices (no unauthorized voice cloning)
export const STUDIO_ARABIC_VOICES: StudioVoiceOption[] = [
  {
    id: 'Charon',
    name: 'Charon',
    monogram: 'ع',
    category: 'deep-calm',
    register: 'Deep Baritone',
    paceLabel: 'Measured pace',
    subtitle: 'Deep & calm male voice · Measured pace',
    description: 'Serene, reverent articulation with Tajweed-aware elongation and exact tashkeel vowels.',
    accentGradient: 'from-[#0B6A50] via-[#064E3B] to-[#04241B]',
    styleHint:
      'Recite this exact Classical Arabic Islamic remembrance in a deep, serene, reverent male voice with clear makharij (consonant articulation), exact tashkeel vowels, natural pauses, and Tajweed-aware elongation (madd) where applicable. Do not add any extra words or translation.',
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    monogram: 'ف',
    category: 'deep-calm',
    register: 'Warm Baritone',
    paceLabel: 'Unhurried cadence',
    subtitle: 'Warm resonant male voice · Clear articulation',
    description: 'Full, resonant tone with crisp Classical Arabic makharij suited for long Azkar and evening remembrance.',
    accentGradient: 'from-[#164E3F] via-[#0D352B] to-[#061813]',
    styleHint:
      'Recite this exact Classical Arabic Islamic remembrance in a warm, resonant, composed male voice with crisp makharij, accurate tashkeel vowelization, and unhurried Tajweed-aware elongation where applicable. Speak only the Arabic text provided.',
  },
  {
    id: 'Kore',
    name: 'Kore',
    monogram: 'ك',
    category: 'gentle-clear',
    register: 'Clear Soprano',
    paceLabel: 'Steady rhythm',
    subtitle: 'Clear gentle female voice · Steady rhythm',
    description: 'Peaceful, balanced voice ideal for daily Tasbeeh repetition and clear pronunciation focus.',
    accentGradient: 'from-[#2A6F5B] via-[#134B3C] to-[#07261E]',
    styleHint:
      'Recite this exact Classical Arabic Islamic remembrance in a clear, gentle, peaceful female voice with accurate Classical Arabic articulation, exact tashkeel vowels, and calm pacing. Do not add any introduction or extra words.',
  },
  {
    id: 'Zephyr',
    name: 'Zephyr',
    monogram: 'ز',
    category: 'gentle-clear',
    register: 'Soft Alto',
    paceLabel: 'Meditative tone',
    subtitle: 'Soft serene female voice · Meditative tone',
    description: 'Light, tranquil delivery with gentle natural pauses designed for calm bedtime and morning reflection.',
    accentGradient: 'from-[#1F5E50] via-[#0E3F35] to-[#06201B]',
    styleHint:
      'Recite this exact Classical Arabic Islamic remembrance in a soft, calm, meditative female voice with exact Classical Arabic pronunciation, proper vowelization (tashkeel), and gentle natural pauses. Speak only the Arabic text provided.',
  },
  {
    id: 'Puck',
    name: 'Puck',
    monogram: 'ب',
    category: 'gentle-clear',
    register: 'Bright Tenor',
    paceLabel: 'Learning pace',
    subtitle: 'Bright articulated voice · Clear learning pace',
    description: 'Well-separated syllables and crisp consonant endings for learners practicing exact Arabic pronunciation.',
    accentGradient: 'from-[#28634E] via-[#113E2F] to-[#072017]',
    styleHint:
      'Recite this exact Classical Arabic Islamic remembrance clearly at a steady, easy-to-follow learning pace with crisp Classical Arabic makharij and complete tashkeel pronunciation. Do not add or remove any words.',
  },
];

// Genuine publicly licensed human Quran reciters from EveryAyah.com
export const QURAN_RECITERS: QuranReciterOption[] = [
  {
    id: 'husary',
    name: 'Sheikh Mahmoud Khalil Al-Husary',
    shortName: 'Al-Husary',
    monogram: 'ح',
    category: 'quran-reciters',
    styleLabel: 'Murattal',
    subtitle: 'Murattal · Renowned Tajweed clarity',
    description: 'Authentic human recitation prized worldwide for precise Tajweed rules and measured educational clarity.',
    attribution: 'EveryAyah.com · Public Quran Audio',
    accentGradient: 'from-[#8A6A2B] via-[#5A461C] to-[#261D0B]',
  },
  {
    id: 'alafasy',
    name: 'Sheikh Mishary Rashid Alafasy',
    shortName: 'Alafasy',
    monogram: 'م',
    category: 'quran-reciters',
    styleLabel: 'Murattal',
    subtitle: 'Murattal · Warm melodic recitation',
    description: 'Authentic human recitation known for its warm, soothing tone and effortless melodic flow.',
    attribution: 'EveryAyah.com · Public Quran Audio',
    accentGradient: 'from-[#7A6128] via-[#4D3E1A] to-[#211A0A]',
  },
  {
    id: 'sudais',
    name: 'Sheikh Abdul Rahman Al-Sudais',
    shortName: 'Al-Sudais',
    monogram: 'س',
    category: 'quran-reciters',
    styleLabel: 'Haramain',
    subtitle: 'Haramain recitation style',
    description: 'Authentic human recitation in the unmistakable expressive cadence of Masjid al-Haram.',
    attribution: 'EveryAyah.com · Public Quran Audio',
    accentGradient: 'from-[#6E5624] via-[#433416] to-[#1D1609]',
  },
];

// Dhikr entries that correspond to an authentic complete Quranic ayah on EveryAyah
export const QURAN_AYAH_BY_DHIKR_ID: Record<string, QuranAyahRef> = {
  'hasbiyallahu-morning': {
    ayahKey: '009129',
    referenceLabel: 'Surah At-Tawbah 9:129',
    syncNote: 'Full verse recording includes opening: فَإِن تَوَلَّوْا فَقُلْ',
  },
};

export function getStudioVoice(id: ArabicStudioVoiceId): StudioVoiceOption {
  return STUDIO_ARABIC_VOICES.find((v) => v.id === id) ?? STUDIO_ARABIC_VOICES[0];
}

export function getQuranReciter(id: AudioReciterMode): QuranReciterOption | null {
  if (id === 'studio') return null;
  return QURAN_RECITERS.find((r) => r.id === id) ?? null;
}

export function getActiveVoiceSummary(
  mode: AudioReciterMode,
  studioVoiceId: ArabicStudioVoiceId,
  dhikrId: string
): {
  name: string;
  monogram: string;
  meta: string;
  accentGradient: string;
  isFullAyah: boolean;
  isQuranPreferredOnOtherDhikr: boolean;
} {
  const ayahRef = QURAN_AYAH_BY_DHIKR_ID[dhikrId];
  const reciter = getQuranReciter(mode);
  if (reciter && ayahRef) {
    return {
      name: reciter.name,
      monogram: reciter.monogram,
      meta: `Human Reciter · ${reciter.styleLabel} · ${ayahRef.referenceLabel}`,
      accentGradient: reciter.accentGradient,
      isFullAyah: true,
      isQuranPreferredOnOtherDhikr: false,
    };
  }
  const voice = getStudioVoice(studioVoiceId);
  return {
    name: voice.name,
    monogram: voice.monogram,
    meta: `Studio Arabic · ${voice.register} · ${voice.paceLabel}`,
    accentGradient: voice.accentGradient,
    isFullAyah: false,
    isQuranPreferredOnOtherDhikr: Boolean(reciter && !ayahRef),
  };
}
