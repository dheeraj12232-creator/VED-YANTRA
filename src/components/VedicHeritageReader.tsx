import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Languages,
  Loader2,
  Search,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { READER_LANGUAGES } from './BhagavadGitaReader';
import {
  fetchVedicHeritageChapter,
  getBundledBook,
  getVedicHeritageCatalog,
  isSafeExternalUrl,
  readLastChapterIndex,
  saveLastChapterIndex,
  type VhBookEntry,
  type VhBundledBook,
  type VhChapterContent,
} from '../lib/vedicHeritage';

interface VedicHeritageReaderProps {
  bookId: string;
  bookTitle: string;
  accentHex?: string;
}

const DEVANAGARI_RE = /[\u0900-\u097F]/;

export default function VedicHeritageReader({
  bookId,
  bookTitle,
  accentHex = '#FFB703',
}: VedicHeritageReaderProps) {
  const [entry, setEntry] = useState<VhBookEntry | null>(null);
  const [bundledBook, setBundledBook] = useState<VhBundledBook | null>(null);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [chapterData, setChapterData] = useState<VhChapterContent | null>(null);
  const [loadingInit, setLoadingInit] = useState(true);
  const [loadingChapter, setLoadingChapter] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [fontScale, setFontScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [targetLang, setTargetLang] = useState('original');
  const [translationCache, setTranslationCache] = useState<
    Record<string, { summary: string; translatedLines: string[] }>
  >({});
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const reqIdRef = useRef(0);
  const scrollTopRef = useRef<HTMLDivElement | null>(null);

  // Stop speech when switching books or unmounting
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [bookId]);

  // Load catalog entry + optional bundled offline book
  useEffect(() => {
    let alive = true;
    const init = async () => {
      setLoadingInit(true);
      setError(null);
      setChapterData(null);
      setBundledBook(null);
      setSearchTerm('');
      setSpeaking(false);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      try {
        const catalog = await getVedicHeritageCatalog();
        const bookEntry = catalog.books[bookId];
        if (!bookEntry) {
          if (alive) {
            setEntry(null);
            setError('This text is not listed on the Vedic Heritage Portal yet. Try the Simple Guide or Shlokas tab.');
            setLoadingInit(false);
          }
          return;
        }
        const bundled = bookEntry.bundled ? await getBundledBook(bookId) : null;
        if (!alive) return;
        setEntry(bookEntry);
        setBundledBook(bundled);
        const saved = readLastChapterIndex(bookId);
        setChapterIdx(saved >= 0 && saved < bookEntry.chapters.length ? saved : 0);
      } catch (err) {
        if (!alive) return;
        setError(err instanceof Error ? err.message : 'Unable to load Vedic Heritage catalog.');
      } finally {
        if (alive) setLoadingInit(false);
      }
    };
    void init();
    return () => {
      alive = false;
    };
  }, [bookId]);

  // Load active chapter content (instant from bundle OR live from safe cached server proxy)
  useEffect(() => {
    if (!entry || entry.chapters.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(chapterIdx, entry.chapters.length - 1));
    const targetRef = entry.chapters[clampedIdx];
    if (!targetRef) return;

    saveLastChapterIndex(bookId, clampedIdx);
    const reqId = ++reqIdRef.current;

    // 1. Check bundled book first (match by URL for exactness!)
    const bundledHit = bundledBook?.chapters.find((c) => c.url === targetRef.url);
    if (bundledHit) {
      setChapterData(bundledHit);
      setError(null);
      setLoadingChapter(false);
      scrollTopRef.current?.scrollIntoView({ block: 'nearest' });
      return;
    }

    // 2. Otherwise fetch live chapter from cached Vedic Heritage server proxy
    setLoadingChapter(true);
    setError(null);
    fetchVedicHeritageChapter(targetRef.url)
      .then((data) => {
        if (reqId !== reqIdRef.current) return;
        setChapterData(data);
        setLoadingChapter(false);
        scrollTopRef.current?.scrollIntoView({ block: 'nearest' });
      })
      .catch((err) => {
        if (reqId !== reqIdRef.current) return;
        setError(err instanceof Error ? err.message : 'Failed to load this chapter.');
        setLoadingChapter(false);
      });
  }, [entry, bundledBook, chapterIdx, bookId]);

  // Group chapters (e.g. Mandala 1..10, Kanda 1..20, Madhyandina / Kanva)
  const groups = useMemo(() => {
    if (!entry) return [];
    const seen = new Map<string, number>();
    entry.chapters.forEach((ch, idx) => {
      if (!seen.has(ch.group)) seen.set(ch.group, idx);
    });
    return Array.from(seen.entries()).map(([name, firstIndex]) => ({ name, firstIndex }));
  }, [entry]);

  const activeGroup = entry?.chapters[chapterIdx]?.group || '';
  const chaptersInActiveGroup = useMemo(() => {
    if (!entry) return [];
    return entry.chapters
      .map((ch, idx) => ({ ...ch, idx }))
      .filter((ch) => ch.group === activeGroup);
  }, [entry, activeGroup]);

  const filteredLines = useMemo(() => {
    const raw = chapterData?.lines || [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter((line) => line.toLowerCase().includes(q));
  }, [chapterData, searchTerm]);

  const activeTranslateKey =
    chapterData && targetLang !== 'original' && chapterData.lines.length > 0
      ? `${bookId}::${chapterIdx}::${targetLang}`
      : null;

  useEffect(() => {
    if (!chapterData || !activeTranslateKey) {
      setTranslateError(null);
      return;
    }
    if (translationCache[activeTranslateKey]) {
      setTranslateError(null);
      setTranslating(false);
      return;
    }
    const sampleLines = chapterData.lines.slice(0, 45);
    if (sampleLines.length === 0) return;

    let alive = true;
    setTranslating(true);
    setTranslateError(null);
    fetch('/api/scripture/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: bookTitle,
        chapterLabel: entry?.chapters[chapterIdx]?.label || chapterData.title,
        targetLanguage: targetLang,
        lines: sampleLines,
      }),
    })
      .then(async (resp) => {
        const data = await resp.json();
        if (!resp.ok) throw new Error(data?.error || 'Translation unavailable right now.');
        return data as { summary: string; translatedLines: string[] };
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
  }, [chapterData, activeTranslateKey, targetLang, bookTitle, entry, chapterIdx, translationCache]);

  const devaTextSize =
    fontScale === 'lg' ? 'text-xl leading-[2.15]' : fontScale === 'sm' ? 'text-[15px] leading-[1.95]' : 'text-[17px] leading-[2.05]';
  const bodyTextSize =
    fontScale === 'lg' ? 'text-[15px] leading-relaxed' : fontScale === 'sm' ? 'text-xs leading-relaxed' : 'text-[13.5px] leading-relaxed';

  const handleCopyChapter = () => {
    if (!chapterData) return;
    const text = [
      `${bookTitle} — ${entry?.chapters[chapterIdx]?.label || chapterData.title}`,
      `Source: ${chapterData.url}`,
      '',
      ...chapterData.lines,
    ].join('\n');
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }).catch(() => {});
  };

  const handleSpeakChapter = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !chapterData) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const snippet = chapterData.lines.slice(0, 12).join('. ').slice(0, 900);
    if (!snippet) return;
    const utter = new SpeechSynthesisUtterance(snippet);
    utter.lang = chapterData.hasDevanagari ? 'hi-IN' : 'en-IN';
    utter.rate = 0.88;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  if (loadingInit) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center">
        <Loader2 className="h-6 w-6 animate-spin text-amber-300" />
        <p className="mt-3 text-sm text-slate-300">Opening full text of {bookTitle}...</p>
        <p className="mt-1 text-xs text-slate-500">Connecting to Vedic Heritage archive.</p>
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="border border-slate-800 bg-[#091120] p-5 text-sm text-slate-300">
        {error || 'Full original text is not available for this title.'}
      </div>
    );
  }

  const activeRef = entry.chapters[chapterIdx];
  const isBundledChapter = Boolean(bundledBook?.chapters.some((c) => c.url === activeRef?.url));
  const safeSourceUrl = activeRef && isSafeExternalUrl(activeRef.url) ? activeRef.url : null;

  return (
    <div ref={scrollTopRef} className="space-y-4">
      {/* Header strip */}
      <div className="border border-amber-400/25 bg-[#091224] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <BookOpen className="h-3.5 w-3.5" style={{ color: accentHex }} />
            <span className="font-semibold text-amber-100">{entry.title}</span>
            <span className="text-slate-500">·</span>
            <span className="text-[11px] text-slate-400">
              {entry.totalChapters} {entry.totalChapters === 1 ? 'section' : 'chapters / suktas'}
            </span>
          </div>
          <span className="text-[10px] font-medium tracking-wide text-emerald-300/90">
            {isBundledChapter ? 'Offline Full Text' : 'Live Vedic Heritage Text'}
          </span>
        </div>

        {/* Group & Chapter Selector */}
        {entry.chapters.length > 1 && (
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {groups.length > 1 && (
              <select
                aria-label="Select Mandala or Kanda"
                value={activeGroup}
                onChange={(e) => {
                  const found = groups.find((g) => g.name === e.target.value);
                  if (found) setChapterIdx(found.firstIndex);
                }}
                className="w-full border border-slate-700/80 bg-[#050a14] px-2.5 py-2 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none"
              >
                {groups.map((g) => (
                  <option key={g.name} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </select>
            )}
            <select
              aria-label="Select Chapter or Sukta"
              value={chapterIdx}
              onChange={(e) => setChapterIdx(Number(e.target.value))}
              className={`w-full border border-slate-700/80 bg-[#050a14] px-2.5 py-2 text-xs text-slate-100 focus:border-amber-400/70 focus:outline-none ${
                groups.length <= 1 ? 'sm:col-span-2' : ''
              }`}
            >
              {chaptersInActiveGroup.map((ch) => (
                <option key={ch.url} value={ch.idx}>
                  {ch.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Controls row: Prev / Next, Search, Font Size, Copy, Listen */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={chapterIdx <= 0}
              onClick={() => setChapterIdx((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 border border-slate-700/80 bg-[#050a14] px-2.5 py-1.5 text-[11px] text-slate-200 transition-colors hover:border-amber-400/60 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={chapterIdx >= entry.chapters.length - 1}
              onClick={() => setChapterIdx((p) => Math.min(entry.chapters.length - 1, p + 1))}
              className="inline-flex items-center gap-1 border border-slate-700/80 bg-[#050a14] px-2.5 py-1.5 text-[11px] text-slate-200 transition-colors hover:border-amber-400/60 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <span className="ml-1 font-mono-tabular text-[11px] text-slate-400">
              {chapterIdx + 1}/{entry.chapters.length}
            </span>
          </div>

          <div className="flex items-center gap-1">
            {(['sm', 'md', 'lg'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFontScale(s)}
                title={`Text size ${s.toUpperCase()}`}
                className={`border px-2 py-1 text-[10px] font-semibold transition-colors ${
                  fontScale === s
                    ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                    : 'border-slate-700/70 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s === 'sm' ? 'A-' : s === 'md' ? 'A' : 'A+'}
              </button>
            ))}
            <button
              type="button"
              onClick={handleSpeakChapter}
              title={speaking ? 'Stop reading' : 'Listen to opening verses'}
              className={`flex h-7 w-7 items-center justify-center border transition-colors ${
                speaking
                  ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                  : 'border-slate-700/70 text-slate-400 hover:text-slate-100'
              }`}
            >
              {speaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleCopyChapter}
              title="Copy full chapter text"
              className="flex h-7 w-7 items-center justify-center border border-slate-700/70 text-slate-400 transition-colors hover:border-amber-400/60 hover:text-amber-200"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* 12-Language Reader Translator */}
        <div className="mt-2.5 flex flex-wrap items-center gap-2 border border-slate-800 bg-[#050a14] px-2.5 py-1.5">
          <Languages className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span className="text-[11px] text-slate-400">Read in:</span>
          <select
            aria-label="Translate chapter language"
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="flex-1 bg-transparent text-xs text-slate-100 focus:outline-none"
          >
            {READER_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} className="bg-[#050a14]">
                {l.code === 'original' ? 'Original Sanskrit Text' : l.label}
              </option>
            ))}
          </select>
        </div>

        {/* In-chapter search */}
        {chapterData && chapterData.lines.length > 6 && (
          <div className="relative mt-2.5">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search inside this chapter (Devanagari or English)..."
              className="w-full border border-slate-800 bg-[#050a14] py-1.5 pr-3 pl-8 text-[11px] text-slate-200 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Chapter error */}
      {error && (
        <div className="border border-rose-500/40 bg-rose-950/30 p-4 text-xs text-rose-200">
          <p className="font-medium">Could not load this chapter</p>
          <p className="mt-1 text-rose-200/80">{error}</p>
        </div>
      )}

      {/* Chapter loading */}
      {loadingChapter && (
        <div className="flex items-center justify-center gap-2.5 py-12 text-xs text-slate-300">
          <Loader2 className="h-4 w-4 animate-spin text-amber-300" />
          <span>Fetching original text of {activeRef?.label}...</span>
        </div>
      )}

      {/* Full authentic text */}
      {!loadingChapter && chapterData && (
        <article className="border border-slate-700/60 bg-[#060c18] p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 pb-2.5">
            <h3 className="font-sanskrit text-base font-semibold text-amber-200">
              {activeRef?.label || chapterData.title}
            </h3>
            {safeSourceUrl && (
              <a
                href={safeSourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] text-sky-300 hover:text-sky-200"
              >
                <span>Source: vedicheritage.gov.in</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>

          {/* Translated view when a target language is selected */}
          {activeTranslateKey && translating && (
            <div className="mt-4 flex items-center gap-2 border border-amber-400/30 bg-amber-950/20 px-3 py-2.5 text-xs text-amber-200">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Translating {activeRef?.label || bookTitle} into {targetLang}...</span>
            </div>
          )}
          {activeTranslateKey && translateError && (
            <div className="mt-4 border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
              {translateError} (Showing original text below.)
            </div>
          )}
          {activeTranslateKey && translationCache[activeTranslateKey] && (
            <div className="mt-4 border border-emerald-400/30 bg-emerald-950/15 p-3.5">
              <div className="text-[11px] font-semibold tracking-wider text-emerald-300 uppercase">
                Translation · {targetLang}
              </div>
              {translationCache[activeTranslateKey].summary && (
                <p className="mt-1.5 border-b border-emerald-400/20 pb-2 text-xs leading-relaxed text-emerald-100">
                  {translationCache[activeTranslateKey].summary}
                </p>
              )}
              <div className="mt-2.5 space-y-2">
                {translationCache[activeTranslateKey].translatedLines.map((tl, idx) => (
                  <p key={idx} className={`select-text text-emerald-50/95 ${bodyTextSize}`}>
                    {tl}
                  </p>
                ))}
              </div>
            </div>
          )}

          {filteredLines.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              {searchTerm
                ? `No lines match "${searchTerm}".`
                : 'This page hosts reference metadata and official book links below.'}
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {activeTranslateKey && translationCache[activeTranslateKey] && (
                <div className="border-t border-slate-800 pt-3 text-[10px] font-semibold tracking-wider text-amber-300/80 uppercase">
                  Original Sanskrit Text
                </div>
              )}
              {filteredLines.map((line, i) => {
                const isDeva = DEVANAGARI_RE.test(line);
                const isHeading =
                  /^॥.*॥$/.test(line) ||
                  /^(Part|Canto|Adhyaya|Mandal|Kanda|Valli|Khanda|Chapter)\b/i.test(line) ||
                  /^(अथ|इति)\s/.test(line);
                if (isHeading && line.length < 90) {
                  return (
                    <div
                      key={i}
                      className={`pt-2 font-semibold ${
                        isDeva ? 'font-sanskrit text-amber-300' : 'text-sky-200'
                      } ${isDeva ? 'text-base' : 'text-xs tracking-wide uppercase'}`}
                    >
                      {line}
                    </div>
                  );
                }
                if (isDeva) {
                  return (
                    <p
                      key={i}
                      className={`font-sanskrit select-text text-amber-50/95 ${devaTextSize}`}
                    >
                      {line}
                    </p>
                  );
                }
                return (
                  <p key={i} className={`select-text text-slate-300 ${bodyTextSize}`}>
                    {line}
                  </p>
                );
              })}
            </div>
          )}

          {/* Official PDFs / Flipbooks if present */}
          {chapterData.links && chapterData.links.filter((l) => isSafeExternalUrl(l.url)).length > 0 && (
            <div className="mt-5 border-t border-slate-800 pt-4">
              <div className="text-[11px] font-semibold tracking-wider text-amber-300">
                Official Full Books & PDFs (Vedic Heritage / NMM)
              </div>
              <div className="mt-2.5 space-y-2">
                {chapterData.links
                  .filter((l) => isSafeExternalUrl(l.url))
                  .map((lnk) => (
                    <a
                      key={lnk.url}
                      href={lnk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between gap-2 border border-slate-800 bg-[#0b1324] px-3 py-2 text-xs text-sky-200 transition-colors hover:border-amber-400/50 hover:text-amber-100"
                    >
                      <span className="flex min-w-0 items-center gap-2 truncate">
                        <FileText className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                        <span className="truncate">{lnk.label}</span>
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    </a>
                  ))}
              </div>
            </div>
          )}

          {/* Bottom Prev / Next navigation */}
          {entry.chapters.length > 1 && (
            <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-800 pt-3.5">
              <button
                type="button"
                disabled={chapterIdx <= 0}
                onClick={() => setChapterIdx((p) => Math.max(0, p - 1))}
                className="inline-flex items-center gap-1 border border-slate-700/80 px-3 py-1.5 text-xs text-slate-200 transition-colors hover:border-amber-400/60 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={chapterIdx >= entry.chapters.length - 1}
                onClick={() => setChapterIdx((p) => Math.min(entry.chapters.length - 1, p + 1))}
                className="inline-flex items-center gap-1 border border-amber-400/50 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-400/20 disabled:opacity-40"
              >
                Next Chapter
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </article>
      )}
    </div>
  );
}
