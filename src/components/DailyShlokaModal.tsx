import { useEffect, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Shuffle,
  Volume2,
  X,
} from 'lucide-react';
import { DAILY_SHLOKAS, getTodayShlokaIndex } from '../data/dailyShlokas';
import type { LanguageMode, SavedBookmark } from '../types/scripture';
import LanguageToggle from './LanguageToggle';

interface DailyShlokaModalProps {
  open: boolean;
  language: LanguageMode;
  onChangeLanguage: (mode: LanguageMode) => void;
  onClose: () => void;
  onOpenScripture: (scriptureId: string) => void;
  bookmarks: SavedBookmark[];
  onToggleBookmark: (entry: SavedBookmark) => void;
}

export default function DailyShlokaModal({
  open,
  language,
  onChangeLanguage,
  onClose,
  onOpenScripture,
  bookmarks,
  onToggleBookmark,
}: DailyShlokaModalProps) {
  const [index, setIndex] = useState<number>(() => getTodayShlokaIndex());
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!open) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setSpeaking(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const shloka = DAILY_SHLOKAS[index % DAILY_SHLOKAS.length];
  const bookmarkId = `daily-${shloka.id}`;
  const isSaved = bookmarks.some((b) => b.id === bookmarkId);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const handleListen = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speaking) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const spokenText =
      language === 'hindi'
        ? shloka.hindi
        : language === 'hinglish'
          ? shloka.hinglish
          : shloka.english;
    const utter = new SpeechSynthesisUtterance(`${shloka.sourceTitle}. ${spokenText}`);
    utter.lang = language === 'hindi' ? 'hi-IN' : 'en-IN';
    utter.rate = 0.94;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleCopy = async () => {
    const text = `${shloka.sourceTitle} (${shloka.reference})\n\n${shloka.devanagari}\n${shloka.transliteration}\n\n${shloka.english}\n\n${shloka.hinglish}\n\n${shloka.hindi}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure silently
    }
  };

  const step = (delta: number) => {
    stopSpeech();
    setIndex((prev) => (prev + delta + DAILY_SHLOKAS.length) % DAILY_SHLOKAS.length);
  };

  const randomShloka = () => {
    stopSpeech();
    if (DAILY_SHLOKAS.length <= 1) return;
    let next = index;
    while (next === index) {
      next = Math.floor(Math.random() * DAILY_SHLOKAS.length);
    }
    setIndex(next);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Aaj ka Shloka"
      className="holo-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="holo-modal-in relative w-full max-w-xl overflow-hidden border border-slate-700/80 bg-[#080e1b] shadow-2xl">
        <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 h-3.5 w-3.5 border-t border-l border-amber-400/80" />
        <span aria-hidden="true" className="pointer-events-none absolute top-2 right-2 h-3.5 w-3.5 border-t border-r border-amber-400/80" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-2 left-2 h-3.5 w-3.5 border-b border-l border-sky-400/70" />
        <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 h-3.5 w-3.5 border-r border-b border-sky-400/70" />

        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4">
          <div>
            <div className="text-[11px] font-medium text-amber-300">
              Aaj ka Shloka · {shloka.theme}
            </div>
            <h2 className="mt-1 text-lg font-semibold text-white">
              {shloka.sourceTitle}{' '}
              <span className="font-mono-tabular text-xs font-normal text-slate-400">
                · {shloka.reference}
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close daily shloka"
            className="flex h-8 w-8 shrink-0 items-center justify-center text-slate-400 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="holo-scroll max-h-[68vh] overflow-y-auto px-5 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <LanguageToggle value={language} onChange={onChangeLanguage} compact />
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleListen}
                className={`inline-flex h-8 items-center gap-1.5 border px-2.5 text-[11px] transition-colors ${
                  speaking
                    ? 'border-amber-400/70 text-amber-200'
                    : 'border-slate-700/80 text-slate-300 hover:border-amber-400/50 hover:text-amber-200'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>{speaking ? 'Stop' : 'Listen'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                title="Copy shloka"
                className="flex h-8 w-8 items-center justify-center border border-slate-700/80 text-slate-300 transition-colors hover:border-sky-400/60 hover:text-sky-200"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                onClick={() =>
                  onToggleBookmark({
                    id: bookmarkId,
                    type: 'shloka',
                    title: `${shloka.sourceTitle} — ${shloka.reference}`,
                    subtitle: shloka.theme,
                    scriptureId: shloka.scriptureId,
                    reference: shloka.reference,
                    devanagari: shloka.devanagari,
                    transliteration: shloka.transliteration,
                    content: `${shloka.english}\n\n${shloka.hinglish}\n\n${shloka.hindi}`,
                    savedAt: new Date().toISOString(),
                  })
                }
                title={isSaved ? 'Remove from Saved' : 'Save shloka'}
                className="flex h-8 w-8 items-center justify-center border border-slate-700/80 text-slate-300 transition-colors hover:border-amber-400/60 hover:text-amber-200"
              >
                {isSaved ? <BookmarkCheck className="h-3.5 w-3.5 text-amber-300" /> : <Bookmark className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>

          <div
            key={shloka.id}
            className="holo-fade-up mt-4 border border-slate-800 bg-[#050a14] p-5 text-center"
          >
            <p className="font-sanskrit whitespace-pre-line text-xl leading-loose text-amber-100 sm:text-2xl">
              {shloka.devanagari}
            </p>
            <p className="font-editorial mt-3 whitespace-pre-line text-sm italic text-slate-300">
              {shloka.transliteration}
            </p>
          </div>

          <div className="mt-4 space-y-3 text-sm leading-relaxed">
            <p className="text-slate-100">
              <span className="mr-1.5 text-xs font-medium text-amber-300">
                {language === 'hinglish' ? 'Hinglish:' : language === 'hindi' ? 'हिन्दी:' : 'Meaning:'}
              </span>
              {language === 'hinglish'
                ? shloka.hinglish
                : language === 'hindi'
                  ? shloka.hindi
                  : shloka.english}
            </p>
            {language !== 'english' && (
              <p className="text-xs text-slate-400">
                <span className="mr-1.5 text-slate-500">English:</span>
                {shloka.english}
              </p>
            )}
            <p className="border-t border-slate-800 pt-2.5 text-xs text-slate-400">
              <span className="font-medium text-slate-300">Words: </span>
              {shloka.wordByWord}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#050a14] px-5 py-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous shloka"
              className="flex h-8 w-8 items-center justify-center border border-slate-700/80 text-slate-300 transition-colors hover:border-amber-400/60 hover:text-amber-200"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={randomShloka}
              title="Random shloka"
              className="flex h-8 w-8 items-center justify-center border border-slate-700/80 text-slate-300 transition-colors hover:border-sky-400/60 hover:text-sky-200"
            >
              <Shuffle className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next shloka"
              className="flex h-8 w-8 items-center justify-center border border-slate-700/80 text-slate-300 transition-colors hover:border-amber-400/60 hover:text-amber-200"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <span className="font-mono-tabular ml-2 text-[11px] text-slate-500">
              {index + 1} / {DAILY_SHLOKAS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenScripture(shloka.scriptureId);
            }}
            className="holo-cta-sheen inline-flex items-center gap-1.5 bg-amber-400 px-3.5 py-2 text-xs font-semibold text-[#050811] transition-colors hover:bg-amber-300"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Open in 3D View</span>
          </button>
        </div>
      </div>
    </div>
  );
}
