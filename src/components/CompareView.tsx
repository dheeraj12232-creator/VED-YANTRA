import { useEffect, useRef, useState } from 'react';
import { Film, GitCompareArrows, Loader2 } from 'lucide-react';
import { SCRIPTURE_CANON } from '../data/canon';
import type { CompareResult, LanguageMode } from '../types/scripture';
import LanguageToggle from './LanguageToggle';

interface CompareViewProps {
  language: LanguageMode;
  onChangeLanguage: (mode: LanguageMode) => void;
  initialLeftTitle?: string;
  onWatchCompareStory: (leftTitle: string, rightTitle: string, theme?: string) => void;
}

const PRESET_PAIRS: Array<{ left: string; right: string; theme: string }> = [
  { left: 'Bhagavad Gita', right: 'Isha Upanishad', theme: 'Karma Yoga (doing duty without stress)' },
  { left: 'Yoga Sutras', right: 'Ashtavakra Gita', theme: 'Finding peace of mind' },
  { left: 'Valmiki Ramayana', right: 'Ramcharitmanas', theme: 'Dharma and devotion (bhakti)' },
  { left: 'Rigveda', right: 'Mandukya Upanishad', theme: 'One truth behind everything' },
];

export default function CompareView({
  language,
  onChangeLanguage,
  initialLeftTitle,
  onWatchCompareStory,
}: CompareViewProps) {
  const [leftTitle, setLeftTitle] = useState(initialLeftTitle || 'Bhagavad Gita');
  const [rightTitle, setRightTitle] = useState('Yoga Sutras');
  const [focusTheme, setFocusTheme] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompareResult | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (initialLeftTitle) {
      setLeftTitle(initialLeftTitle);
    }
  }, [initialLeftTitle]);

  const runCompare = async (
    left: string,
    right: string,
    theme: string,
    targetLang: LanguageMode = language
  ) => {
    const a = left.trim();
    const b = right.trim();
    if (!a || !b) return;
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/scripture/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leftTitle: a,
          rightTitle: b,
          focusTheme: theme.trim(),
          language: targetLang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not compare scriptures.');
      }
      if (reqId !== requestIdRef.current) return;
      setResult(data as CompareResult);
    } catch (err) {
      if (reqId !== requestIdRef.current) return;
      setError(err instanceof Error ? err.message : 'Unable to connect right now.');
    } finally {
      if (reqId === requestIdRef.current) {
        setLoading(false);
      }
    }
  };

  const handleLanguageChange = (nextLang: LanguageMode) => {
    onChangeLanguage(nextLang);
    if (result) {
      void runCompare(leftTitle, rightTitle, focusTheme, nextLang);
    }
  };

  return (
    <main className="cosmic-page-aura mx-auto w-full max-w-5xl px-5 pt-24 pb-20 sm:px-8">
      <div className="border-b border-slate-800 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-sky-300">Side-by-Side Guide</div>
          <LanguageToggle value={language} onChange={handleLanguageChange} compact />
        </div>
        <h1 className="headline-balance mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Compare Any Two Scriptures
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300">
          Pick or type any two texts (even in Hinglish like &ldquo;Geeta&rdquo;, &ldquo;Ramayan&rdquo;, or &ldquo;Shiv Puran&rdquo;) to see what they share and how they differ in simple language.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runCompare(leftTitle, rightTitle, focusTheme);
          }}
          className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-[1fr_1fr_1.1fr_auto]"
        >
          <div>
            <label htmlFor="compare-left" className="block text-[11px] text-slate-400">
              First text
            </label>
            <input
              id="compare-left"
              list="scripture-options"
              value={leftTitle}
              onChange={(e) => setLeftTitle(e.target.value)}
              className="mt-1 w-full border border-slate-700/80 bg-[#080e1b] px-3 py-2.5 text-sm text-white focus:border-amber-400/70 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="compare-right" className="block text-[11px] text-slate-400">
              Second text
            </label>
            <input
              id="compare-right"
              list="scripture-options"
              value={rightTitle}
              onChange={(e) => setRightTitle(e.target.value)}
              className="mt-1 w-full border border-slate-700/80 bg-[#080e1b] px-3 py-2.5 text-sm text-white focus:border-amber-400/70 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="compare-theme" className="block text-[11px] text-slate-400">
              Topic (optional)
            </label>
            <input
              id="compare-theme"
              value={focusTheme}
              onChange={(e) => setFocusTheme(e.target.value)}
              placeholder="e.g. dharma, bhakti, peace of mind"
              className="mt-1 w-full border border-slate-700/80 bg-[#080e1b] px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading || !leftTitle.trim() || !rightTitle.trim()}
              className="holo-cta-sheen holo-cta-primary inline-flex h-[42px] w-full items-center justify-center gap-2 whitespace-nowrap px-5 text-xs font-semibold text-[#050811] transition-all disabled:opacity-50 md:w-auto"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <GitCompareArrows className="h-3.5 w-3.5" />
              )}
              <span>Compare</span>
            </button>
          </div>
        </form>

        <datalist id="scripture-options">
          {SCRIPTURE_CANON.map((item) => (
            <option key={item.id} value={item.title} />
          ))}
        </datalist>

        <div className="holo-scroll mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {PRESET_PAIRS.map((pair) => (
            <button
              key={`${pair.left}-${pair.right}`}
              type="button"
              onClick={() => {
                setLeftTitle(pair.left);
                setRightTitle(pair.right);
                setFocusTheme(pair.theme);
                void runCompare(pair.left, pair.right, pair.theme);
              }}
              className="shrink-0 whitespace-nowrap border border-slate-800 bg-[#091120] px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-sky-400/50 hover:text-sky-200"
            >
              {pair.left} vs {pair.right}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-amber-300" />
          <p className="mt-3 text-sm text-slate-300">
            Comparing {leftTitle} and {rightTitle} in{' '}
            {language === 'hindi' ? 'हिन्दी' : language === 'hinglish' ? 'Hinglish' : 'English'}...
          </p>
        </div>
      )}

      {error && (
        <div className="mt-8 border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      {!result && !loading && !error && (
        <div className="mt-10 border border-slate-800/90 bg-[#080e1b] p-8 text-center text-sm text-slate-400">
          Choose two texts above or tap any popular pair to see a clear comparison.
        </div>
      )}

      {result && !loading && (
        <div className="holo-fade-up mt-8 space-y-8">
          <section className="holo-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-baseline gap-2 text-xs text-amber-300">
                <span>{result.leftTitle}</span>
                <span aria-hidden="true">·</span>
                <span>{result.rightTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => onWatchCompareStory(result.leftTitle, result.rightTitle, focusTheme)}
                className="holo-cta-sheen inline-flex items-center gap-1.5 border border-amber-400/70 bg-amber-400/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-colors hover:bg-amber-400/25"
              >
                <Film className="h-3.5 w-3.5" />
                <span>Watch Story Video</span>
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-200">{result.synthesis}</p>
          </section>

          <section>
            <h2 className="border-b border-slate-800 pb-2 text-sm font-semibold text-amber-300">
              Main Differences
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Topic</th>
                    <th className="py-2.5 pr-4 font-medium text-amber-200">{result.leftTitle}</th>
                    <th className="py-2.5 font-medium text-sky-200">{result.rightTitle}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {result.keyDifferences.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-3.5 pr-4 align-top font-medium text-white">
                        {row.aspect}
                      </td>
                      <td className="py-3.5 pr-4 align-top leading-relaxed text-slate-300">
                        {row.left}
                      </td>
                      <td className="py-3.5 align-top leading-relaxed text-slate-300">
                        {row.right}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="border-b border-slate-800 pb-2 text-sm font-semibold text-sky-300">
              What They Share
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              {result.sharedFoundations.map((item, idx) => (
                <div key={idx} className="holo-card p-4 transition-all duration-200 hover:-translate-y-0.5">
                  <h3 className="text-sm font-medium text-white">{item.theme}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {item.explanation}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="border-b border-slate-800 pb-2 text-sm font-semibold text-slate-200">
              What to Read First
            </h2>
            <div className="mt-4 divide-y divide-slate-800/80">
              {result.recommendedReadings.map((read, idx) => (
                <div key={idx} className="py-3 first:pt-0">
                  <div className="text-xs font-semibold text-amber-200">
                    {read.text} · <span className="font-mono-tabular text-slate-400">{read.section}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{read.reason}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-amber-400/25 bg-amber-950/15 p-5 text-sm leading-relaxed text-slate-200">
            {result.closingInsight}
          </section>
        </div>
      )}
    </main>
  );
}
