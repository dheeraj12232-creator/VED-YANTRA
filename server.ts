import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta client for Gemini 3.8 TTS narration
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const MODEL_NAME = 'gemini-3.5-flash-lite';
const TTS_MODEL_NAME = 'gemini-3.8-flash-lite-tts';

const MAX_TTS_CACHE = 80;
const ttsCache = new Map<string, { data: string; mimeType: string }>();

function getCachedTts(key: string): { data: string; mimeType: string } | undefined {
  const hit = ttsCache.get(key);
  if (!hit) return undefined;
  ttsCache.delete(key);
  ttsCache.set(key, hit);
  return hit;
}

function setCachedTts(key: string, value: { data: string; mimeType: string }): void {
  if (ttsCache.size >= MAX_TTS_CACHE) {
    const oldest = ttsCache.keys().next().value;
    if (oldest !== undefined) ttsCache.delete(oldest);
  }
  ttsCache.set(key, value);
}

const MAX_CACHE_ENTRIES = 200;
const responseCache = new Map<string, Record<string, unknown>>();

function getCached(key: string): Record<string, unknown> | undefined {
  const hit = responseCache.get(key);
  if (!hit) return undefined;
  // Refresh LRU ordering
  responseCache.delete(key);
  responseCache.set(key, hit);
  return hit;
}

function setCached(key: string, value: Record<string, unknown>): void {
  if (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = responseCache.keys().next().value;
    if (oldest !== undefined) responseCache.delete(oldest);
  }
  responseCache.set(key, value);
}

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use((_req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self)');
  next();
});

function requireApiKey(res: express.Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error:
        'The archive connection is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets.',
    });
    return false;
  }
  return true;
}

function parseModelJson<T>(rawText: string | undefined, fallbackError: string): T {
  const cleaned = (rawText || '').trim();
  if (!cleaned) {
    throw new Error(fallbackError);
  }
  // Strip accidental code fences if returned
  const unfenced = cleaned
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(unfenced) as T;
}

function sendGeminiError(res: express.Response, err: unknown, fallbackMessage: string): void {
  const message = err instanceof Error ? err.message : String(err);
  const statusHint = /429|RESOURCE_EXHAUSTED/i.test(message)
    ? 429
    : /403|PERMISSION_DENIED|API_KEY_INVALID/i.test(message)
      ? 403
      : 500;
  const userMessage =
    statusHint === 429
      ? 'Daily free-tier request limit reached. Please wait and try again later, or add a billing-enabled API key in Settings > Secrets for higher limits.'
      : statusHint === 403
        ? 'The archive API key could not be authorized. Please check Settings > Secrets.'
        : fallbackMessage;
  res.status(statusHint).json({ error: userMessage, detail: message });
}

const INSPECT_SCHEMA = {
  type: 'object',
  properties: {
    scriptureId: { type: 'string' },
    title: { type: 'string' },
    sanskritTitle: { type: 'string' },
    eraOrLineage: { type: 'string' },
    mode: { type: 'string' },
    focusSection: { type: 'string' },
    summary: { type: 'string' },
    structuralBreakdown: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          detail: { type: 'string' },
        },
        required: ['label', 'detail'],
      },
    },
    coreTeachings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          explanation: { type: 'string' },
        },
        required: ['title', 'explanation'],
      },
    },
    shlokas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          reference: { type: 'string' },
          devanagari: { type: 'string' },
          transliteration: { type: 'string' },
          wordByWord: { type: 'string' },
          englishMeaning: { type: 'string' },
          hindiMeaning: { type: 'string' },
        },
        required: [
          'reference',
          'devanagari',
          'transliteration',
          'wordByWord',
          'englishMeaning',
          'hindiMeaning',
        ],
      },
    },
    keyFiguresAndDeities: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          role: { type: 'string' },
        },
        required: ['name', 'role'],
      },
    },
    relatedConcepts: {
      type: 'array',
      items: { type: 'string' },
    },
    crossReferences: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['title', 'reason'],
      },
    },
    practicalInsight: { type: 'string' },
  },
  required: [
    'scriptureId',
    'title',
    'sanskritTitle',
    'eraOrLineage',
    'mode',
    'summary',
    'structuralBreakdown',
    'coreTeachings',
    'shlokas',
    'keyFiguresAndDeities',
    'relatedConcepts',
    'crossReferences',
    'practicalInsight',
  ],
};

const ASK_SCHEMA = {
  type: 'object',
  properties: {
    query: { type: 'string' },
    headline: { type: 'string' },
    answer: { type: 'string' },
    keyTakeaways: {
      type: 'array',
      items: { type: 'string' },
    },
    citations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          reference: { type: 'string' },
          insight: { type: 'string' },
        },
        required: ['text', 'reference', 'insight'],
      },
    },
    featuredShloka: {
      type: 'object',
      properties: {
        reference: { type: 'string' },
        devanagari: { type: 'string' },
        transliteration: { type: 'string' },
        wordByWord: { type: 'string' },
        englishMeaning: { type: 'string' },
        hindiMeaning: { type: 'string' },
      },
      required: [
        'reference',
        'devanagari',
        'transliteration',
        'wordByWord',
        'englishMeaning',
        'hindiMeaning',
      ],
    },
    relatedScriptureIds: {
      type: 'array',
      items: { type: 'string' },
    },
    followUpQuestions: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: [
    'query',
    'headline',
    'answer',
    'keyTakeaways',
    'citations',
    'relatedScriptureIds',
    'followUpQuestions',
  ],
};

const COMPARE_SCHEMA = {
  type: 'object',
  properties: {
    leftTitle: { type: 'string' },
    rightTitle: { type: 'string' },
    synthesis: { type: 'string' },
    sharedFoundations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          theme: { type: 'string' },
          explanation: { type: 'string' },
        },
        required: ['theme', 'explanation'],
      },
    },
    keyDifferences: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          aspect: { type: 'string' },
          left: { type: 'string' },
          right: { type: 'string' },
        },
        required: ['aspect', 'left', 'right'],
      },
    },
    recommendedReadings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          section: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['text', 'section', 'reason'],
      },
    },
    closingInsight: { type: 'string' },
  },
  required: [
    'leftTitle',
    'rightTitle',
    'synthesis',
    'sharedFoundations',
    'keyDifferences',
    'recommendedReadings',
    'closingInsight',
  ],
};

const KNOWN_IDS_LIST =
  'rigveda, yajurveda, samaveda, atharvaveda, isha, kena, katha, prashna, mundaka, mandukya, taittiriya, aitareya, chandogya, brihadaranyaka, shvetashvatara, ramayana, mahabharata, bhagavad-gita, yoga-vasistha, vishnu-purana, bhagavata-purana, narada-purana, garuda-purana, padma-purana, varaha-purana, brahma-purana, brahmanda-purana, brahmavaivarta-purana, markandeya-purana, bhavishya-purana, vamana-purana, matsya-purana, kurma-purana, linga-purana, shiva-purana, skanda-purana, agni-purana, yoga-sutras, brahma-sutras, sankhya-karika, ashtavakra-gita, devi-mahatmya, hatha-yoga-pradipika, ramcharitmanas, vivekachudamani, manusmriti, arthashastra, charaka-samhita, sushruta-samhita, natyashastra, tirukkural';

function getLanguageInstruction(rawLang: unknown): { code: string; rule: string } {
  const code = String(rawLang || 'english').toLowerCase();
  if (code === 'hinglish') {
    return {
      code: 'hinglish',
      rule: [
        'LANGUAGE & TONE: Write all explanations, summaries, teachings, differences, insights, and follow-up questions in natural, easy-to-read HINGLISH (everyday Hindi mixed with simple English, written in English/Roman letters — for example: "Bhagavad Gita mein Krishna ji Arjuna ko samjhate hain ki apna karma imaandari se karo, bina result ki chinta kiye.").',
        'Keep original Sanskrit shlokas in authentic Devanagari inside "devanagari", accurate Roman transliteration inside "transliteration", simple English meaning inside "englishMeaning", and simple Hindi (Devanagari) meaning inside "hindiMeaning".',
        'Always understand user inputs written in English, Devanagari Hindi, OR Hinglish (like "gita ka matlab", "shiv puran kya hai", "chapter 2 samjhao").',
      ].join(' '),
    };
  }
  if (code === 'hindi') {
    return {
      code: 'hindi',
      rule: [
        'LANGUAGE & TONE: Write all explanations, summaries, teachings, differences, insights, and follow-up questions in simple, clear, everyday Hindi (सरल हिन्दी) in Devanagari script so any Indian reader can understand easily. Avoid overly difficult pure-Sanskritized words where simple Hindi words are clearer.',
        'Keep original Sanskrit shlokas in authentic Devanagari inside "devanagari", Roman transliteration inside "transliteration", clear English meaning inside "englishMeaning", and simple Hindi meaning inside "hindiMeaning".',
        'Always understand user inputs written in English, Devanagari Hindi, OR Hinglish.',
      ].join(' '),
    };
  }
  return {
    code: 'english',
    rule: [
      'LANGUAGE & TONE: Write in warm, simple, clear Indian English that any everyday reader in India can understand right away. Avoid heavy academic jargon—whenever you use a Sanskrit word (like Dharma, Atman, Moksha, Rta, Prakriti), briefly explain it in plain everyday English in brackets.',
      'Always understand user inputs written in English, Devanagari Hindi, OR Hinglish (mixed English-Hindi written in English letters, like "Shiv Puran kya hai", "Gita ch 2 shloka 47 ka matlab", "upnishad aur puran mein kya farak hai").',
      'Keep original Sanskrit shlokas in Devanagari inside "devanagari", Roman transliteration inside "transliteration", simple English meaning inside "englishMeaning", and simple Hindi meaning in Devanagari inside "hindiMeaning".',
    ].join(' '),
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, model: MODEL_NAME });
});

app.post('/api/scripture/inspect', async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const body = req.body ?? {};
    const title = String(body.title || '').trim().slice(0, 140);
    const scriptureId = String(body.scriptureId || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(0, 80);
    const mode = String(body.mode || 'overview').trim();
    const focusSection = String(body.focusSection || '').trim().slice(0, 200);
    const lang = getLanguageInstruction(body.language);

    if (!title) {
      res.status(400).json({ error: 'Please provide a scripture name to open.' });
      return;
    }

    const cacheKey = `inspect::${scriptureId}::${title.toLowerCase()}::${mode}::${lang.code}::${focusSection.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const modeInstruction =
      mode === 'verses'
        ? 'Focus heavily on 2 to 3 famous, authentic original Sanskrit shlokas/mantras with exact Devanagari, accurate Roman transliteration, simple word-by-word meaning, easy English meaning, and easy Hindi meaning.'
        : mode === 'philosophy'
          ? 'Explain the core life lessons, spiritual ideas, dharma, liberation (moksha), and different Indian viewpoints (like Advaita, Bhakti, Yoga) in simple everyday language.'
          : mode === 'deities'
            ? 'Focus on the main deities, rishis (sages), speakers, listeners, their simple symbolic meaning, and relationships.'
            : mode === 'story'
              ? 'Focus on the main story, who is speaking to whom, chapters/kandas/parvas, and memorable events.'
              : 'Give a clear, friendly guide covering overview, chapters/structure, key life teachings, 1–2 authentic Sanskrit verses with simple English & Hindi meanings, main figures, and connected scriptures.';

    const prompt = [
      `Create a clear, respectful, easy-to-understand guide for the scripture or grantha: "${title}".`,
      focusSection ? `The user specifically asked about: "${focusSection}" (understand this whether written in English, Hindi, or mixed Hinglish).` : '',
      `Tab mode: ${mode}. ${modeInstruction}`,
      lang.rule,
      `Return valid JSON matching the requested schema.`,
      `Keep points crisp, warm, and practical for everyday Indian readers (no dry academic jargon).`,
      `Include 3-5 structuralBreakdown items, 3-4 coreTeachings items, ${mode === 'verses' ? '2-3' : '1-2'} authentic Sanskrit shlokas (with genuine Devanagari, accurate Roman transliteration, simple wordByWord meaning, plain English meaning, and simple Hindi meaning in Devanagari), 3-5 keyFiguresAndDeities, 4-6 relatedConcepts, and 3-4 crossReferences.`,
      `When a cross-referenced text matches one of these catalog IDs, include its exact "id": ${KNOWN_IDS_LIST}.`,
      `Never invent fake verse numbers. If a text is Tamil/Awadhi/Pali/Prakrit (like Tirukkural or Ramcharitmanas), provide its authentic original verse and explain clearly.`,
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      system_instruction: `You are a warm, knowledgeable Indian scripture guide helping everyday readers understand the Vedas, Upanishads, Puranas, Itihasas, Darshanas, Sutras, and classical Granthas. You fluently understand English, Devanagari Hindi, and Hinglish (mixed Hindi + English typed in Roman letters). ${lang.rule} Respond strictly in JSON conforming to the schema.`,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: INSPECT_SCHEMA,
      },
      store: false,
    });

    const data = parseModelJson<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse scripture guide response.'
    );
    data.scriptureId = scriptureId;
    data.mode = mode;
    if (focusSection) {
      data.focusSection = focusSection;
    }
    setCached(cacheKey, data);
    res.json(data);
  } catch (err) {
    sendGeminiError(res, err, 'Failed to load scripture details. Please try again.');
  }
});

app.post('/api/scripture/ask', async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const query = String(req.body?.query || '').trim().slice(0, 600);
    const lang = getLanguageInstruction(req.body?.language);
    if (!query) {
      res.status(400).json({ error: 'Please type a question in English, Hinglish, or Hindi.' });
      return;
    }

    const cacheKey = `ask::${lang.code}::${query.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const prompt = [
      `Answer this question from a reader exploring Vedas, Upanishads, Puranas, Itihasas, and Granthas (the question may be in English, Hindi, or mixed Hinglish):`,
      `"${query}"`,
      lang.rule,
      `Write a clear, warm, practical answer (2–3 short paragraphs max in "answer"), 3–4 simple "keyTakeaways", 3–4 helpful "citations" (referencing text, chapter/mandala/skandha/verse where known), an optional "featuredShloka" if directly relevant (with accurate Devanagari, Roman transliteration, simple wordByWord, easy English meaning, and easy Hindi meaning), 2–4 "relatedScriptureIds" chosen strictly from this catalog list: [${KNOWN_IDS_LIST}], and 3 friendly "followUpQuestions" in the same output language.`,
      `Return valid JSON matching the schema.`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      system_instruction: `You are a friendly, accurate, non-sectarian guide to Indian scriptures—Vedas, Upanishads, Puranas, Itihasas, and Granthas. You effortlessly understand English, Hindi (Devanagari), and Hinglish (mixed English-Hindi like "Gita ka matlab" or "Shiv Puran ke 12 Jyotirlinga"). Never fabricate verse numbers. ${lang.rule} Respond strictly in JSON.`,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ASK_SCHEMA,
      },
      store: false,
    });

    const data = parseModelJson<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse answer.'
    );
    data.query = query;
    setCached(cacheKey, data);
    res.json(data);
  } catch (err) {
    sendGeminiError(res, err, 'Failed to get an answer right now. Please try again.');
  }
});

app.post('/api/scripture/compare', async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const leftTitle = String(req.body?.leftTitle || '').trim().slice(0, 140);
    const rightTitle = String(req.body?.rightTitle || '').trim().slice(0, 140);
    const focusTheme = String(req.body?.focusTheme || '').trim().slice(0, 200);
    const lang = getLanguageInstruction(req.body?.language);

    if (!leftTitle || !rightTitle) {
      res.status(400).json({ error: 'Please choose two scriptures or topics to compare.' });
      return;
    }

    const cacheKey = `compare::${lang.code}::${leftTitle.toLowerCase()}::${rightTitle.toLowerCase()}::${focusTheme.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const prompt = [
      `Compare "${leftTitle}" and "${rightTitle}" across Indian tradition (understand names even if typed in Hinglish/Hindi like "Ramayan", "Geeta", "Shiv Puran", "Ved").`,
      focusTheme ? `Focus especially on: "${focusTheme}".` : '',
      lang.rule,
      `Include a simple clear synthesis, 3–4 sharedFoundations, 4–5 balanced keyDifferences (with concrete "left" and "right" explanations), 3–4 recommendedReadings, and a warm closingInsight.`,
      `Return valid JSON matching the schema.`,
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      system_instruction: `You are a warm, balanced Indian scripture guide comparing Vedas, Upanishads, Puranas, Itihasas, and Granthas. You understand English, Hindi, and Hinglish smoothly and explain clearly without ranking one text as inferior. ${lang.rule} Respond strictly in JSON.`,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: COMPARE_SCHEMA,
      },
      store: false,
    });

    const data = parseModelJson<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse comparison response.'
    );
    data.leftTitle = leftTitle;
    data.rightTitle = rightTitle;
    setCached(cacheKey, data);
    res.json(data);
  } catch (err) {
    sendGeminiError(res, err, 'Failed to compare these scriptures. Please try again.');
  }
});

const DEITY_PROFILE_SCHEMA = {
  type: 'object',
  properties: {
    deityId: { type: 'string' },
    name: { type: 'string' },
    sanskritName: { type: 'string' },
    universeName: { type: 'string' },
    universeDescription: { type: 'string' },
    originSummary: { type: 'string' },
    symbolMeanings: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          symbol: { type: 'string' },
          meaning: { type: 'string' },
        },
        required: ['symbol', 'meaning'],
      },
    },
    vedicReferences: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          reference: { type: 'string' },
          insight: { type: 'string' },
        },
        required: ['text', 'reference', 'insight'],
      },
    },
    chapters: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          chapterNumber: { type: 'integer' },
          title: { type: 'string' },
          sourceRef: { type: 'string' },
          story: { type: 'string' },
          keyLesson: { type: 'string' },
        },
        required: ['chapterNumber', 'title', 'sourceRef', 'story', 'keyLesson'],
      },
    },
    mantraDetail: {
      type: 'object',
      properties: {
        reference: { type: 'string' },
        devanagari: { type: 'string' },
        transliteration: { type: 'string' },
        wordByWord: { type: 'string' },
        englishMeaning: { type: 'string' },
        hindiMeaning: { type: 'string' },
      },
      required: [
        'reference',
        'devanagari',
        'transliteration',
        'wordByWord',
        'englishMeaning',
        'hindiMeaning',
      ],
    },
    festivalsAndPlaces: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          detail: { type: 'string' },
        },
        required: ['name', 'detail'],
      },
    },
    connectedScriptures: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['title', 'reason'],
      },
    },
  },
  required: [
    'deityId',
    'name',
    'sanskritName',
    'universeName',
    'universeDescription',
    'originSummary',
    'symbolMeanings',
    'vedicReferences',
    'chapters',
    'mantraDetail',
    'festivalsAndPlaces',
    'connectedScriptures',
  ],
};

app.post('/api/deity/profile', async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const body = req.body ?? {};
    const name = String(body.name || '').trim().slice(0, 100);
    const deityId = String(body.deityId || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(0, 80);
    const sanskrit = String(body.sanskrit || '').trim().slice(0, 60);
    const universeName = String(body.universeName || '').trim().slice(0, 100);
    const symbols = Array.isArray(body.symbols) ? body.symbols.map(String).slice(0, 8) : [];
    const chapterTopics: string[] = Array.isArray(body.chapterTopics)
      ? body.chapterTopics.map((item: unknown) => String(item)).slice(0, 6)
      : [];
    const focusStory = String(body.focusStory || '').trim().slice(0, 220);
    const lang = getLanguageInstruction(body.language);

    if (!name) {
      res.status(400).json({ error: 'Please choose or enter a deity name.' });
      return;
    }

    const cacheKey = `deity::${deityId}::${lang.code}::${focusStory.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const prompt = [
      `Create a complete, respectful, easy-to-understand profile & Universe guide for the deity: "${name}"${sanskrit ? ` (${sanskrit})` : ''}.`,
      universeName ? `Traditional Universe / Loka: "${universeName}".` : '',
      symbols.length > 0 ? `Key sacred symbols to explain: ${symbols.join(', ')}.` : '',
      chapterTopics.length > 0 && !focusStory
        ? `Organize the chapter-wise stories around these chapters (vivid storytelling, 1–2 engaging paragraphs each, plus a practical life lesson): ${chapterTopics.map((t: string, i: number) => `Ch ${i + 1}: ${t}`).join(' | ')}.`
        : 'Create 4 to 5 well-ordered chapter-wise stories tracing this deity from earliest Vedic/scriptural origin through key episodes and teachings.',
      focusStory
        ? `The user specifically asked for this story/chapter/question (understand English, Hindi, or Hinglish): "${focusStory}". Make Chapter 1 directly tell this requested story in rich clear detail, followed by 2–3 closely connected chapters.`
        : '',
      lang.rule,
      `Include 4–5 symbolMeanings explaining what each sacred symbol/vahana means in everyday life, 3 vedicReferences showing where this deity appears in Vedas/Upanishads/Puranas, an authentic mantraDetail (with Devanagari, Roman transliteration, simple wordByWord meaning, easy English meaning, and easy Hindi meaning), 3–4 festivalsAndPlaces, and 3–4 connectedScriptures (matching catalog IDs from [${KNOWN_IDS_LIST}] whenever applicable).`,
      `Never invent fake verse numbers. Return valid JSON matching the schema.`,
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      system_instruction: `You are a warm, respectful Indian scripture storyteller and guide. You explain Hindu/Vedic deities, their sacred symbols, their cosmic universes (lokas), their Vedic roots, and chapter-wise stories clearly for everyday Indian readers. You fluently understand English, Devanagari Hindi, and Hinglish. ${lang.rule} Respond strictly in JSON conforming to the schema.`,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: DEITY_PROFILE_SCHEMA,
      },
      store: false,
    });

    const data = parseModelJson<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse deity profile response.'
    );
    data.deityId = deityId;
    setCached(cacheKey, data);
    res.json(data);
  } catch (err) {
    sendGeminiError(res, err, 'Failed to load this deity profile. Please try again.');
  }
});

const STORY_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    sanskritTitle: { type: 'string' },
    tagline: { type: 'string' },
    accentHex: { type: 'string' },
    openingQuote: { type: 'string' },
    closingMoral: { type: 'string' },
    scenes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          sceneNumber: { type: 'integer' },
          chapterLabel: { type: 'string' },
          title: { type: 'string' },
          narration: { type: 'string' },
          subtitle: { type: 'string' },
          mood: {
            type: 'string',
            enum: ['cosmic', 'battle', 'devotion', 'forest', 'ocean', 'wisdom', 'palace', 'storm'],
          },
          visualMotif: {
            type: 'string',
            enum: [
              'yantra',
              'arrows',
              'lotus',
              'waves',
              'flame',
              'stars',
              'pillars',
              'lightning',
              'sun',
              'moon',
              'chakra',
              'trishul',
            ],
          },
          setting: {
            type: 'string',
            enum: [
              'kurukshetra',
              'ayodhya',
              'kailash',
              'vaikuntha',
              'forest',
              'ocean',
              'sky',
              'palace',
              'temple',
              'hermitage',
            ],
          },
          action: {
            type: 'string',
            enum: [
              'dialogue',
              'blessing',
              'battle',
              'journey',
              'meditation',
              'creation',
              'celebration',
              'teaching',
              'miracle',
            ],
          },
          leftChar: {
            type: 'string',
            enum: [
              'krishna',
              'arjuna',
              'rama',
              'sita',
              'hanuman',
              'shiva',
              'vishnu',
              'ganesha',
              'devi',
              'brahma',
              'surya',
              'indra',
              'agni',
              'rishi',
              'devotee',
              'demon',
              'none',
            ],
          },
          leftLabel: { type: 'string' },
          rightChar: {
            type: 'string',
            enum: [
              'krishna',
              'arjuna',
              'rama',
              'sita',
              'hanuman',
              'shiva',
              'vishnu',
              'ganesha',
              'devi',
              'brahma',
              'surya',
              'indra',
              'agni',
              'rishi',
              'devotee',
              'demon',
              'none',
            ],
          },
          rightLabel: { type: 'string' },
          speechLine: { type: 'string' },
          palette: {
            type: 'object',
            properties: {
              primary: { type: 'string' },
              secondary: { type: 'string' },
              bg: { type: 'string' },
            },
            required: ['primary', 'secondary', 'bg'],
          },
          keyTakeaway: { type: 'string' },
          durationSec: { type: 'integer' },
          shlokaSnippet: { type: 'string' },
        },
        required: [
          'sceneNumber',
          'chapterLabel',
          'title',
          'narration',
          'subtitle',
          'mood',
          'visualMotif',
          'setting',
          'action',
          'leftChar',
          'rightChar',
          'palette',
          'keyTakeaway',
          'durationSec',
        ],
      },
    },
  },
  required: [
    'title',
    'sanskritTitle',
    'tagline',
    'accentHex',
    'openingQuote',
    'closingMoral',
    'scenes',
  ],
};

const VIDEO_LANG_NAMES: Record<string, string> = {
  sanskrit: 'simple, graceful Sanskrit (संस्कृतम् in Devanagari script)',
  bengali: 'everyday Bengali (বাংলা in Bengali script)',
  marathi: 'everyday Marathi (मराठी in Devanagari script)',
  tamil: 'everyday Tamil (தமிழ் in Tamil script)',
  telugu: 'everyday Telugu (తెలుగు in Telugu script)',
  gujarati: 'everyday Gujarati (ગુજરાતી in Gujarati script)',
  kannada: 'everyday Kannada (ಕನ್ನಡ in Kannada script)',
  malayalam: 'everyday Malayalam (മലയാളം in Malayalam script)',
  punjabi: 'everyday Punjabi (ਪੰਜਾਬੀ in Gurmukhi script)',
};

function getVideoLanguageInstruction(rawLang: unknown): { code: string; rule: string } {
  const code = String(rawLang || 'english').toLowerCase();
  if (VIDEO_LANG_NAMES[code]) {
    return {
      code,
      rule: `LANGUAGE & TONE: Write ALL story titles, chapterLabel, narration, subtitle, speechLine, keyTakeaway, tagline, and closingMoral in ${VIDEO_LANG_NAMES[code]} so any native reader/listener understands easily. Keep shlokaSnippet in authentic Devanagari Sanskrit.`,
    };
  }
  return getLanguageInstruction(code);
}

app.post('/api/story/storyboard', async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const body = req.body ?? {};
    const subjectKind = body.subjectKind === 'compare' ? 'compare' : 'scripture';
    const title = String(body.title || '').trim().slice(0, 140);
    const subjectId = String(body.subjectId || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')).slice(0, 100);
    const sanskrit = String(body.sanskrit || '').trim().slice(0, 80);
    const focusTopic = String(body.focusTopic || '').trim().slice(0, 220);
    const accentHex = /^#[0-9a-fA-F]{6}$/.test(String(body.accentHex || ''))
      ? String(body.accentHex)
      : '#E8B04B';
    const lang = getVideoLanguageInstruction(body.videoLanguage || body.language);

    if (!title) {
      res.status(400).json({ error: 'Please provide a Veda or scripture name for the story.' });
      return;
    }

    const cacheKey = `story::${subjectKind}::${subjectId}::${lang.code}::${focusTopic.toLowerCase()}`;
    const cached = getCached(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const kindDesc =
      subjectKind === 'compare'
        ? `the dialogue and meeting point between "${title}" — visually showing how both scriptures began, where they diverge, and where they unite in one truth`
        : `the Veda/scripture/book "${title}"${sanskrit ? ` (${sanskrit})` : ''} — telling the complete journey from opening setting, central question or conflict, key turning points, revelation/climax, resolution, and everyday meaning`;

    const prompt = [
      `Create a gripping, family-friendly 6-scene 2D CARTOON animated story explaining ${kindDesc}.`,
      focusTopic
        ? `The viewer specifically wants this story episode/focus (understand English, Hindi, Hinglish, or any Indian language): "${focusTopic}". Make all 6 scenes tell what actually happened in this story smoothly from beginning to end.`
        : '',
      lang.rule,
      `For EACH scene, act as a cartoon director:`,
      `- Choose the best painted backdrop "setting" (kurukshetra, ayodhya, kailash, vaikuntha, forest, ocean, sky, palace, temple, hermitage).`,
      `- Choose the animated "action" showing what happens (dialogue, blessing, battle, journey, meditation, creation, celebration, teaching, miracle).`,
      `- Pick the two cartoon characters on screen ("leftChar", "rightChar") and short labels ("leftLabel", "rightLabel").`,
      `- Write a short punchy comic bubble line ("speechLine", max 6 words) spoken by the left character in the requested language!`,
      `- Write "narration" like a warm cartoon storyteller speaking aloud (2–3 crisp sentences per scene).`,
      `- Write "subtitle" as 1 punchy line (max 14 words).`,
      `- Set "durationSec" between 8 and 10 seconds per scene. Include an authentic short Devanagari "shlokaSnippet" only when fitting.`,
      `Return strictly valid JSON matching the schema with exactly 6 scenes ordered 1 through 6.`,
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      system_instruction: `You are a master Indian mythology and scripture documentary filmmaker creating short animated visual stories for everyday readers. You understand English, Hindi (Devanagari), and Hinglish effortlessly. ${lang.rule} Keep scenes respectful, accurate, emotionally vivid, and strictly valid JSON.`,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: STORY_SCHEMA,
      },
      store: false,
    });

    const data = parseModelJson<Record<string, unknown>>(
      interaction.output_text,
      'Could not parse animated story script.'
    );
    data.subjectKind = subjectKind;
    data.subjectId = subjectId;
    if (!data.accentHex) data.accentHex = accentHex;
    setCached(cacheKey, data);
    res.json(data);
  } catch (err) {
    sendGeminiError(res, err, 'Failed to generate this animated story. Please try again.');
  }
});

// Natural storytelling voice-over (unary WAV via gemini-3.8-flash-lite-tts)
app.post('/api/story/tts', async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const text = String(req.body?.text || '').trim().slice(0, 650);
    const language = String(req.body?.language || 'en-IN').trim().slice(0, 16);
    if (!text) {
      res.status(400).json({ error: 'Missing narration text.' });
      return;
    }

    const cacheKey = `tts::${language}::${text}`;
    const cached = getCachedTts(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: TTS_MODEL_NAME,
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Warm, gentle Indian storyteller reading an inspiring animated tale clearly for families and learners.',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language,
            voice: 'Kore',
          },
        ],
      } as Record<string, unknown>,
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'Voice service returned empty audio.' });
      return;
    }

    const payload = { data: audio.data, mimeType: audio.mime_type || 'audio/wav' };
    setCachedTts(cacheKey, payload);
    res.json(payload);
  } catch (err) {
    sendGeminiError(res, err, 'Natural voice is unavailable right now.');
  }
});

// ── Yantra AI (Voice + Live Google Search Grounded Assistant) ──
const JARVIS_MODEL = 'gemini-helium';

const JARVIS_TOOLS = [
  { type: 'google_search' as const },
  {
    type: 'function' as const,
    name: 'control_orbit',
    description:
      'Control the 3D holographic Ved Yantra orbit in the Explore view (rotate, tilt, zoom, expand/collapse layers, scan pulse, blueprint wireframe mode, pause/resume rotation, reset view, or filter a layer).',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: [
            'rotate_left',
            'rotate_right',
            'tilt_up',
            'tilt_down',
            'zoom_in',
            'zoom_out',
            'expand',
            'collapse',
            'blueprint_on',
            'blueprint_off',
            'scan',
            'pause',
            'resume',
            'reset',
            'top_view',
            'hand_cam_on',
            'hand_cam_off',
            'ambient_on',
            'ambient_off',
            'daily_shloka',
            'mute',
            'unmute',
            'open_search',
            'close_overlays',
          ],
          description: 'The camera, hologram, audio, camera hand-control, or overlay action to perform immediately.',
        },
        layer: {
          type: 'string',
          enum: ['all', 'vedas', 'upanishads', 'itihasas', 'puranas', 'granthas'],
          description: 'Optional scripture layer filter to highlight.',
        },
      },
      required: ['action'],
    },
  },
  {
    type: 'function' as const,
    name: 'open_scripture',
    description: 'Open any Veda, Upanishad, Purana, Itihasa, or Grantha node in the 3D observatory and its guide drawer.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Scripture title or id (e.g. "Bhagavad Gita", "Rigveda", "Shiva Purana").',
        },
      },
      required: ['query'],
    },
  },
  {
    type: 'function' as const,
    name: 'open_deity',
    description: 'Open a deity profile and cosmic universe in the Gods section.',
    parameters: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Deity name (e.g. "Shiva", "Krishna", "Hanuman", "Ganesha", "Durga").',
        },
      },
      required: ['name'],
    },
  },
  {
    type: 'function' as const,
    name: 'play_story',
    description: 'Launch the automated animated cartoon Story Video for a Veda, scripture/book, or epic.',
    parameters: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'Book or Veda title (e.g. "Ramayana", "Bhagavad Gita", "Rigveda", "Mahabharata").',
        },
        focusTopic: {
          type: 'string',
          description: 'Optional specific chapter or episode inside that book.',
        },
      },
      required: ['title'],
    },
  },
  {
    type: 'function' as const,
    name: 'navigate_view',
    description: 'Switch the active section inside Ved Yantra.',
    parameters: {
      type: 'object',
      properties: {
        view: {
          type: 'string',
          enum: ['observatory', 'timeline', 'gods', 'canon', 'compare', 'saved'],
        },
      },
      required: ['view'],
    },
  },
  {
    type: 'function' as const,
    name: 'compare_scriptures',
    description: 'Open the Compare view to compare two scriptures or books side by side.',
    parameters: {
      type: 'object',
      properties: {
        left: { type: 'string', description: 'First scripture title.' },
        right: { type: 'string', description: 'Second scripture title.' },
      },
      required: ['left', 'right'],
    },
  },
];

interface JarvisActionPayload {
  type:
    | 'control_orbit'
    | 'open_scripture'
    | 'open_deity'
    | 'play_story'
    | 'navigate_view'
    | 'compare_scriptures';
  args: Record<string, unknown>;
}

function extractUrlCitations(steps: Array<Record<string, unknown>>): Array<{ url: string; title?: string }> {
  const seen = new Set<string>();
  const out: Array<{ url: string; title?: string }> = [];
  for (const step of steps) {
    if (step.type === 'model_output' && Array.isArray(step.content)) {
      for (const block of step.content as Array<Record<string, unknown>>) {
        if (block.type === 'text' && Array.isArray(block.annotations)) {
          for (const ann of block.annotations as Array<Record<string, unknown>>) {
            if (ann.type === 'url_citation' && typeof ann.url === 'string' && !seen.has(ann.url)) {
              seen.add(ann.url);
              out.push({
                url: ann.url,
                title: typeof ann.title === 'string' && ann.title.trim() ? ann.title.trim() : undefined,
              });
            }
          }
        }
      }
    }
  }
  return out.slice(0, 6);
}

app.post('/api/assistant/jarvis', async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const body = req.body ?? {};
    const message = String(body.message || '').trim().slice(0, 800);
    const activeView = String(body.activeView || 'observatory').slice(0, 40);
    const selectedTitle = String(body.selectedTitle || '').slice(0, 120);
    const rawHistory = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const lang = getLanguageInstruction(body.language);

    if (!message) {
      res.status(400).json({ error: 'Please type or speak a question or command.' });
      return;
    }

    const historyLines = rawHistory
      .map((item: { role?: string; text?: string }) => {
        const who = item?.role === 'assistant' ? 'Assistant' : 'User';
        const txt = String(item?.text || '').trim().slice(0, 260);
        return txt ? `${who}: ${txt}` : '';
      })
      .filter(Boolean)
      .join('\n');

    const contextHeader = [
      `Current view: ${activeView}.`,
      selectedTitle ? `Currently viewing: ${selectedTitle}.` : '',
      historyLines ? `Recent conversation:\n${historyLines}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const fullInput = contextHeader ? `${contextHeader}\n\nUser now says: ${message}` : message;

    const systemInstruction = [
      'You are Yantra AI, a warm, super-clear, sharp holographic assistant connected live to the internet inside Ved Yantra.',
      'You have live Google Search enabled — ALWAYS use Google Search when the user asks about current events, news, weather, sports, dates, science, tech, history, locations, people, or any factual/verification question so your answer is accurate and up to date.',
      'Keep answers simple, friendly, easy to understand, and concise (2–4 clear sentences or short bullets — because your answer is also read aloud!).',
      'Whenever the user asks to control the 3D orbit (rotate, tilt, zoom, expand, collapse, scan, blueprint, pause, resume, reset, top view, filter layer), turn Hand Cam on/off, toggle Om ambient sound, mute/unmute, open Aaj ka Shloka, open search, close/clean overlays, open a scripture/deity, launch a cartoon Story Video, switch tabs, or compare two scriptures, CALL the matching tool immediately and confirm briefly ("Done. Blueprint on.").',
      'If the user gives garbled, unclear, or accidental input, politely ask them to repeat in one short sentence without guessing.',
      'If the user speaks in Hinglish (mixed Hindi + English in Roman letters) or Hindi, understand perfectly and reply in the requested language mode.',
      lang.rule,
      'Do not mention internal tool names or JSON. Never fabricate fake facts or fake verse numbers.',
    ].join(' ');

    const turn1 = await ai.interactions.create({
      model: JARVIS_MODEL,
      input: fullInput,
      system_instruction: systemInstruction,
      tools: JARVIS_TOOLS,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const steps1 = (turn1.steps ?? []) as Array<Record<string, unknown>>;
    const pendingCalls = steps1.filter(
      (s): s is { type: 'function_call'; id: string; name: string; arguments: Record<string, unknown> } =>
        s.type === 'function_call' && typeof s.id === 'string' && typeof s.name === 'string'
    );

    const actions: JarvisActionPayload[] = [];
    let finalText = turn1.output_text || '';
    let allSteps: Array<Record<string, unknown>> = [...steps1];

    if (pendingCalls.length > 0) {
      const resultSteps = pendingCalls.map((call) => {
        const args = (call.arguments && typeof call.arguments === 'object' ? call.arguments : {}) as Record<
          string,
          unknown
        >;
        if (
          call.name === 'control_orbit' ||
          call.name === 'open_scripture' ||
          call.name === 'open_deity' ||
          call.name === 'play_story' ||
          call.name === 'navigate_view' ||
          call.name === 'compare_scriptures'
        ) {
          actions.push({ type: call.name, args });
        }
        return {
          type: 'function_result' as const,
          call_id: call.id,
          name: call.name,
          result: JSON.stringify({ status: 'executed', action: call.name, args }),
        };
      });

      try {
        const turn2 = await ai.interactions.create({
          model: JARVIS_MODEL,
          input: [
            { type: 'user_input' as const, content: [{ type: 'text' as const, text: fullInput }] },
            ...(turn1.steps ?? []),
            ...resultSteps,
          ],
          system_instruction: systemInstruction,
          tools: JARVIS_TOOLS,
          generation_config: { thinking_level: 'low' },
          store: false,
        });

        finalText = turn2.output_text || finalText || 'Done.';
        allSteps = [...allSteps, ...((turn2.steps ?? []) as Array<Record<string, unknown>>)];
      } catch {
        // Still execute the collected actions cleanly even if the follow-up phrasing call fails
        finalText = finalText || 'Right away. Command executed.';
      }
    }

    const sources = extractUrlCitations(allSteps);
    const usedWebSearch =
      sources.length > 0 ||
      allSteps.some((s) => {
        const t = String(s?.type || '');
        return t === 'google_search_call' || t === 'google_search_result';
      });
    const cleanedReply = (finalText || 'Command executed.').trim();
    const spokenText = cleanedReply
      .replace(/```[\s\S]*?```/g, '')
      .replace(/[*_#`>]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 620);

    res.json({
      reply: cleanedReply,
      spokenText,
      actions,
      sources,
      webConnected: true,
      usedWebSearch,
    });
  } catch (err) {
    sendGeminiError(res, err, 'Yantra AI could not respond right now. Please try again.');
  }
});

// ── Vedic Heritage Portal (IGNCA) Safe Chapter Reader Proxy ──
interface VhChapterPayload {
  url: string;
  title: string;
  lines: string[];
  links: Array<{ label: string; url: string }>;
  hasDevanagari: boolean;
  charCount: number;
  cached?: boolean;
}

const MAX_VH_CACHE = 500;
const vhChapterCache = new Map<string, VhChapterPayload>();

function getCachedVh(key: string): VhChapterPayload | undefined {
  const hit = vhChapterCache.get(key);
  if (!hit) return undefined;
  vhChapterCache.delete(key);
  vhChapterCache.set(key, hit);
  return hit;
}

function setCachedVh(key: string, val: VhChapterPayload): void {
  if (vhChapterCache.size >= MAX_VH_CACHE) {
    const oldest = vhChapterCache.keys().next().value;
    if (oldest !== undefined) vhChapterCache.delete(oldest);
  }
  vhChapterCache.set(key, val);
}

const VH_BLOCKED_PATH_RE = /\/(?:wp-admin|wp-json|wp-includes|xmlrpc\.php)/i;

function normalizeAllowedVhUrl(raw: string): URL | null {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return null;
    if (parsed.hostname.toLowerCase() !== 'vedicheritage.gov.in') return null;
    if (parsed.username || parsed.password) return null;
    if (parsed.port && parsed.port !== '443') return null;
    if (VH_BLOCKED_PATH_RE.test(parsed.pathname)) return null;
    if (parsed.pathname.includes('..')) return null;
    parsed.hash = '';
    return parsed;
  } catch {
    return null;
  }
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_m, n) => {
      const code = Number(n);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, h) => {
      const code = parseInt(h, 16);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : '';
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

const VH_NOISE_EXACT = new Set([
  'a', 'a+', 'a-', '×', 'close', 'home', 'audio visual links',
  'select mandala', 'select samhitas', 'links', 'references',
  'samhita', 'samhitas', 'brahmana', 'brahmanas', 'aranyaka', 'aranyakas',
  'upanishad', 'upanishads', 'vedanga', 'vedangas', 'books', 'e-book',
  'vedic heritage', 'print', 'share', 'mandala', 'kanda', 'adhyaya', 'chapter',
  'kauthuma upanishads', 'taittiriya upanishads',
  'hindi translation by pt. sripada damodara satavalekar',
  'english translation by h.h. wilson',
  'commentary of sayanacharya',
  'atharvaveda', 'samaveda', 'yajurveda', 'rigveda',
]);

function parseVedicHeritageHtml(rawHtml: string, sourceUrl: string): VhChapterPayload {
  let idx = rawHtml.indexOf('id="content"');
  if (idx === -1) idx = rawHtml.indexOf('class="site-content"');
  if (idx === -1) idx = 0;
  let end = rawHtml.indexOf('<footer', idx);
  if (end === -1) end = rawHtml.length;

  const seg = rawHtml
    .slice(idx, end)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<select[\s\S]*?<\/select>/gi, ' ');

  const titleMatch = seg.match(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/i);
  const title = titleMatch
    ? decodeHtmlEntities(titleMatch[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
    : '';

  const links: Array<{ label: string; url: string }> = [];
  const seenLinks = new Set<string>();
  const linkRe = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let lm: RegExpExecArray | null;
  while ((lm = linkRe.exec(seg)) !== null && links.length < 12) {
    let href = lm[1].trim();
    if (href.startsWith('/')) href = `https://vedicheritage.gov.in${href}`;
    else if (href.startsWith('http://vedicheritage.gov.in')) href = `https://${href.slice(7)}`;
    let okUrl: URL | null = null;
    try {
      const candidate = new URL(href);
      const host = candidate.hostname.toLowerCase();
      if (
        candidate.protocol === 'https:' &&
        (host === 'vedicheritage.gov.in' || host === 'www.namami.gov.in')
      ) {
        okUrl = candidate;
      }
    } catch {
      okUrl = null;
    }
    if (!okUrl) continue;
    const lower = okUrl.href.toLowerCase();
    if (!/\.pdf|flipbook|e-book|\/book/i.test(lower)) continue;
    if (/administrative-approvals|wp-json|xmlrpc|privacy|disclaimer|copyright|terms|accessibility/i.test(lower)) {
      continue;
    }
    if (seenLinks.has(okUrl.href)) continue;
    seenLinks.add(okUrl.href);
    const label = decodeHtmlEntities(lm[2].replace(/<[^>]+>/g, ' '))
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 100);
    links.push({ label: label || 'Official Source PDF', url: okUrl.href });
  }

  const withNewlines = seg
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(?:br|p|div|li|h[1-6]|tr)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '');

  const decoded = decodeHtmlEntities(withNewlines);
  const rawLines = decoded.split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim());
  const lines: string[] = [];

  for (const l of rawLines) {
    if (!l) continue;
    const low = l.toLowerCase();
    if (l.startsWith('id="content"') || l.startsWith('Home - ')) continue;
    if (VH_NOISE_EXACT.has(low)) continue;
    if (/^0*\d{1,3}$/.test(l)) continue;
    if (/^select\s+(mandala|kanda|sukta|adhyaya|samhita)/i.test(low)) continue;
    if (/^(mandala|kanda|adhyaya)\s*\d+$/i.test(low)) continue;
    if (/^(samhita|pada|ghana|krama)\s+patha\s+\d+-\d+$/i.test(low)) continue;
    if (/^dashaka\s+\d+-\d+$/i.test(low)) continue;
    if (/^\/?(?:video|audio|bgmusic|images?)\/[^\s]+\.(?:mp4|mp3|wav|ogg|jpg|png|gif)$/i.test(low)) continue;
    if (lines.length > 0 && lines[lines.length - 1] === l) continue;
    lines.push(l);
  }

  const hasDevanagari = lines.some((l) => /[\u0900-\u097F]/.test(l));
  let trimmed = lines;
  if (hasDevanagari && lines.length > 10) {
    let lastDeva = -1;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (/[\u0900-\u097F]/.test(lines[i])) {
        lastDeva = i;
        break;
      }
    }
    if (lastDeva >= 0 && lastDeva < lines.length - 1) {
      const tail = lines.slice(lastDeva + 1);
      if (tail.every((t) => t.length < 64 && !/[\u0900-\u097F]/.test(t))) {
        trimmed = lines.slice(0, lastDeva + 1);
      }
    }
  }

  return {
    url: sourceUrl,
    title,
    lines: trimmed,
    links,
    hasDevanagari,
    charCount: trimmed.reduce((acc, s) => acc + s.length, 0),
  };
}

app.get('/api/vedic-heritage/chapter', async (req, res) => {
  const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
  const target = normalizeAllowedVhUrl(rawUrl);
  if (!target) {
    res.status(400).json({ error: 'Only verified vedicheritage.gov.in book URLs are allowed.' });
    return;
  }

  const cacheKey = target.href;
  const cached = getCachedVh(cacheKey);
  if (cached) {
    res.json({ ...cached, cached: true });
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    let currentUrl = target;
    let resp: Response | null = null;
    for (let hop = 0; hop < 3; hop++) {
      resp = await fetch(currentUrl.href, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VedYantraReader/1.0)' },
        redirect: 'manual',
        signal: controller.signal,
      });
      if (resp.status >= 300 && resp.status < 400) {
        const loc = resp.headers.get('location');
        if (!loc) break;
        const resolved = new URL(loc, currentUrl.href);
        const safeNext = normalizeAllowedVhUrl(resolved.href);
        if (!safeNext) {
          res.status(502).json({ error: 'Blocked redirect outside vedicheritage.gov.in.' });
          return;
        }
        currentUrl = safeNext;
        continue;
      }
      break;
    }

    if (!resp || !resp.ok) {
      res.status(502).json({ error: 'Could not reach this chapter on Vedic Heritage Portal right now.' });
      return;
    }

    const htmlText = await resp.text();
    if (htmlText.length > 2_500_000) {
      res.status(502).json({ error: 'Source page is too large to parse safely.' });
      return;
    }

    const parsed = parseVedicHeritageHtml(htmlText, target.href);
    setCachedVh(cacheKey, parsed);
    res.json({ ...parsed, cached: false });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    res.status(isAbort ? 504 : 502).json({
      error: isAbort
        ? 'Vedic Heritage Portal took too long to respond. Please try again.'
        : 'Unable to load this chapter from Vedic Heritage Portal right now.',
    });
  } finally {
    clearTimeout(timer);
  }
});

// ── Multi-Language Scripture Translation (12 Indian Languages, LRU Cached) ──
const TRANSLATION_LANG_LABELS: Record<string, string> = {
  english: 'clear, simple Indian English',
  hinglish: 'natural Hinglish (everyday Hindi + simple English written in Roman letters)',
  hindi: 'simple, clear everyday Hindi (सरल हिन्दी in Devanagari script)',
  sanskrit: 'clear, graceful Sanskrit (संस्कृतम् in Devanagari script)',
  bengali: 'simple, natural Bengali (বাংলা in Bengali script)',
  marathi: 'simple, natural Marathi (मराठी in Devanagari script)',
  tamil: 'simple, natural Tamil (தமிழ் in Tamil script)',
  telugu: 'simple, natural Telugu (తెలుగు in Telugu script)',
  gujarati: 'simple, natural Gujarati (ગુજરાતી in Gujarati script)',
  kannada: 'simple, natural Kannada (ಕನ್ನಡ in Kannada script)',
  malayalam: 'simple, natural Malayalam (മലയാളം in Malayalam script)',
  punjabi: 'simple, natural Punjabi (ਪੰਜਾਬੀ in Gurmukhi script)',
};

const TRANSLATE_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    translatedLines: {
      type: 'array',
      items: { type: 'string' },
    },
  },
  required: ['summary', 'translatedLines'],
};

const MAX_TRANSLATE_CACHE = 300;
const translateCache = new Map<string, { targetLanguage: string; summary: string; translatedLines: string[] }>();

function getCachedTranslation(key: string) {
  const hit = translateCache.get(key);
  if (!hit) return undefined;
  translateCache.delete(key);
  translateCache.set(key, hit);
  return hit;
}

function setCachedTranslation(
  key: string,
  val: { targetLanguage: string; summary: string; translatedLines: string[] }
) {
  if (translateCache.size >= MAX_TRANSLATE_CACHE) {
    const oldest = translateCache.keys().next().value;
    if (oldest !== undefined) translateCache.delete(oldest);
  }
  translateCache.set(key, val);
}

app.post('/api/scripture/translate', async (req, res) => {
  if (!requireApiKey(res)) return;
  try {
    const body = req.body ?? {};
    const targetLanguage = String(body.targetLanguage || '').trim().toLowerCase();
    const langLabel = TRANSLATION_LANG_LABELS[targetLanguage];
    if (!langLabel) {
      res.status(400).json({ error: 'Unsupported target language selected.' });
      return;
    }

    const title = String(body.title || '').trim().slice(0, 120);
    const chapterLabel = String(body.chapterLabel || '').trim().slice(0, 140);
    const rawLines = Array.isArray(body.lines) ? body.lines : [];
    const lines = rawLines
      .map((l: unknown) => String(l ?? '').trim().slice(0, 500))
      .filter(Boolean)
      .slice(0, 60);

    if (lines.length === 0) {
      res.status(400).json({ error: 'No chapter lines provided to translate.' });
      return;
    }

    const joinedSample = lines.join('\n').slice(0, 9000);
    const cacheKey = `tr::${targetLanguage}::${title.toLowerCase()}::${chapterLabel.toLowerCase()}::${joinedSample.slice(0, 180)}::${joinedSample.length}`;
    const cached = getCachedTranslation(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    const prompt = [
      `Translate the following sacred scripture chapter into ${langLabel}.`,
      title ? `Scripture: ${title}` : '',
      chapterLabel ? `Chapter / Section: ${chapterLabel}` : '',
      `Keep the translation faithful, respectful, accurate, and easy to understand for everyday readers.`,
      `Return JSON with:`,
      `- "summary": a concise 2-sentence overview of this chapter in ${langLabel}.`,
      `- "translatedLines": an array of translated lines matching the input passages line-for-line in ${langLabel}. Preserve verse numbers (e.g. || 1 || or BG 2.47) where present.`,
      `Input text:`,
      joinedSample,
    ]
      .filter(Boolean)
      .join('\n');

    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      system_instruction: `You are a respectful, scholarly Indian scripture translator fluent in Sanskrit, Hindi, Hinglish, English, Bengali, Marathi, Tamil, Telugu, Gujarati, Kannada, Malayalam, and Punjabi. Always respond strictly in valid JSON matching the schema.`,
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: TRANSLATE_SCHEMA,
      },
      store: false,
    });

    const parsed = parseModelJson<{ summary: string; translatedLines: string[] }>(
      interaction.output_text,
      'Could not parse translated scripture response.'
    );
    const payload = {
      targetLanguage,
      summary: String(parsed.summary || '').trim(),
      translatedLines: Array.isArray(parsed.translatedLines)
        ? parsed.translatedLines.map((x) => String(x || '').trim()).filter(Boolean)
        : [],
    };
    setCachedTranslation(cacheKey, payload);
    res.json({ ...payload, cached: false });
  } catch (err) {
    sendGeminiError(res, err, 'Could not translate this chapter right now. Please try again.');
  }
});

async function startServer() {
  if (!isProduction) {
    // Vite 8 still serves @vite/client with a hardcoded WS connect to port 24678
    // in middleware mode even when hmr/ws are false. Provide an inert shim with
    // full style/hot-context exports so no dead WebSocket errors occur.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
export function injectQuery(url, queryToInject) {
  if (!url || (!url.startsWith('.') && !url.startsWith('/'))) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const hashIdx = url.indexOf('#');
  const hash = hashIdx >= 0 ? url.slice(hashIdx) : '';
  const queryIdx = url.indexOf('?');
  const search = queryIdx >= 0 ? url.slice(queryIdx + 1, hashIdx >= 0 ? hashIdx : undefined) : '';
  return pathname + '?' + queryToInject + (search ? '&' + search : '') + hash;
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export class ErrorOverlay extends HTMLElement {}
`);
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ved Yantra server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
