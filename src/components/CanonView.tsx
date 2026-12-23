import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, Film, Plus, Search, X } from 'lucide-react';
import {
  LAYER_MAP,
  LAYER_META,
  matchesScriptureSearch,
  SCRIPTURE_CANON,
} from '../data/canon';
import {
  getVedicHeritageCatalog,
  hasVedicHeritageBook,
  type VhBookEntry,
} from '../lib/vedicHeritage';
import type { LanguageMode, ScriptureLayerId, ScriptureNode } from '../types/scripture';
import LanguageToggle from './LanguageToggle';
import OfflinePackButton from './OfflinePackButton';
import VedicHeritageReader from './VedicHeritageReader';

interface CanonViewProps {
  language: LanguageMode;
  onChangeLanguage: (mode: LanguageMode) => void;
  onOpenScripture: (node: ScriptureNode) => void;
  onWatchStory: (node: ScriptureNode) => void;
  onInspectCustomTitle: (title: string) => void;
}

type VhCatFilter = 'all' | 'Samhita' | 'Upanishad' | 'Brahmana' | 'Aranyaka' | 'Vedanga';

export default function CanonView({
  language,
  onChangeLanguage,
  onOpenScripture,
  onWatchStory,
  onInspectCustomTitle,
}: CanonViewProps) {
  const [layerFilter, setLayerFilter] = useState<ScriptureLayerId | 'all' | 'vedic-heritage'>('all');
  const [vhCatFilter, setVhCatFilter] = useState<VhCatFilter>('all');
  const [searchText, setSearchText] = useState('');
  const [vhBooks, setVhBooks] = useState<VhBookEntry[]>([]);
  const [activeVhBook, setActiveVhBook] = useState<VhBookEntry | null>(null);

  useEffect(() => {
    let alive = true;
    getVedicHeritageCatalog()
      .then((cat) => {
        if (!alive) return;
        setVhBooks(Object.values(cat.books));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!activeVhBook) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVhBook(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeVhBook]);

  const filtered = useMemo(() => {
    if (layerFilter === 'vedic-heritage') return [];
    return SCRIPTURE_CANON.filter((item) => {
      if (layerFilter !== 'all' && item.layer !== layerFilter) return false;
      return matchesScriptureSearch(item, searchText);
    });
  }, [layerFilter, searchText]);

  const filteredVhBooks = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return vhBooks.filter((b) => {
      if (vhCatFilter !== 'all' && b.category !== vhCatFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.sanskrit.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        (b.veda || '').toLowerCase().includes(q)
      );
    });
  }, [vhBooks, vhCatFilter, searchText]);

  const isVhTab = layerFilter === 'vedic-heritage';

  return (
    <main className="cosmic-page-aura mx-auto w-full max-w-6xl px-5 pt-24 pb-20 sm:px-8">
      <div className="border-b border-slate-800 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-amber-300">Complete Scripture Library</div>
          <div className="flex flex-wrap items-center gap-2">
            <OfflinePackButton language={language} compact />
            <LanguageToggle value={language} onChange={onChangeLanguage} compact />
          </div>
        </div>
        <h1 className="headline-balance mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Vedas, Upanishads, Puranas & Granthas
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300">
          Read complete Vedas, Upanishads, Brahmanas, Aranyakas, Vedangas &amp; the full 701-verse Bhagavad Gita in 12 Indian languages — plus verified full-book archives and chapter-by-chapter guides for all Itihasas and 18 Mahapuranas.
        </p>

        {/* Search + Custom Lookup */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search e.g. Rigveda, Katha, Shatapatha, Gita, Shiv Puran, Vedanga..."
              className="w-full border border-slate-700/80 bg-[#080e1b] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
            />
          </div>
          {searchText.trim().length > 1 && (
            <button
              type="button"
              onClick={() => onInspectCustomTitle(searchText.trim())}
              className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-amber-400 px-4 py-2.5 text-xs font-semibold text-[#050811] transition-colors hover:bg-amber-300"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Open &ldquo;{searchText.trim()}&rdquo;</span>
            </button>
          )}
        </div>

        {/* Layer filter tabs */}
        <div className="holo-scroll mt-5 flex items-center gap-1 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setLayerFilter('all')}
            className={`shrink-0 whitespace-nowrap px-3.5 py-2 text-xs font-medium transition-colors ${
              layerFilter === 'all'
                ? 'bg-slate-800 text-amber-200'
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            All ({SCRIPTURE_CANON.length})
          </button>
          <button
            type="button"
            onClick={() => setLayerFilter('vedic-heritage')}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-xs font-medium transition-colors ${
              isVhTab
                ? 'bg-emerald-950/80 text-emerald-200 border border-emerald-400/40'
                : 'text-emerald-300/90 hover:bg-slate-900 hover:text-emerald-200'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Vedic Heritage Full Books ({vhBooks.length || 47})</span>
          </button>
          {LAYER_META.map((layer) => {
            const count = SCRIPTURE_CANON.filter((s) => s.layer === layer.id).length;
            const active = layerFilter === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setLayerFilter(layer.id)}
                className={`shrink-0 whitespace-nowrap px-3.5 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                {layer.label} · {layer.sanskritLabel} ({count})
              </button>
            );
          })}
        </div>

        {/* Sub-filter when viewing Vedic Heritage Full Books */}
        {isVhTab && (
          <div className="holo-scroll mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
            {(['all', 'Samhita', 'Upanishad', 'Brahmana', 'Aranyaka', 'Vedanga'] as VhCatFilter[]).map((cat) => {
              const count = cat === 'all' ? vhBooks.length : vhBooks.filter((b) => b.category === cat).length;
              const active = vhCatFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setVhCatFilter(cat)}
                  className={`shrink-0 whitespace-nowrap border px-3 py-1 text-[11px] font-medium transition-colors ${
                    active
                      ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                      : 'border-slate-800 bg-[#080e1b] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat === 'all' ? 'All Categories' : `${cat}s`} ({count})
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Vedic Heritage Full Books Grid */}
      {isVhTab ? (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredVhBooks.map((book, idx) => (
            <button
              key={book.id}
              type="button"
              onClick={() => setActiveVhBook(book)}
              style={{ animationDelay: `${(idx % 12) * 20}ms` }}
              className="holo-fade-up holo-card group relative flex h-full flex-col justify-between overflow-hidden p-5 text-left transition-all duration-300 hover:-translate-y-1"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-amber-300">
                    {book.category}{book.veda ? ` · ${book.veda}` : ''}
                  </span>
                  <span className={`text-[10px] font-medium ${book.bundled ? 'text-emerald-300' : 'text-sky-300'}`}>
                    {book.bundled ? 'Offline Full' : 'Live Archive'}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <h2 className="text-lg font-semibold text-white transition-colors group-hover:text-amber-200">
                    {book.title}
                  </h2>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-300" />
                </div>
                <div className="font-sanskrit mt-0.5 text-sm text-amber-200/80">{book.sanskrit}</div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
                <span>
                  {book.totalChapters} {book.totalChapters === 1 ? 'section' : 'chapters / suktas'}
                </span>
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <BookOpen className="h-3 w-3" />
                  Read Full Book
                </span>
              </div>
            </button>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 border border-slate-800 bg-[#080e1b] p-8 text-center">
          <p className="text-sm text-slate-300">
            &ldquo;{searchText}&rdquo; is not in the quick list, but you can still open a full guide for it.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Works for any Upanishad, Purana, Agama, Sutra, Tantra, or regional Grantha.
          </p>
          <button
            type="button"
            onClick={() => onInspectCustomTitle(searchText.trim())}
            className="mt-4 bg-amber-400 px-5 py-2 text-xs font-semibold text-[#050811] hover:bg-amber-300"
          >
            Open &ldquo;{searchText.trim()}&rdquo;
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => {
            const layer = LAYER_MAP[item.layer];
            const hasFullBook = item.id === 'bhagavad-gita' || hasVedicHeritageBook(item.id);
            return (
              <article
                key={item.id}
                style={{ animationDelay: `${(idx % 12) * 26}ms` }}
                className="holo-fade-up holo-card group relative flex h-full flex-col justify-between overflow-hidden p-5 text-left transition-all duration-300 hover:-translate-y-1"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -left-10 h-28 w-28 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(circle, ${layer.cssColor}22 0%, transparent 70%)`,
                  }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 left-1.5 h-2.5 w-2.5 border-t border-l opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  style={{ borderColor: layer.cssColor }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1.5 bottom-1.5 h-2.5 w-2.5 border-r border-b opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  style={{ borderColor: layer.cssColor }}
                />
                <button
                  type="button"
                  onClick={() => onOpenScripture(item)}
                  className="relative z-10 text-left focus:outline-none"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <div className="flex min-w-0 items-center gap-2 truncate">
                      <span style={{ color: layer.cssColor }}>
                        {layer.label}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.structure}</span>
                    </div>
                    {hasFullBook && (
                      <span className="shrink-0 text-[10px] font-medium text-emerald-300">
                        {item.id === 'bhagavad-gita' ? 'Full Book · 701 Shlokas' : 'Full Book · 12 Lang'}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <h2 className="text-lg font-semibold text-white transition-colors group-hover:text-amber-200">
                      {item.title}
                    </h2>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-300" />
                  </div>
                  <div className="font-sanskrit text-sm text-amber-200/80">{item.sanskrit}</div>
                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                    {item.primaryFocus}
                  </p>
                </button>
                <div className="relative z-10 mt-4 flex items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
                  <span className="truncate">
                    {item.tradition} · {item.estimatedVerses}
                  </span>
                  <button
                    type="button"
                    onClick={() => onWatchStory(item)}
                    className="inline-flex shrink-0 items-center gap-1 border border-slate-700/80 bg-[#050a14] px-2 py-1 text-[10px] font-medium text-amber-200 transition-colors hover:border-amber-400/70 hover:bg-amber-400/10"
                  >
                    <Film className="h-3 w-3" />
                    <span>Story Video</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Slide-over Full Book Reader Drawer for Brahmanas, Aranyakas, Vedangas, etc. */}
      {activeVhBook && (
        <aside
          role="dialog"
          aria-label={`${activeVhBook.title} full text`}
          className="holo-drawer-in fixed top-16 right-0 bottom-0 z-40 flex w-full max-w-2xl flex-col border-l border-slate-700/60 bg-[#080e1b]/95 text-[#e6ecf5] shadow-2xl"
        >
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-700/60 px-5 pt-4 pb-3.5">
            <div className="min-w-0">
              <div className="text-[11px] text-emerald-300">
                Vedic Heritage Portal · {activeVhBook.category}
                {activeVhBook.veda ? ` · ${activeVhBook.veda}` : ''}
              </div>
              <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
                <h2 className="text-xl font-semibold text-white">{activeVhBook.title}</h2>
                <span className="font-sanskrit text-base text-amber-200/90">
                  {activeVhBook.sanskrit}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveVhBook(null)}
              aria-label="Close full book"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-slate-700/70 bg-slate-900/70 text-slate-300 transition-colors hover:border-slate-500 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="holo-scroll flex-1 overflow-y-auto px-5 py-5">
            <VedicHeritageReader
              bookId={activeVhBook.id}
              bookTitle={activeVhBook.title}
              accentHex="#34D399"
            />
          </div>
        </aside>
      )}
    </main>
  );
}

