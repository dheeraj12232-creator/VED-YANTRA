import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { LAYER_MAP, matchesScriptureSearch, SCRIPTURE_CANON } from '../data/canon';
import { DEITY_CATALOG, matchesDeitySearch } from '../data/deities';
import type { DeityNode, ScriptureNode } from '../types/scripture';
import DeitySymbol from './DeitySymbol';

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectScripture: (node: ScriptureNode) => void;
  onSelectDeity: (deity: DeityNode) => void;
  onOpenAsk: () => void;
}

type SearchResult =
  | { kind: 'scripture'; id: string; item: ScriptureNode }
  | { kind: 'deity'; id: string; item: DeityNode };

export default function CommandSearchModal({
  open,
  onClose,
  onSelectScripture,
  onSelectDeity,
  onOpenAsk,
}: CommandSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim();
    const scriptures: SearchResult[] = SCRIPTURE_CANON.filter((s) =>
      q ? matchesScriptureSearch(s, q) : ['rigveda', 'bhagavad-gita', 'ramayana', 'isha', 'bhagavata-purana', 'yoga-sutras'].includes(s.id)
    )
      .slice(0, q ? 8 : 6)
      .map((item) => ({ kind: 'scripture', id: `s-${item.id}`, item }));

    const deities: SearchResult[] = DEITY_CATALOG.filter((d) =>
      q ? matchesDeitySearch(d, q) : ['shiva', 'vishnu', 'krishna', 'ganesha', 'durga', 'indra'].includes(d.id)
    )
      .slice(0, q ? 8 : 6)
      .map((item) => ({ kind: 'deity', id: `d-${item.id}`, item }));

    return [...scriptures, ...deities];
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) => (results.length > 0 ? (prev - 1 + results.length) % results.length : 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        const chosen = results[activeIndex];
        if (chosen.kind === 'scripture') onSelectScripture(chosen.item);
        else onSelectDeity(chosen.item);
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, results, activeIndex, onClose, onSelectScripture, onSelectDeity]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Instant search across scriptures and deities"
      className="holo-backdrop-in fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-14 md:pt-20"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="holo-modal-in relative flex max-h-[78vh] w-full max-w-2xl flex-col overflow-hidden border border-slate-700/80 bg-[#080e1b] shadow-2xl">
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1.5 h-3 w-3 border-t border-l border-amber-400/75" />
        <span aria-hidden="true" className="pointer-events-none absolute top-1.5 right-1.5 h-3 w-3 border-t border-r border-amber-400/75" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 border-b border-l border-sky-400/65" />
        <span aria-hidden="true" className="pointer-events-none absolute right-1.5 bottom-1.5 h-3 w-3 border-r border-b border-sky-400/65" />

        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-amber-300" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Instant jump: Gita, Shiv, 33 Koti, Indra, Puran, Upanishad..."
            className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-8 w-8 shrink-0 items-center justify-center text-slate-400 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="holo-scroll flex-1 overflow-y-auto px-3 py-3">
          {!query.trim() && (
            <div className="px-2 pb-2 text-[11px] text-slate-400">
              Instant local jump across {SCRIPTURE_CANON.length} scriptures &amp; {DEITY_CATALOG.length} deities (including all 33 Koti Devtas) — zero wait.
            </div>
          )}

          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm text-slate-300">
                No direct match for &ldquo;{query}&rdquo; in quick index.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAsk();
                }}
                className="holo-cta-sheen mt-4 inline-flex items-center gap-2 bg-amber-400 px-4 py-2 text-xs font-semibold text-[#050811] hover:bg-amber-300"
              >
                <span>Ask Anything Instead</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((entry, idx) => {
                const active = idx === activeIndex;
                if (entry.kind === 'scripture') {
                  const s = entry.item;
                  const layer = LAYER_MAP[s.layer];
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          onSelectScripture(s);
                          onClose();
                        }}
                        className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors ${
                          active ? 'bg-slate-800/90 text-white' : 'text-slate-300 hover:bg-slate-900/70'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center border border-slate-700/70 bg-[#050a14]"
                            style={{ color: layer.cssColor }}
                          >
                            <BookOpen className="h-3.5 w-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-baseline gap-2">
                              <span className="truncate text-sm font-medium text-white">{s.title}</span>
                              <span className="font-sanskrit shrink-0 text-xs text-amber-200/80">{s.sanskrit}</span>
                            </div>
                            <div className="truncate text-[11px] text-slate-400">
                              {layer.label} · {s.primaryFocus}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      </button>
                    </li>
                  );
                }

                const d = entry.item;
                return (
                  <li key={entry.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onSelectDeity(d);
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors ${
                        active ? 'bg-slate-800/90 text-white' : 'text-slate-300 hover:bg-slate-900/70'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#050a14]">
                          <DeitySymbol symbol={d.symbolKey} color={d.accentHex} size={30} animated={false} />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span className="truncate text-sm font-medium text-white">{d.name}</span>
                            <span className="font-sanskrit shrink-0 text-xs text-amber-200/80">{d.sanskrit}</span>
                          </div>
                          <div className="truncate text-[11px]" style={{ color: d.accentHex }}>
                            {d.universeName}
                            {d.kotiGroup ? ` · 33 Koti` : ''}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#050a14] px-4 py-2 text-[11px] text-slate-500">
          <span>Use ↑ ↓ to move · Enter to open · Esc to close</span>
          <span>Shortcut: Ctrl+K or /</span>
        </div>
      </div>
    </div>
  );
}
