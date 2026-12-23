export type LanguageMode = 'english' | 'hinglish' | 'hindi';

export type VideoLanguageCode =
  | 'english'
  | 'hinglish'
  | 'hindi'
  | 'sanskrit'
  | 'bengali'
  | 'marathi'
  | 'tamil'
  | 'telugu'
  | 'gujarati'
  | 'kannada'
  | 'malayalam'
  | 'punjabi';

export const VIDEO_LANGUAGES: Array<{
  code: VideoLanguageCode;
  label: string;
  nativeLabel: string;
  speechLocale: string;
}> = [
  { code: 'english', label: 'English', nativeLabel: 'English', speechLocale: 'en-IN' },
  { code: 'hinglish', label: 'Hinglish', nativeLabel: 'Hinglish', speechLocale: 'en-IN' },
  { code: 'hindi', label: 'Hindi', nativeLabel: 'हिन्दी', speechLocale: 'hi-IN' },
  { code: 'sanskrit', label: 'Sanskrit', nativeLabel: 'संस्कृतम्', speechLocale: 'sa-IN' },
  { code: 'bengali', label: 'Bengali', nativeLabel: 'বাংলা', speechLocale: 'bn-IN' },
  { code: 'marathi', label: 'Marathi', nativeLabel: 'मराठी', speechLocale: 'mr-IN' },
  { code: 'tamil', label: 'Tamil', nativeLabel: 'தமிழ்', speechLocale: 'ta-IN' },
  { code: 'telugu', label: 'Telugu', nativeLabel: 'తెలుగు', speechLocale: 'te-IN' },
  { code: 'gujarati', label: 'Gujarati', nativeLabel: 'ગુજરાતી', speechLocale: 'gu-IN' },
  { code: 'kannada', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', speechLocale: 'kn-IN' },
  { code: 'malayalam', label: 'Malayalam', nativeLabel: 'മലയാളം', speechLocale: 'ml-IN' },
  { code: 'punjabi', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ', speechLocale: 'pa-IN' },
];

export type ScriptureLayerId =
  | 'vedas'
  | 'upanishads'
  | 'itihasas'
  | 'puranas'
  | 'granthas';

export type InspectMode =
  | 'fulltext'
  | 'chapters'
  | 'overview'
  | 'video'
  | 'verses'
  | 'philosophy'
  | 'deities'
  | 'story';

export interface ScriptureNode {
  id: string;
  title: string;
  sanskrit: string;
  transliteration: string;
  layer: ScriptureLayerId;
  categoryLabel: string;
  tradition: string;
  structure: string;
  estimatedVerses: string;
  primaryFocus: string;
  summary: string;
  deitiesOrFigures: string[];
  linkedIds: string[];
  suggestedPrompts: string[];
  featuredSampleRef: string;
}

export interface ShlokaEntry {
  reference: string;
  devanagari: string;
  transliteration: string;
  wordByWord: string;
  englishMeaning: string;
  hindiMeaning: string;
}

export interface ScriptureDossier {
  scriptureId: string;
  title: string;
  sanskritTitle: string;
  eraOrLineage: string;
  mode: InspectMode;
  focusSection?: string;
  summary: string;
  structuralBreakdown: Array<{ label: string; detail: string }>;
  coreTeachings: Array<{ title: string; explanation: string }>;
  shlokas: ShlokaEntry[];
  keyFiguresAndDeities: Array<{ name: string; role: string }>;
  relatedConcepts: string[];
  crossReferences: Array<{ id?: string; title: string; reason: string }>;
  practicalInsight: string;
}

export interface ArchiveAnswer {
  query: string;
  headline: string;
  answer: string;
  keyTakeaways: string[];
  citations: Array<{ text: string; reference: string; insight: string }>;
  featuredShloka?: ShlokaEntry;
  relatedScriptureIds: string[];
  followUpQuestions: string[];
}

export interface CompareResult {
  leftTitle: string;
  rightTitle: string;
  synthesis: string;
  sharedFoundations: Array<{ theme: string; explanation: string }>;
  keyDifferences: Array<{ aspect: string; left: string; right: string }>;
  recommendedReadings: Array<{ text: string; section: string; reason: string }>;
  closingInsight: string;
}

export interface SavedBookmark {
  id: string;
  type: 'scripture' | 'shloka' | 'note';
  title: string;
  subtitle: string;
  scriptureId?: string;
  content: string;
  devanagari?: string;
  transliteration?: string;
  reference?: string;
  savedAt: string;
}

export type ActiveView = 'observatory' | 'timeline' | 'gods' | 'canon' | 'compare' | 'saved';

export type DeityGroup = 'vedic' | 'trimurti' | 'devi' | 'avatars';

export type KotiCategory = 'aditya' | 'rudra' | 'vasu' | 'ashvin';

export type DeitySymbolKey =
  | 'trishul'
  | 'chakra'
  | 'lotus'
  | 'flute'
  | 'bow'
  | 'gada'
  | 'veena'
  | 'sun'
  | 'flame'
  | 'vajra'
  | 'vel'
  | 'sword'
  | 'kalasha'
  | 'water'
  | 'conch'
  | 'modak'
  | 'dawn'
  | 'lion'
  | 'narasimha'
  | 'trimukha'
  | 'wind'
  | 'moon'
  | 'stars'
  | 'twins'
  | 'path'
  | 'architect'
  | 'scroll'
  | 'scale'
  | 'treasure'
  | 'saturn'
  | 'eclipse'
  | 'river'
  | 'fish'
  | 'turtle'
  | 'boar'
  | 'steps'
  | 'axe'
  | 'eagle'
  | 'bull'
  | 'leaf'
  | 'sky'
  | 'storm'
  | 'crown'
  | 'cup'
  | 'heart'
  | 'creator-orb'
  | 'fortune-diamond'
  | 'prism-share'
  | 'gayatri-ray'
  | 'anvil'
  | 'kapala'
  | 'amber-eye'
  | 'pillar-force'
  | 'triple-eye'
  | 'crimson-arc'
  | 'danda'
  | 'single-pillar'
  | 'coil-serpent'
  | 'peace-drop'
  | 'whirl-blade'
  | 'sprout-seed'
  | 'earth-cube'
  | 'rain-drops'
  | 'pole-star'
  | 'first-spark'
  | 'aurora'
  | 'twin-wing'
  | 'elixir-drop'
  | 'hearth-arch';

export interface DeityNode {
  id: string;
  name: string;
  sanskrit: string;
  epithet: string;
  group: DeityGroup;
  kotiGroup?: KotiCategory;
  eraLabel: string;
  universeName: string;
  universeSanskrit: string;
  accentHex: string;
  symbolKey: DeitySymbolKey;
  symbols: string[];
  vahana: string;
  mantraDevanagari: string;
  mantraRoman: string;
  shortSummary: string;
  firstMention: string;
  aliases: string[];
  linkedScriptureIds: string[];
  chapters: Array<{ number: number; title: string; focus: string }>;
}

export interface DeityChapterStory {
  chapterNumber: number;
  title: string;
  sourceRef: string;
  story: string;
  keyLesson: string;
}

export interface DeityProfileData {
  deityId: string;
  name: string;
  sanskritName: string;
  universeName: string;
  universeDescription: string;
  originSummary: string;
  symbolMeanings: Array<{ symbol: string; meaning: string }>;
  vedicReferences: Array<{ text: string; reference: string; insight: string }>;
  chapters: DeityChapterStory[];
  mantraDetail: ShlokaEntry;
  festivalsAndPlaces: Array<{ name: string; detail: string }>;
  connectedScriptures: Array<{ id?: string; title: string; reason: string }>;
}

export type StorySceneMood =
  | 'cosmic'
  | 'battle'
  | 'devotion'
  | 'forest'
  | 'ocean'
  | 'wisdom'
  | 'palace'
  | 'storm';

export type StoryVisualMotif =
  | 'yantra'
  | 'arrows'
  | 'lotus'
  | 'waves'
  | 'flame'
  | 'stars'
  | 'pillars'
  | 'lightning'
  | 'sun'
  | 'moon'
  | 'chakra'
  | 'trishul';

export type StorySetting =
  | 'kurukshetra'
  | 'ayodhya'
  | 'kailash'
  | 'vaikuntha'
  | 'forest'
  | 'ocean'
  | 'sky'
  | 'palace'
  | 'temple'
  | 'hermitage';

export type StoryAction =
  | 'dialogue'
  | 'blessing'
  | 'battle'
  | 'journey'
  | 'meditation'
  | 'creation'
  | 'celebration'
  | 'teaching'
  | 'miracle';

export type StoryCharacterArchetype =
  | 'krishna'
  | 'arjuna'
  | 'rama'
  | 'sita'
  | 'hanuman'
  | 'shiva'
  | 'vishnu'
  | 'ganesha'
  | 'devi'
  | 'brahma'
  | 'surya'
  | 'indra'
  | 'agni'
  | 'rishi'
  | 'devotee'
  | 'demon'
  | 'none';

export interface StoryScene {
  sceneNumber: number;
  chapterLabel: string;
  title: string;
  narration: string;
  subtitle: string;
  mood: StorySceneMood;
  visualMotif: StoryVisualMotif;
  setting?: StorySetting;
  action?: StoryAction;
  leftChar?: StoryCharacterArchetype;
  leftLabel?: string;
  rightChar?: StoryCharacterArchetype;
  rightLabel?: string;
  speechLine?: string;
  palette: {
    primary: string;
    secondary: string;
    bg: string;
  };
  keyTakeaway: string;
  durationSec: number;
  shlokaSnippet?: string;
}

export interface StoryStoryboard {
  subjectKind: 'scripture' | 'deity' | 'compare';
  subjectId: string;
  title: string;
  sanskritTitle: string;
  tagline: string;
  accentHex: string;
  openingQuote: string;
  closingMoral: string;
  isOfflineBuiltIn?: boolean;
  scenes: StoryScene[];
}
