import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Languages,
  Loader2,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getBookArchiveLinks, isAllowedArchiveUrl } from '../data/fullBookSources';

export interface GitaVerse {
  verse: number;
  ref: string;
  sanskrit: string;
  transliteration: string;
  wordMeanings?: string;
  hindi: string;
  english: string;
}

export interface GitaChapter {
  chapter: number;
  name: string;
  translation: string;
  transliteration: string;
  meaning: string;
  summaryEn: string;
  summaryHi: string;
  versesCount: number;
  verses: GitaVerse[];
}

export interface GitaFullBook {
  id: string;
  title: string;
  sanskrit: string;
  source: string;
  totalChapters: number;
  totalVerses: number;
  chapters: GitaChapter[];
}

export const READER_LANGUAGES: Array<{ code: string; label: string }> = [
  { code: 'original', label: 'Original (Sanskrit + HI + EN)' },
  { code: 'hindi', label: 'हिन्दी (Hindi)' },
  { code: 'english', label: 'English' },
  { code: 'hinglish', label: 'Hinglish' },
  { code: 'sanskrit', label: 'संस्कृतम् (Sanskrit)' },
  { code: 'bengali', label: 'বাংলা (Bengali)' },
  { code: 'marathi', label: 'मराठी (Marathi)' },
  { code: 'tamil', label: 'தமிழ் (Tamil)' },
  { code: 'telugu', label: 'తెలుగు (Telugu)' },
  { code: 'gujarati', label: 'ગુજરાતી (Gujarati)' },
  { code: 'kannada', label: 'ಕನ್ನಡ (Kannada)' },
  { code: 'malayalam', label: 'മലയാളം (Malayalam)' },
  { code: 'punjabi', label: 'ਪੰਜਾਬੀ (Punjabi)' },
];

const LAST_GITA_CH_KEY = 'veda_yantra_gita_ch_v1';
let gitaPromise: Promise<GitaFullBook> | null = null;

function loadGitaFullBook(): Promise<GitaFullBook> {
  if (!gitaPromise) {
    gitaPromise = fetch('/vedic-heritage/books/bhagavad-gita-full.json').then(async (r) => {
      if (!r.ok) throw new Error('Could not load complete Bhagavad Gita dataset.');
      return (await r.json()) as GitaFullBook;
    });
  }
  return gitaPromise;
}

interface TranslatedBatch {
  summary: string;
  translatedLines: string[];
}

interface BhagavadGitaReaderProps {
  accentHex?: string;
}

export default function BhagavadGitaReader({ accentHex = '#FFB703' }: BhagavadGitaReaderProps) {
  const [book, setBook] = useState<GitaFullBook | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chapterIdx, setChapterIdx] = useState<number>(() => {
    try {
      const n = Number(localStorage.getItem(LAST_GITA_CH_KEY));
      return Number.isInteger(n) && n >= 0 && n < 18 ? n : 0;
    } catch {
      return 0;
    }
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [targetLang, setTargetLang] = useState('original');
  const [translationCache, setTranslationCache] = useState<Record<string, TranslatedBatch>>({});
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [batchOffset, setBatchOffset] = useState(0);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [speakingRef, setSpeakingRef] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let alive = true;
    loadGitaFullBook()
      .then((data) => {
        if (!alive) return;
        setBook(data);
        setLoading(false);
      })
      .catch((err) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : 'Unable to load Bhagavad Gita.');
        setLoading(false);
      });
    return () => {
      alive = false;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LAST_GITA_CH_KEY, String(chapterIdx));
    } catch {
      // ignore storage quota
    }
    setBatchOffset(0);
    setSearchTerm('');
    setTranslateError(null);
    topRef.current?.scrollIntoView({ block: 'nearest' });
  }, [chapterIdx]);

  const chapter = book?.chapters[chapterIdx] ?? null;

  const filteredVerses = useMemo(() => {
    if (!chapter) return [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return chapter.verses;
    return chapter.verses.filter(
      (v) =>
        v.ref.toLowerCase().includes(q) ||
        String(v.verse) === q ||
        v.sanskrit.includes(searchTerm.trim()) ||
        v.transliteration.toLowerCase().includes(q) ||
        v.hindi.includes(searchTerm.trim()) ||
        v.english.toLowerCase().includes(q)
    );
  }, [chapter, searchTerm]);

  const TRANSLATE_BATCH_SIZE = 20;
  const activeTranslateKey =
    chapter && targetLang !== 'original' && targetLang !== 'hindi' && targetLang !== 'english'
      ? `gita-${chapter.chapter}-${batchOffset}-${targetLang}`
      : null;

  useEffect(() => {
    if (!chapter || !activeTranslateKey) return;
    if (translationCache[activeTranslateKey]) {
      setTranslateError(null);
      return;
    }
    const slice = chapter.verses.slice(batchOffset, batchOffset + TRANSLATE_BATCH_SIZE);
    if (slice.length === 0) return;

    let alive = true;
    setTranslating(true);
    setTranslateError(null);
    fetch('/api/scripture/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `Bhagavad Gita Chapter ${chapter.chapter} (${chapter.translation})`,
        chapterLabel: `${chapter.name} — Verses ${slice[0].verse} to ${slice[slice.length - 1].verse}`,
        targetLanguage: targetLang,
        lines: slice.map((v) => `${v.ref}: ${v.english || v.sanskrit}`),
      }),
    })
      .then(async (resp) => {
        const data = await resp.json();
        if (!resp.ok) throw new Error(data?.error || 'Translation unavailable right now.');
        return data as TranslatedBatch;
      })
      .then((data) => {
        if (!alive) return;
        setTranslationCache((prev) => ({ ...prev, [activeTranslateKey]: data }));
        setTranslating(false);
      })
      .catch((err) => {
        if (!alive) return;
        setTranslateError(err instanceof Error ? err.message : 'Translation failed.');
        setTranslating(false);
      });
    return () => {
      alive = false;
    };
  }, [chapter, activeTranslateKey, batchOffset, targetLang, translationCache]);

  const handleCopy = (v: GitaVerse) => {
    const text = [
      v.ref,
      v.sanskrit,
      v.transliteration,
      v.hindi ? `हिन्दी: ${v.hindi}` : '',
      v.english ? `English: ${v.english}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopiedRef(v.ref);
        setTimeout(() => setCopiedRef(null), 1600);
      })
      .catch(() => {});
  };

  const handleSpeak = (v: GitaVerse) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speakingRef === v.ref) {
      setSpeakingRef(null);
      return;
    }
    const readText = targetLang === 'hindi' ? v.hindi || v.english : v.english || v.hindi;
    const utter = new SpeechSynthesisUtterance(`${v.ref}. ${readText}`);
    utter.lang = targetLang === 'hindi' ? 'hi-IN' : 'en-IN';
    utter.rate = 0.9;
    utter.onend = () => setSpeakingRef(null);
    utter.onerror = () => setSpeakingRef(null);
    setSpeakingRef(v.ref);
    window.speechSynthesis.speak(utter);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center">
        <Loader2 className="h-6 w-6 animate-spin text-amber-300" />
        <p className="mt-3 text-sm text-slate-300">Loading all 18 chapters &amp; 700+ verses of Bhagavad Gita...</p>
      </div>
    );
  }

  if (error || !book || !chapter) {
    return (
      <div className="border border-rose-500/40 bg-rose-950/30 p-4 text-xs text-rose-200">
        {error || 'Bhagavad Gita dataset could not be loaded.'}
      </div>
    );
  }

  const devaCls =
    fontScale === 'lg' ? 'text-xl leading-[2.0]' : fontScale === 'sm' ? 'text-[15px] leading-[1.85]' : 'text-[17px] leading-[1.95]';
  const bodyCls =
    fontScale === 'lg' ? 'text-[15px] leading-relaxed' : fontScale === 'sm' ? 'text-xs leading-relaxed' : 'text-[13.5px] leading-relaxed';

  const translatedData = activeTranslateKey ? translationCache[activeTranslateKey] : null;
  const archiveLinks = getBookArchiveLinks('bhagavad-gita').filter((l) => isAllowedArchiveUrl(l.url));
  const needsBatchTranslation =
    targetLang !== 'original' && targetLang !== 'hindi' && targetLang !== 'english';

  return (
    <div ref={topRef} className="space-y-4">
      {/* Header & Controls */}
      <div className="border border-amber-400/25 bg-[#091224] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <BookOpen className="h-3.5 w-3.5" style={{ color: accentHex }} />
            <span className="font-semibold text-amber-100">{book.title}</span>
            <span className="text-slate-500">·</span>
            <span className="text-[11px] text-slate-400">
              {book.totalChapters} Chapters · {book.totalVerses} Verses
            </span>
          </div>
          <span className="text-[10px] font-medium text-emerald-300/90">Offline Full Book</span>
        </div>

        {/* Chapter + Language selectors */}
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <select
            aria-label="Select Gita Chapter"
            value={chapterIdx}
            onChange={(e) => setChapterIdx(Number(e.target.value))}
            className="w-full border border-slate-700/80 bg-[#050a14] px-2.5 py-2 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none"
          >
            {book.chapters.map((ch, idx) => (
              <option key={ch.chapter} value={idx}>
                Ch {ch.chapter}: {ch.translation} ({ch.versesCount} verses)
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 border border-slate-700/80 bg-[#050a14] px-2.5 py-1.5">
            <Languages className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <select
              aria-label="Read language"
              value={targetLang}
              onChange={(e) => {
                setTargetLang(e.target.value);
                setBatchOffset(0);
              }}
              className="w-full bg-transparent text-xs text-slate-100 focus:outline-none"
            >
              {READER_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#050a14]">
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Prev / Next + font size */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={chapterIdx <= 0}
              onClick={() => setChapterIdx((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 border border-slate-700/80 bg-[#050a14] px-2.5 py-1.5 text-[11px] text-slate-200 hover:border-amber-400/60 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev Ch
            </button>
            <button
              type="button"
              disabled={chapterIdx >= book.chapters.length - 1}
              onClick={() => setChapterIdx((p) => Math.min(book.chapters.length - 1, p + 1))}
              className="inline-flex items-center gap-1 border border-slate-700/80 bg-[#050a14] px-2.5 py-1.5 text-[11px] text-slate-200 hover:border-amber-400/60 disabled:opacity-40"
            >
              Next Ch
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-1">
            {(['sm', 'md', 'lg'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFontScale(s)}
                className={`border px-2 py-1 text-[10px] font-semibold ${
                  fontScale === s
                    ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                    : 'border-slate-700/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s === 'sm' ? 'A-' : s === 'md' ? 'A' : 'A+'}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search verse (e.g. 2.47, karma, धर्म, surrender)..."
            className="w-full border border-slate-800 bg-[#050a14] py-1.5 pr-3 pl-8 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Chapter Overview */}
      <div className="border border-slate-700/60 bg-[#060c18] p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="text-[11px] font-medium text-amber-300">
              Chapter {chapter.chapter} · {chapter.meaning}
            </div>
            <h3 className="mt-0.5 text-base font-semibold text-white">
              {chapter.translation}{' '}
              <span className="font-sanskrit ml-1.5 text-sm text-amber-200/90">{chapter.name}</span>
            </h3>
          </div>
          <span className="text-[11px] text-slate-400">{chapter.versesCount} Shlokas</span>
        </div>
        <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
          {targetLang === 'hindi' ? chapter.summaryHi : chapter.summaryEn}
        </p>
        {targetLang === 'original' && chapter.summaryHi && (
          <p className="font-sanskrit mt-2 border-t border-slate-800/80 pt-2 text-xs leading-relaxed text-sky-200/90">
            {chapter.summaryHi}
          </p>
        )}
        {translatedData?.summary && (
          <div className="mt-2.5 border-l-2 border-emerald-400/60 pl-3 text-xs leading-relaxed text-emerald-100">
            {translatedData.summary}
          </div>
        )}
      </div>

      {/* Batch switcher for non-bundled translated languages */}
      {needsBatchTranslation && chapter.verses.length > TRANSLATE_BATCH_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-2 border border-slate-800 bg-[#081020] px-3 py-2 text-[11px]">
          <span className="text-slate-300">
            Translating verses {batchOffset + 1}–{Math.min(batchOffset + TRANSLATE_BATCH_SIZE, chapter.verses.length)} of {chapter.verses.length} into{' '}
            <strong className="text-amber-200">{targetLang}</strong>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={batchOffset <= 0}
              onClick={() => setBatchOffset((p) => Math.max(0, p - TRANSLATE_BATCH_SIZE))}
              className="border border-slate-700 px-2 py-1 text-slate-200 hover:border-amber-400/60 disabled:opacity-40"
            >
              Prev 20
            </button>
            <button
              type="button"
              disabled={batchOffset + TRANSLATE_BATCH_SIZE >= chapter.verses.length}
              onClick={() => setBatchOffset((p) => p + TRANSLATE_BATCH_SIZE)}
              className="border border-amber-400/50 bg-amber-400/10 px-2 py-1 text-amber-200 hover:bg-amber-400/20 disabled:opacity-40"
            >
              Next 20
            </button>
          </div>
        </div>
      )}

      {translating && (
        <div className="flex items-center gap-2 border border-amber-400/30 bg-amber-950/20 px-3.5 py-2.5 text-xs text-amber-200">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>Translating this chapter into {targetLang}...</span>
        </div>
      )}
      {translateError && (
        <div className="border border-rose-500/40 bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-200">
          {translateError} (Showing original Sanskrit, Hindi &amp; English below.)
        </div>
      )}

      {/* Verses */}
      <div className="space-y-3">
        {(needsBatchTranslation && !searchTerm
          ? filteredVerses.slice(batchOffset, batchOffset + TRANSLATE_BATCH_SIZE)
          : filteredVerses
        ).map((v, idx) => {
          const translatedLine =
            needsBatchTranslation && translatedData?.translatedLines?.[idx]
              ? translatedData.translatedLines[idx]
              : null;

          return (
            <article key={v.ref} className="border border-slate-800 bg-[#060c18] p-4 transition-colors hover:border-amber-400/35">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-xs font-semibold text-amber-300">{v.ref}</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleSpeak(v)}
                    title={speakingRef === v.ref ? 'Stop' : 'Listen'}
                    className={`flex h-7 w-7 items-center justify-center border border-slate-700/70 ${
                      speakingRef === v.ref ? 'border-amber-400/60 text-amber-200' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {speakingRef === v.ref ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(v)}
                    title="Copy verse"
                    className="flex h-7 w-7 items-center justify-center border border-slate-700/70 text-slate-400 hover:text-amber-200"
                  >
                    {copiedRef === v.ref ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {(targetLang === 'original' || targetLang === 'sanskrit' || !translatedLine) && (
                <>
                  <p className={`font-sanskrit mt-2.5 whitespace-pre-line text-amber-50 ${devaCls}`}>
                    {v.sanskrit}
                  </p>
                  {targetLang !== 'sanskrit' && (
                    <p className="font-editorial mt-2 whitespace-pre-line text-xs italic text-slate-400">
                      {v.transliteration}
                    </p>
                  )}
                </>
              )}

              {translatedLine && (
                <p className={`mt-2.5 border-l-2 border-emerald-400/60 pl-3 text-emerald-50 ${bodyCls}`}>
                  {translatedLine}
                </p>
              )}

              {!translatedLine && (targetLang === 'original' || targetLang === 'hindi') && v.hindi && (
                <p className={`font-sanskrit mt-2.5 text-sky-200/95 ${bodyCls}`}>
                  <span className="font-sans mr-1.5 text-[10px] text-slate-400">हिन्दी:</span>
                  {v.hindi}
                </p>
              )}

              {!translatedLine && (targetLang === 'original' || targetLang === 'english') && v.english && (
                <p className={`mt-2 text-slate-200 ${bodyCls}`}>
                  <span className="mr-1.5 text-[10px] text-slate-400">English:</span>
                  {v.english}
                </p>
              )}

              {targetLang === 'original' && v.wordMeanings && (
                <p className="mt-2 border-t border-slate-800/80 pt-2 text-[11px] leading-relaxed text-slate-400">
                  <span className="font-medium text-slate-300">Words: </span>
                  {v.wordMeanings}
                </p>
              )}
            </article>
          );
        })}

        {filteredVerses.length === 0 && (
          <p className="py-8 text-center text-xs text-slate-400">No verses match &ldquo;{searchTerm}&rdquo;.</p>
        )}
      </div>

      {/* Verified archive links */}
      {archiveLinks.length > 0 && (
        <div className="border border-slate-800 bg-[#081020] p-4">
          <div className="text-[11px] font-semibold tracking-wider text-amber-300">
            Verified Commentaries &amp; Multi-Language Archives
          </div>
          <div className="mt-2.5 space-y-2">
            {archiveLinks.map((lnk) => (
              <a
                key={lnk.url}
                href={lnk.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 border border-slate-800 bg-[#050a14] px-3 py-2 text-xs text-sky-200 hover:border-amber-400/50 hover:text-amber-100"
              >
                <span className="min-w-0 truncate">
                  {lnk.label} <span className="text-[10px] text-slate-400">({lnk.languages})</span>
                </span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
