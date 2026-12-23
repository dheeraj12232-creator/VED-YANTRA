import { useEffect, useState } from 'react';
import { ArrowRight, Award, Download, Plus, Trash2 } from 'lucide-react';
import { SCRIPTURE_CANON } from '../data/canon';
import { DEITY_CATALOG } from '../data/deities';
import { loadEarnedBadges, type EarnedBadge } from '../lib/badges';
import type { LanguageMode, SavedBookmark } from '../types/scripture';
import OfflinePackButton from './OfflinePackButton';

interface StudyProgress {
  scriptureIds: string[];
  deityIds: string[];
  lastLabel?: string;
  lastKind?: 'scripture' | 'deity';
  lastId?: string;
}

interface SavedViewProps {
  language: LanguageMode;
  bookmarks: SavedBookmark[];
  progress: StudyProgress;
  onRemoveBookmark: (id: string) => void;
  onAddNote: (title: string, content: string) => void;
  onOpenScripture: (id: string) => void;
  onOpenDeityById: (id: string) => void;
}

export default function SavedView({
  language,
  bookmarks,
  progress,
  onRemoveBookmark,
  onAddNote,
  onOpenScripture,
  onOpenDeityById,
}: SavedViewProps) {
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [badges, setBadges] = useState<EarnedBadge[]>(() => loadEarnedBadges());

  useEffect(() => {
    const sync = () => setBadges(loadEarnedBadges());
    window.addEventListener('veda-badges-updated', sync);
    return () => window.removeEventListener('veda-badges-updated', sync);
  }, []);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    onAddNote(noteTitle.trim(), noteBody.trim());
    setNoteTitle('');
    setNoteBody('');
  };

  const handleExport = () => {
    const content = bookmarks
      .map((b) => {
        const lines = [`# ${b.title}`, b.subtitle];
        if (b.devanagari) lines.push('', b.devanagari);
        if (b.transliteration) lines.push(b.transliteration);
        lines.push('', b.content, '');
        return lines.join('\n');
      })
      .join('\n---\n\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ved-yantra-notes.txt';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <main className="cosmic-page-aura mx-auto w-full max-w-5xl px-5 pt-24 pb-20 sm:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="text-xs text-amber-300">Personal Study Shelf</div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Saved Verses & Notes
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Stored on this device for instant return. Export anytime as plain text.
          </p>
        </div>
        {bookmarks.length > 0 && (
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 border border-slate-700 bg-[#080e1b] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export notes</span>
          </button>
        )}
      </div>

      {/* Personal Study Journey Tracker */}
      {(() => {
        const sTotal = SCRIPTURE_CANON.length;
        const dTotal = DEITY_CATALOG.length;
        const sCount = progress.scriptureIds.length;
        const dCount = progress.deityIds.length;
        const sPct = Math.min(100, Math.round((sCount / Math.max(1, sTotal)) * 100));
        const dPct = Math.min(100, Math.round((dCount / Math.max(1, dTotal)) * 100));
        return (
          <section className="holo-fade-up holo-card mt-6 p-5 transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-amber-300">Your Study Journey</div>
                <p className="mt-0.5 text-xs text-slate-400">
                  Tracks every scripture and deity universe you explore on this device.
                </p>
              </div>
              {progress.lastId && progress.lastLabel && progress.lastKind && (
                <button
                  type="button"
                  onClick={() => {
                    if (progress.lastKind === 'scripture') onOpenScripture(progress.lastId!);
                    else onOpenDeityById(progress.lastId!);
                  }}
                  className="inline-flex items-center gap-1.5 border border-slate-700/80 bg-[#050a14] px-3 py-1.5 text-xs text-sky-200 transition-colors hover:border-sky-400/60"
                >
                  <span>Resume: {progress.lastLabel}</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-400">Scriptures explored</span>
                  <span className="font-mono-tabular font-semibold text-amber-200">
                    {sCount} / {sTotal}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden bg-slate-800/80">
                  <div
                    className="h-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${sPct}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-400">Deities explored</span>
                  <span className="font-mono-tabular font-semibold text-sky-200">
                    {dCount} / {dTotal}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden bg-slate-800/80">
                  <div
                    className="h-full bg-sky-400 transition-all duration-500"
                    style={{ width: `${dPct}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-400">Saved items</span>
                  <span className="font-mono-tabular font-semibold text-emerald-200">
                    {bookmarks.length}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden bg-slate-800/80">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-500"
                    style={{ width: `${Math.min(100, bookmarks.length * 10)}%` }}
                  />
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* One-Tap Offline Story Pack */}
      <div className="mt-6">
        <OfflinePackButton language={language} />
      </div>

      {/* Earned Story Moral Badges */}
      <section className="holo-card mt-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Award className="h-4 w-4" />
            <span>Story Moral Badges ({badges.length})</span>
          </div>
          <span className="text-[11px] text-slate-400">
            Complete a 3-question quiz after any book story video to unlock badges.
          </span>
        </div>
        {badges.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">
            No badges earned yet. Watch any Veda or Purana cartoon and answer its quick quiz to earn your first badge!
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {badges.map((b) => (
              <button
                key={b.subjectId}
                type="button"
                onClick={() => onOpenScripture(b.subjectId)}
                className="holo-card relative flex flex-col items-start overflow-hidden p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                  style={{ backgroundColor: b.accentHex }}
                />
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{b.badgeTitle}</span>
                  <span className="font-mono-tabular text-[10px] text-amber-200">
                    {b.score}/{b.total}
                  </span>
                </div>
                <span className="mt-0.5 text-[11px] text-slate-400">{b.bookTitle}</span>
                <p className="mt-1.5 text-[11px] leading-snug text-sky-200/90">{b.moral}</p>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Add quick study note */}
      <form
        onSubmit={handleSaveNote}
        className="holo-card mt-6 p-5"
      >
        <div className="text-xs font-semibold text-slate-200">Add a personal study note</div>
        <div className="mt-3 grid grid-cols-1 gap-3">
          <input
            type="text"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
            placeholder="Note heading (e.g. Reflections on Katha Upanishad)"
            className="w-full border border-slate-700/80 bg-[#050a14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
          />
          <textarea
            rows={3}
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            placeholder="Capture a verse meaning, insight, or question to revisit..."
            className="w-full resize-y border border-slate-700/80 bg-[#050a14] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
          />
          <div>
            <button
              type="submit"
              disabled={!noteTitle.trim() || !noteBody.trim()}
              className="holo-cta-sheen holo-cta-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#050811] transition-all hover:brightness-105 disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Save note</span>
            </button>
          </div>
        </div>
      </form>

      {bookmarks.length === 0 ? (
        <div className="mt-8 border border-slate-800/80 bg-[#080e1b] p-10 text-center text-sm text-slate-400">
          Nothing saved yet. Tap any scripture in Explore or Library and click the bookmark icon to keep verses and texts here.
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {bookmarks.map((item, idx) => (
            <article
              key={item.id}
              style={{ animationDelay: `${(idx % 10) * 30}ms` }}
              className="holo-fade-up holo-card p-5 transition-all duration-200"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] text-slate-400">
                    {item.type === 'shloka' ? 'Saved verse' : item.type === 'note' ? 'Study note' : 'Saved text'}
                    {' · '}
                    {item.subtitle}
                  </div>
                  <h2 className="mt-1 text-base font-semibold text-white">{item.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveBookmark(item.id)}
                  aria-label="Remove item"
                  className="flex h-8 w-8 shrink-0 items-center justify-center border border-slate-800 text-slate-400 transition-colors hover:border-rose-500/50 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              {item.devanagari && (
                <p className="font-sanskrit mt-3 text-base leading-loose text-amber-100">
                  {item.devanagari}
                </p>
              )}
              {item.transliteration && (
                <p className="font-editorial mt-1 text-sm italic text-slate-300">
                  {item.transliteration}
                </p>
              )}
              <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-slate-300">
                {item.content}
              </p>
              {item.scriptureId && (
                <button
                  type="button"
                  onClick={() => onOpenScripture(item.scriptureId!)}
                  className="mt-3 text-xs font-medium text-sky-300 hover:text-sky-200"
                >
                  Open in 3D View
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
