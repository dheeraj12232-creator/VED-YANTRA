import { useEffect, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ExternalLink,
  Film,
  GitCompareArrows,
  Loader2,
  Search,
  Volume2,
  X,
} from 'lucide-react';
import { LAYER_MAP, SCRIPTURE_MAP } from '../data/canon';
import { findDeityByName } from '../data/deities';
import type {
  DeityNode,
  InspectMode,
  LanguageMode,
  SavedBookmark,
  ScriptureDossier,
  ScriptureNode,
  ShlokaEntry,
} from '../types/scripture';
import LanguageToggle from './LanguageToggle';
import StoryVideoPlayer from './StoryVideoPlayer';
import VedicHeritageReader from './VedicHeritageReader';
import BhagavadGitaReader from './BhagavadGitaReader';
import { hasVedicHeritageBook } from '../lib/vedicHeritage';
import { getBookChapters } from '../data/bookChapters';
import { buildInstantOfflineDossier } from '../data/instantBookContent';
import { getBookArchiveLinks, isAllowedArchiveUrl } from '../data/fullBookSources';

interface ScriptureInspectorProps {
  scripture: ScriptureNode | null;
  language: LanguageMode;
  onChangeLanguage: (mode: LanguageMode) => void;
  onClose: () => void;
  onJumpToScripture: (idOrTitle: string) => void;
  onOpenDeity: (deity: DeityNode) => void;
  onCompareScripture: (title: string) => void;
  bookmarks: SavedBookmark[];
  onToggleBookmark: (entry: SavedBookmark) => void;
  externalFocusSection?: { text: string; seq: number } | null;
  onDossierChapters?: (items: Array<{ label: string; detail: string }>) => void;
}

const MODE_TABS: Array<{ id: InspectMode; label: string }> = [
  { id: 'fulltext', label: 'Full Book' },
  { id: 'chapters', label: 'Chapters' },
  { id: 'overview', label: 'Simple Guide' },
  { id: 'video', label: 'Story Video' },
  { id: 'verses', label: 'Shlokas' },
  { id: 'philosophy', label: 'Life Lessons' },
  { id: 'deities', label: 'Gods & Sages' },
  { id: 'story', label: 'Story & Parts' },
];

export default function ScriptureInspector({
  scripture,
  language,
  onChangeLanguage,
  onClose,
  onJumpToScripture,
  onOpenDeity,
  onCompareScripture,
  bookmarks,
  onToggleBookmark,
  externalFocusSection = null,
  onDossierChapters,
}: ScriptureInspectorProps) {
  const [mode, setMode] = useState<InspectMode>('overview');
  const [focusInput, setFocusInput] = useState('');
  const [activeFocus, setActiveFocus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dossier, setDossier] = useState<ScriptureDossier | null>(null);
  const [cache, setCache] = useState<Record<string, ScriptureDossier>>({});
  const [speakingRef, setSpeakingRef] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const hasOfflineFullBook =
      scripture && (scripture.id === 'bhagavad-gita' || hasVedicHeritageBook(scripture.id));
    setMode(hasOfflineFullBook ? 'fulltext' : 'overview');
    setFocusInput('');
    setActiveFocus('');
    setError(null);
    setDossier(null);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingRef(null);
  }, [scripture?.id]);

  useEffect(() => {
    if (!externalFocusSection?.text || !scripture) return;
    setMode('story');
    setFocusInput(externalFocusSection.text);
    setActiveFocus(externalFocusSection.text);
  }, [externalFocusSection?.seq, scripture?.id]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!scripture) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scripture, onClose]);

  const fetchDossier = async (
    targetNode: ScriptureNode,
    targetMode: InspectMode,
    focusSection: string,
    targetLang: LanguageMode
  ) => {
    const reqId = ++requestIdRef.current;
    const cacheKey = `${targetNode.id}::${targetMode}::${targetLang}::${focusSection.trim().toLowerCase()}`;
    if (cache[cacheKey]) {
      setDossier(cache[cacheKey]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    // Show rich offline guide instantly when there is no cached AI response yet, so books never look blank
    if (!focusSection) {
      setDossier((prev) =>
        prev && prev.scriptureId === targetNode.id
          ? prev
          : buildInstantOfflineDossier(targetNode, targetMode)
      );
    }
    try {
      const resp = await fetch('/api/scripture/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scriptureId: targetNode.id,
          title: targetNode.title,
          mode: targetMode,
          focusSection,
          language: targetLang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not load scripture details.');
      }
      if (reqId !== requestIdRef.current) return;
      const parsed = data as ScriptureDossier;
      setCache((prev) => ({ ...prev, [cacheKey]: parsed }));
      setDossier(parsed);
      if (parsed.structuralBreakdown && parsed.structuralBreakdown.length >= 3 && !focusSection) {
        onDossierChapters?.(parsed.structuralBreakdown);
      }
    } catch {
      if (reqId !== requestIdRef.current) return;
      // Graceful offline fallback: keep full instant guide visible with NO dead error box
      setDossier((prev) => prev || buildInstantOfflineDossier(targetNode, targetMode));
      setError(null);
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (!scripture || mode === 'video' || mode === 'fulltext' || mode === 'chapters') return;
    void fetchDossier(scripture, mode, activeFocus, language);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scripture?.id, mode, activeFocus, language]);

  if (!scripture) return null;

  const layer = LAYER_MAP[scripture.layer];
  const scriptureBookmarkId = `scripture-${scripture.id}`;
  const isScriptureSaved = bookmarks.some((b) => b.id === scriptureBookmarkId);

  const speakMeaning = (shloka: ShlokaEntry) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speakingRef === shloka.reference) {
      setSpeakingRef(null);
      return;
    }
    const textToRead =
      language === 'hindi' ? shloka.hindiMeaning : shloka.englishMeaning;
    const utter = new SpeechSynthesisUtterance(`${shloka.reference}. ${textToRead}`);
    if (language === 'hindi') utter.lang = 'hi-IN';
    else utter.lang = 'en-IN';
    utter.rate = 0.94;
    utter.onend = () => setSpeakingRef(null);
    utter.onerror = () => setSpeakingRef(null);
    setSpeakingRef(shloka.reference);
    window.speechSynthesis.speak(utter);
  };

  const handleFocusSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'fulltext' || mode === 'chapters') setMode('overview');
    setActiveFocus(focusInput.trim());
  };

  return (
    <aside
      role="dialog"
      aria-label={`${scripture.title} details`}
      className="holo-drawer-in fixed top-16 right-0 bottom-0 z-30 flex w-full max-w-xl flex-col border-l border-slate-700/60 bg-[#080e1b]/95 text-[#e6ecf5] shadow-2xl"
    >
      {/* Header */}
      <div className="shrink-0 border-b border-slate-700/60 px-5 pt-4 pb-3.5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
              <span style={{ color: layer.cssColor }}>
                {layer.label} · {layer.sanskritLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{scripture.estimatedVerses}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                {scripture.title}
              </h2>
              <span className="font-sanskrit text-base text-amber-200/90">
                {scripture.sanskrit}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              {scripture.tradition} · {scripture.structure}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onToggleBookmark({
                  id: scriptureBookmarkId,
                  type: 'scripture',
                  title: scripture.title,
                  subtitle: `${scripture.sanskrit} · ${scripture.categoryLabel}`,
                  scriptureId: scripture.id,
                  content: dossier?.summary || scripture.summary,
                  savedAt: new Date().toISOString(),
                })
              }
              title={isScriptureSaved ? 'Remove saved text' : 'Save this text'}
              className="flex h-9 w-9 items-center justify-center border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-amber-400/60 hover:text-amber-200"
            >
              {isScriptureSaved ? (
                <BookmarkCheck className="h-4 w-4 text-amber-300" />
              ) : (
                <Bookmark className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onCompareScripture(scripture.title)}
              title="Compare with another text"
              className="flex h-9 w-9 items-center justify-center border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-sky-400/60 hover:text-sky-200"
            >
              <GitCompareArrows className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close guide"
              className="flex h-9 w-9 items-center justify-center border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Language switch */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] text-slate-400">Explain in:</span>
          <LanguageToggle value={language} onChange={onChangeLanguage} compact />
        </div>

        {/* Mode selector tabs */}
        <div className="holo-scroll mt-3 flex items-center gap-1 overflow-x-auto pb-0.5">
          {MODE_TABS.filter(
            (tab) =>
              tab.id !== 'fulltext' ||
              scripture.id === 'bhagavad-gita' ||
              hasVedicHeritageBook(scripture.id)
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-amber-400 text-amber-200'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.id === 'fulltext' && <BookOpen className="h-3.5 w-3.5 text-emerald-300" />}
                {tab.id === 'video' && <Film className="h-3.5 w-3.5 text-amber-300" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Chapter / Verse / Hinglish Question bar */}
        <form onSubmit={handleFocusSubmit} className="mt-3 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={focusInput}
              onChange={(e) => setFocusInput(e.target.value)}
              placeholder="Ask in English, Hinglish or Hindi (e.g. ch 2 shloka 47 samjhao)"
              className="w-full border border-slate-700/80 bg-[#050a14] py-2 pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="holo-cta-sheen shrink-0 whitespace-nowrap bg-amber-400 px-3.5 py-2 text-xs font-semibold text-[#050811] transition-colors hover:bg-amber-300"
          >
            Ask
          </button>
          {activeFocus && (
            <button
              type="button"
              onClick={() => {
                setFocusInput('');
                setActiveFocus('');
              }}
              className="shrink-0 whitespace-nowrap border border-slate-700 px-2.5 py-2 text-xs text-slate-300 hover:border-slate-500 hover:text-white"
            >
              Clear
            </button>
          )}
        </form>

        {/* Suggested quick prompts */}
        <div className="holo-scroll mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5 text-[11px]">
          {scripture.suggestedPrompts.slice(0, 3).map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                setFocusInput(prompt);
                setActiveFocus(prompt);
              }}
              className="shrink-0 whitespace-nowrap border border-slate-700/60 bg-slate-900/50 px-2.5 py-1 text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-200"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="holo-scroll flex-1 overflow-y-auto px-5 py-5">
        {mode === 'fulltext' ? (
          <div className="holo-fade-up">
            {scripture.id === 'bhagavad-gita' ? (
              <BhagavadGitaReader accentHex={layer.cssColor} />
            ) : (
              <VedicHeritageReader
                bookId={scripture.id}
                bookTitle={scripture.title}
                accentHex={layer.cssColor}
              />
            )}
          </div>
        ) : mode === 'chapters' ? (
          <div className="holo-fade-up space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h3 className="text-xs font-semibold tracking-wider text-amber-300">
                All Chapters & Complete Descriptions
              </h3>
              <span className="text-[11px] text-slate-400">
                {getBookChapters(scripture).length} sections
              </span>
            </div>
            {getBookChapters(scripture).map((ch) => (
              <article
                key={`${scripture.id}-ch-${ch.number}`}
                className="border border-slate-800 bg-[#091224] p-4 transition-colors hover:border-amber-400/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: layer.cssColor }}
                    >
                      {ch.label}
                    </span>
                    <h4 className="mt-0.5 text-sm font-semibold text-white">
                      {ch.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFocusInput(ch.focusQuery);
                      setActiveFocus(ch.focusQuery);
                      setMode('story');
                    }}
                    className="shrink-0 border border-slate-700/80 bg-[#050a14] px-2.5 py-1 text-[10px] font-medium text-amber-200 transition-colors hover:border-amber-400/60 hover:bg-amber-400/10"
                  >
                    Read Deep
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {ch.description}
                </p>
                {ch.keyHighlight && (
                  <p className="mt-2 border-l-2 border-amber-400/50 pl-2.5 text-[11px] text-amber-200/90">
                    {ch.keyHighlight}
                  </p>
                )}
              </article>
            ))}

            {/* Verified Complete Full-Book Archives (Itihasas, 18 Puranas, Upanishads & Sutras) */}
            {(() => {
              const archives = getBookArchiveLinks(scripture.id).filter((l) => isAllowedArchiveUrl(l.url));
              if (archives.length === 0) return null;
              return (
                <div className="mt-5 border border-emerald-400/25 bg-[#071222] p-4">
                  <div className="text-[11px] font-semibold tracking-wider text-emerald-300">
                    Read Complete Original Book Online ({scripture.title})
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Verified open digital scripture libraries for full chapters, commentaries &amp; multi-language reading.
                  </p>
                  <div className="mt-3 space-y-2">
                    {archives.map((lnk) => (
                      <a
                        key={lnk.url}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 border border-slate-800 bg-[#050a14] px-3 py-2 text-xs text-sky-200 transition-colors hover:border-amber-400/50 hover:text-amber-100"
                      >
                        <span className="min-w-0 truncate">
                          {lnk.label}{' '}
                          <span className="text-[10px] text-slate-400">· {lnk.languages}</span>
                        </span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      </a>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        ) : mode === 'video' ? (
          <div className="holo-fade-up">
            <StoryVideoPlayer
              subjectKind="scripture"
              subjectId={scripture.id}
              title={scripture.title}
              sanskrit={scripture.sanskrit}
              accentHex={layer.cssColor}
              language={language}
              compact
              initialFocusTopic={activeFocus}
            />
          </div>
        ) : (
          <>
        {activeFocus && (
          <div className="mb-4 flex items-center justify-between border border-sky-400/30 bg-sky-950/25 px-3 py-2 text-xs text-sky-200">
            <span className="truncate">Your topic: {activeFocus}</span>
          </div>
        )}

        {loading && !dossier && (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Loader2 className="h-6 w-6 animate-spin text-amber-300" />
            <p className="mt-3 text-sm text-slate-300">
              Loading {scripture.title} in{' '}
              {language === 'hindi' ? 'हिन्दी' : language === 'hinglish' ? 'Hinglish' : 'English'}...
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Preparing shlokas, simple meaning, and connected scriptures.
            </p>
          </div>
        )}

        {error && (
          <div className="border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
            <p className="font-medium">Could not load this section</p>
            <p className="mt-1 text-xs text-rose-200/80">{error}</p>
            <button
              type="button"
              onClick={() => void fetchDossier(scripture, mode, activeFocus, language)}
              className="mt-3 border border-rose-400/50 px-3 py-1.5 text-xs font-medium text-rose-100 hover:bg-rose-900/40"
            >
              Try Again
            </button>
          </div>
        )}

        {!dossier && !loading && !error && (
          <p className="text-sm leading-relaxed text-slate-300">{scripture.summary}</p>
        )}

        {dossier && (
          <div
            key={`${scripture.id}-${mode}-${language}`}
            className={`holo-fade-up space-y-6 transition-opacity ${loading ? 'opacity-50' : 'opacity-100'}`}
          >
            <section>
              <div className="text-xs text-slate-400">{dossier.eraOrLineage}</div>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">{dossier.summary}</p>
            </section>

            {/* Shlokas */}
            {dossier.shlokas && dossier.shlokas.length > 0 && (
              <section className="space-y-4">
                <h3 className="border-b border-slate-800 pb-1.5 text-xs font-semibold tracking-wider text-amber-300">
                  Original Shlokas & Simple Meaning
                </h3>
                {dossier.shlokas.map((shloka, idx) => {
                  const shlokaId = `shloka-${scripture.id}-${shloka.reference}`;
                  const isSaved = bookmarks.some((b) => b.id === shlokaId);
                  return (
                    <article
                      key={`${shloka.reference}-${idx}`}
                      className="border border-slate-700/60 bg-[#0b1324] p-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-mono-tabular text-amber-200/90">
                          {shloka.reference}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => speakMeaning(shloka)}
                            title="Listen to meaning"
                            className={`flex h-7 w-7 items-center justify-center border border-slate-700/70 transition-colors ${
                              speakingRef === shloka.reference
                                ? 'border-amber-400/60 text-amber-300'
                                : 'text-slate-400 hover:text-slate-100'
                            }`}
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onToggleBookmark({
                                id: shlokaId,
                                type: 'shloka',
                                title: `${scripture.title} — ${shloka.reference}`,
                                subtitle: scripture.sanskrit,
                                scriptureId: scripture.id,
                                reference: shloka.reference,
                                devanagari: shloka.devanagari,
                                transliteration: shloka.transliteration,
                                content: `${shloka.englishMeaning}\n\n${shloka.hindiMeaning}`,
                                savedAt: new Date().toISOString(),
                              })
                            }
                            title={isSaved ? 'Remove saved verse' : 'Save verse'}
                            className="flex h-7 w-7 items-center justify-center border border-slate-700/70 text-slate-400 transition-colors hover:border-amber-400/60 hover:text-amber-200"
                          >
                            {isSaved ? (
                              <BookmarkCheck className="h-3.5 w-3.5 text-amber-300" />
                            ) : (
                              <Bookmark className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      <p className="font-sanskrit mt-3 text-lg leading-loose text-amber-100">
                        {shloka.devanagari}
                      </p>
                      <p className="font-editorial mt-2 text-sm italic text-slate-300">
                        {shloka.transliteration}
                      </p>

                      <div className="mt-3 border-t border-slate-800/90 pt-3 text-xs leading-relaxed text-slate-400">
                        <span className="font-medium text-slate-300">Word meaning: </span>
                        {shloka.wordByWord}
                      </div>

                      <div className="mt-3 space-y-2 text-sm leading-relaxed">
                        <p className="text-slate-100">
                          <span className="mr-1.5 text-xs text-slate-400">English:</span>
                          {shloka.englishMeaning}
                        </p>
                        <p className="font-sanskrit text-sm text-sky-200/90">
                          <span className="mr-1.5 font-sans text-xs text-slate-400">हिन्दी:</span>
                          {shloka.hindiMeaning}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}

            {/* Main Teachings */}
            {dossier.coreTeachings && dossier.coreTeachings.length > 0 && (
              <section>
                <h3 className="border-b border-slate-800 pb-1.5 text-xs font-semibold tracking-wider text-amber-300">
                  Main Teachings
                </h3>
                <div className="mt-3 divide-y divide-slate-800/80">
                  {dossier.coreTeachings.map((item, idx) => (
                    <div key={idx} className="py-3 first:pt-0">
                      <div className="text-sm font-medium text-white">{item.title}</div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {item.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Chapters & Structure */}
            {dossier.structuralBreakdown && dossier.structuralBreakdown.length > 0 && (
              <section>
                <h3 className="border-b border-slate-800 pb-1.5 text-xs font-semibold tracking-wider text-amber-300">
                  Chapters & Structure
                </h3>
                <div className="mt-3 space-y-2.5">
                  {dossier.structuralBreakdown.map((part, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col gap-0.5 border border-slate-800 bg-[#0a1221] px-3.5 py-2.5"
                    >
                      <span className="text-xs font-semibold text-sky-200">{part.label}</span>
                      <span className="text-xs leading-relaxed text-slate-300">{part.detail}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Gods, Sages & Speakers */}
            {dossier.keyFiguresAndDeities && dossier.keyFiguresAndDeities.length > 0 && (
              <section>
                <h3 className="border-b border-slate-800 pb-1.5 text-xs font-semibold tracking-wider text-amber-300">
                  Gods, Sages & Speakers
                </h3>
                <div className="mt-3 divide-y divide-slate-800/80">
                  {dossier.keyFiguresAndDeities.map((fig, idx) => {
                    const matchedDeity = findDeityByName(fig.name);
                    if (matchedDeity) {
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onOpenDeity(matchedDeity)}
                          className="flex w-full items-start justify-between gap-3 py-2.5 text-left transition-colors first:pt-0 hover:text-amber-200"
                        >
                          <div>
                            <div className="text-xs font-semibold text-amber-200">
                              {fig.name}
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                              {fig.role}
                            </p>
                          </div>
                          <span className="shrink-0 text-[11px] text-sky-300">
                            Open Universe
                          </span>
                        </button>
                      );
                    }
                    return (
                      <div key={idx} className="py-2.5 first:pt-0">
                        <div className="text-xs font-semibold text-white">{fig.name}</div>
                        <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{fig.role}</p>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Everyday Meaning */}
            {dossier.practicalInsight && (
              <section className="border border-amber-400/25 bg-amber-950/15 p-4">
                <h3 className="text-xs font-semibold text-amber-300">Everyday Meaning</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {dossier.practicalInsight}
                </p>
              </section>
            )}

            {/* Key Ideas */}
            {dossier.relatedConcepts && dossier.relatedConcepts.length > 0 && (
              <section>
                <h3 className="border-b border-slate-800 pb-1.5 text-xs font-semibold tracking-wider text-slate-300">
                  Key Ideas
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  {dossier.relatedConcepts.join(' · ')}
                </p>
              </section>
            )}

            {/* Connected Texts */}
            {dossier.crossReferences && dossier.crossReferences.length > 0 && (
              <section>
                <h3 className="border-b border-slate-800 pb-1.5 text-xs font-semibold tracking-wider text-sky-300">
                  Connected Scriptures
                </h3>
                <div className="mt-3 space-y-2">
                  {dossier.crossReferences.map((ref, idx) => {
                    const catalogMatch = ref.id ? SCRIPTURE_MAP[ref.id] : undefined;
                    return (
                      <button
                        key={`${ref.title}-${idx}`}
                        type="button"
                        onClick={() => onJumpToScripture(catalogMatch ? catalogMatch.id : ref.title)}
                        className="flex w-full items-start justify-between gap-3 border border-slate-800 bg-[#091120] p-3 text-left transition-colors hover:border-sky-400/50 hover:bg-[#0d182d]"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs font-semibold text-sky-200">
                            <BookOpen className="h-3.5 w-3.5 shrink-0" />
                            <span>{catalogMatch ? catalogMatch.title : ref.title}</span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-400">
                            {ref.reason}
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] text-slate-400">Open</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
          </>
        )}
      </div>
    </aside>
  );
}
