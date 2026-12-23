import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Loader2, Search, X } from 'lucide-react';
import { SAMPLE_ARCHIVE_QUERIES, SCRIPTURE_MAP } from '../data/canon';
import type { ArchiveAnswer, LanguageMode } from '../types/scripture';
import LanguageToggle from './LanguageToggle';

interface AskArchiveModalProps {
  open: boolean;
  language: LanguageMode;
  onChangeLanguage: (mode: LanguageMode) => void;
  onClose: () => void;
  onSelectScriptureIds: (ids: string[]) => void;
  onOpenScripture: (id: string) => void;
}

export default function AskArchiveModal({
  open,
  language,
  onChangeLanguage,
  onClose,
  onSelectScriptureIds,
  onOpenScripture,
}: AskArchiveModalProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ArchiveAnswer | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const submitQuery = async (text: string, targetLang: LanguageMode = language) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    const reqId = ++requestIdRef.current;
    setQuery(cleaned);
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/scripture/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: cleaned, language: targetLang }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not get an answer.');
      }
      if (reqId !== requestIdRef.current) return;
      const answer = data as ArchiveAnswer;
      setResult(answer);
      const validIds = (answer.relatedScriptureIds || []).filter((id) => Boolean(SCRIPTURE_MAP[id]));
      if (validIds.length > 0) {
        onSelectScriptureIds(validIds);
      }
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setError(err instanceof Error ? err.message : 'Unable to connect right now.');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  };

  const handleLanguageSwitch = (nextLang: LanguageMode) => {
    onChangeLanguage(nextLang);
    if (result && query.trim()) {
      void submitQuery(query, nextLang);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ask a question"
      className="holo-backdrop-in fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-14 md:pt-20"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="holo-modal-in relative flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden border border-slate-700/80 bg-[#080e1b] shadow-2xl">
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 h-3.5 w-3.5 border-t border-l border-amber-400/70" />
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 h-3.5 w-3.5 border-t border-r border-amber-400/70" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 h-3.5 w-3.5 border-b border-l border-sky-400/60" />
        <span aria-hidden="true" className="pointer-events-none absolute right-1.5 bottom-1.5 h-3.5 w-3.5 border-r border-b border-sky-400/60" />
        {/* Search Bar Header */}
        <div className="border-b border-slate-800 px-4 py-3.5">
          <div className="flex items-center gap-3">
            <Search className="h-4 w-4 shrink-0 text-amber-300" />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submitQuery(query);
              }}
              className="flex flex-1 items-center gap-2"
            >
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask in English, Hinglish, or Hindi (e.g. Gita 2.47 ka matlab batao)"
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="holo-cta-sheen shrink-0 whitespace-nowrap bg-amber-400 px-4 py-1.5 text-xs font-semibold text-[#050811] transition-colors hover:bg-amber-300 disabled:opacity-50"
              >
                {loading ? 'Searching' : 'Ask'}
              </button>
            </form>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close question panel"
              className="flex h-8 w-8 shrink-0 items-center justify-center text-slate-400 transition-colors hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>Reply language:</span>
            <LanguageToggle value={language} onChange={handleLanguageSwitch} compact />
          </div>
        </div>

        {/* Content */}
        <div className="holo-scroll flex-1 overflow-y-auto px-5 py-5">
          {!result && !loading && !error && (
            <div>
              <p className="text-xs leading-relaxed text-slate-400">
                Ask anything about Vedas, Upanishads, Puranas, Ramayana, Mahabharata, Gita, or any Grantha — type naturally in English, mixed Hinglish, or Hindi.
              </p>
              <div className="mt-4 divide-y divide-slate-800/70">
                {SAMPLE_ARCHIVE_QUERIES.map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => void submitQuery(sample)}
                    className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm text-slate-200 transition-colors hover:text-amber-200"
                  >
                    <span>{sample}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading && (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-amber-300" />
              <p className="mt-3 text-sm text-slate-300">
                Finding your answer in{' '}
                {language === 'hindi' ? 'हिन्दी' : language === 'hinglish' ? 'Hinglish' : 'English'}...
              </p>
            </div>
          )}

          {error && (
            <div className="border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
              <p className="font-medium">Could not get an answer</p>
              <p className="mt-1 text-xs text-rose-200/80">{error}</p>
            </div>
          )}

          {result && !loading && (
            <div className="holo-fade-up space-y-5">
              <div>
                <h2 className="headline-balance text-xl font-semibold text-white">
                  {result.headline}
                </h2>
                <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                  {result.answer}
                </p>
              </div>

              {result.keyTakeaways?.length > 0 && (
                <div className="border-t border-slate-800 pt-4">
                  <h3 className="text-xs font-semibold text-amber-300">Main Points</h3>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
                    {result.keyTakeaways.map((point, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="font-mono-tabular text-slate-500">0{idx + 1}.</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.featuredShloka && result.featuredShloka.devanagari && (
                <div className="border border-slate-700/70 bg-[#0b1324] p-4">
                  <div className="font-mono-tabular text-xs text-amber-200/90">
                    {result.featuredShloka.reference}
                  </div>
                  <p className="font-sanskrit mt-2 text-base leading-loose text-amber-100">
                    {result.featuredShloka.devanagari}
                  </p>
                  <p className="font-editorial mt-1.5 text-sm italic text-slate-300">
                    {result.featuredShloka.transliteration}
                  </p>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
                    <span className="mr-1.5 text-slate-400">English:</span>
                    {result.featuredShloka.englishMeaning}
                  </p>
                  <p className="font-sanskrit mt-1.5 text-xs text-sky-200/90">
                    <span className="mr-1.5 font-sans text-slate-400">हिन्दी:</span>
                    {result.featuredShloka.hindiMeaning}
                  </p>
                </div>
              )}

              {result.citations?.length > 0 && (
                <div className="border-t border-slate-800 pt-4">
                  <h3 className="text-xs font-semibold text-sky-300">Where to Read It</h3>
                  <div className="mt-2.5 space-y-2">
                    {result.citations.map((cit, idx) => (
                      <div key={idx} className="border border-slate-800 bg-[#0a1221] px-3.5 py-2.5">
                        <div className="text-xs font-medium text-white">
                          {cit.text} · <span className="font-mono-tabular text-slate-400">{cit.reference}</span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-300">{cit.insight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.relatedScriptureIds?.some((id) => Boolean(SCRIPTURE_MAP[id])) && (
                <div className="border-t border-slate-800 pt-4">
                  <h3 className="text-xs font-semibold text-slate-300">Open in 3D View</h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {result.relatedScriptureIds
                      .filter((id) => Boolean(SCRIPTURE_MAP[id]))
                      .map((id) => {
                        const node = SCRIPTURE_MAP[id];
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => {
                              onOpenScripture(id);
                              onClose();
                            }}
                            className="border border-slate-700 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:border-amber-400/60"
                          >
                            {node.title}
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {result.followUpQuestions?.length > 0 && (
                <div className="border-t border-slate-800 pt-4">
                  <h3 className="text-xs font-semibold text-slate-400">Next Questions</h3>
                  <div className="mt-2 space-y-1.5">
                    {result.followUpQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void submitQuery(q)}
                        className="flex w-full items-center justify-between gap-2 text-left text-xs text-slate-300 transition-colors hover:text-amber-200"
                      >
                        <span>{q}</span>
                        <ArrowRight className="h-3 w-3 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
