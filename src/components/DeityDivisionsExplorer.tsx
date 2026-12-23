import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUpRight, BookOpen, ChevronDown, ChevronUp, Search, Sparkles } from 'lucide-react';
import {
  DEITY_DIVISIONS,
  DIVISION_CATEGORIES,
  KOTI_TRUTH_SUMMARY,
  YAJNAVALKYA_FUNNEL,
  type DeityDivision,
} from '../data/deityDivisions';
import { DEITY_CATALOG } from '../data/deities';
import type { DeityNode } from '../types/scripture';

interface DeityDivisionsExplorerProps {
  onSelectDeity: (deity: DeityNode) => void;
  onClose?: () => void;
}

export default function DeityDivisionsExplorer({
  onSelectDeity,
  onClose,
}: DeityDivisionsExplorerProps) {
  const [catFilter, setCatFilter] = useState<DeityDivision['parentCategory'] | 'all'>('all');
  const [search, setSearch] = useState('');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'adityas-12': true,
    'rudras-11': true,
    'vasus-8': true,
    'ashvins-2': true,
    'vishnu-avatars-24': true,
  });

  const deityMap = useMemo(() => {
    const map = new Map<string, DeityNode>();
    for (const d of DEITY_CATALOG) map.set(d.id, d);
    return map;
  }, []);

  const filteredDivisions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return DEITY_DIVISIONS.filter((div) => {
      if (catFilter !== 'all' && div.parentCategory !== catFilter) return false;
      if (!q) return true;
      return (
        div.title.toLowerCase().includes(q) ||
        div.sanskrit.toLowerCase().includes(q) ||
        div.summary.toLowerCase().includes(q) ||
        div.members.some(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            (m.sanskrit || '').toLowerCase().includes(q) ||
            m.role.toLowerCase().includes(q)
        )
      );
    });
  }, [catFilter, search]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section className="holo-fade-up mt-6 space-y-6 border border-amber-400/30 bg-[#060c18]/95 p-5 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{KOTI_TRUTH_SUMMARY.sanskritTerm} · Complete Vedic &amp; Puranic Research</span>
          </div>
          <h2 className="mt-1.5 text-xl font-semibold text-white sm:text-2xl">
            {KOTI_TRUTH_SUMMARY.headline}
          </h2>
          <p className="mt-1 text-xs text-sky-300/90">{KOTI_TRUTH_SUMMARY.sourceRef}</p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="border border-slate-700 bg-[#050a14] px-3 py-1.5 text-xs text-slate-300 hover:border-amber-400/60 hover:text-amber-200"
          >
            Close Research View
          </button>
        )}
      </div>

      {/* Explanation + Both Classical 33 Lists */}
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-slate-200">{KOTI_TRUTH_SUMMARY.explanation}</p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {KOTI_TRUTH_SUMMARY.twoLists.map((list) => (
            <div key={list.tradition} className="border border-slate-800 bg-[#091224] p-4">
              <div className="text-[11px] font-semibold tracking-wider text-amber-300">
                {list.tradition}
              </div>
              <div className="mt-1.5 font-mono-tabular text-sm font-semibold text-white">
                {list.formula}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{list.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Brihadaranyaka Upanishad 3.9 — Yajnavalkya's Cosmic Funnel */}
      <div className="border border-sky-400/25 bg-[#071122] p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-sky-200">
            <BookOpen className="h-4 w-4 text-sky-300" />
            <span>Brihadaranyaka Upanishad 3.9 — Sage Yajnavalkya&rsquo;s Reduction</span>
          </div>
          <span className="font-mono-tabular text-[11px] text-amber-300">
            3,306 → 33 → 6 → 3 → 2 → 1½ → 1
          </span>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {YAJNAVALKYA_FUNNEL.map((step, i) => (
            <div
              key={step.count}
              className={`relative border p-3 ${
                i === YAJNAVALKYA_FUNNEL.length - 1
                  ? 'border-amber-400/60 bg-amber-950/20 lg:col-span-2'
                  : 'border-slate-800 bg-[#050a14]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono-tabular text-lg font-bold text-amber-300">
                  {step.count}
                </span>
                <span className="font-sanskrit text-[11px] text-sky-200/90">{step.sanskrit}</span>
              </div>
              <div className="mt-1 text-xs font-semibold text-white">{step.title}</div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">{step.explanation}</p>
              {i < YAJNAVALKYA_FUNNEL.length - 1 && (
                <ArrowDown
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 bottom-2 h-3 w-3 text-slate-600 sm:hidden"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Filter & Search Bar for Nested Divisions */}
      <div className="flex flex-col gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="holo-scroll flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {DIVISION_CATEGORIES.map((cat) => {
            const active = catFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCatFilter(cat.id)}
                className={`shrink-0 whitespace-nowrap border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                    : 'border-slate-800 bg-[#050a14] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search any division or deity..."
            className="w-full border border-slate-800 bg-[#050a14] py-1.5 pr-3 pl-8 text-xs text-slate-200 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Divisions Accordion Grid */}
      <div className="space-y-3">
        {filteredDivisions.map((div) => {
          const isOpen = Boolean(expandedIds[div.id]) || Boolean(search.trim());
          return (
            <article key={div.id} className="border border-slate-800 bg-[#091224]">
              <button
                type="button"
                onClick={() => toggleExpand(div.id)}
                className="flex w-full items-start justify-between gap-4 p-4 text-left transition-colors hover:bg-[#0c1830]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="font-mono-tabular border px-1.5 py-0.5 text-[10px] font-bold"
                      style={{
                        borderColor: `${div.accentHex}70`,
                        color: div.accentHex,
                      }}
                    >
                      {div.countLabel}
                    </span>
                    <span className="font-sanskrit text-xs text-amber-200/90">{div.sanskrit}</span>
                    <span className="text-[10px] text-slate-500">· {div.source}</span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-white sm:text-base">
                    {div.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{div.summary}</p>
                </div>
                <span className="mt-1 shrink-0 text-slate-400">
                  {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </span>
              </button>

              {isOpen && (
                <div className="border-t border-slate-800/80 px-4 pt-3 pb-4">
                  <p className="mb-3 border-l-2 pl-2.5 text-[11px] leading-relaxed text-slate-400" style={{ borderColor: div.accentHex }}>
                    <strong className="text-slate-200">Vedic → Modern Evolution: </strong>
                    {div.historyNote}
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {div.members.map((m) => {
                      const matched = m.deityId ? deityMap.get(m.deityId) : undefined;
                      if (matched) {
                        return (
                          <button
                            key={m.name}
                            type="button"
                            onClick={() => onSelectDeity(matched)}
                            className="group flex flex-col justify-between border border-slate-800 bg-[#050a14] p-3 text-left transition-colors hover:border-amber-400/60 hover:bg-[#0b1528]"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-semibold text-amber-200 group-hover:text-amber-100">
                                  {m.name}
                                </span>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-amber-300" />
                              </div>
                              {m.sanskrit && (
                                <div className="font-sanskrit text-[11px] text-sky-200/80">
                                  {m.sanskrit}
                                </div>
                              )}
                              <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                                {m.role}
                              </p>
                            </div>
                          </button>
                        );
                      }
                      return (
                        <div
                          key={m.name}
                          className="border border-slate-800/80 bg-[#050a14] p-3"
                        >
                          <div className="text-xs font-semibold text-white">{m.name}</div>
                          {m.sanskrit && (
                            <div className="font-sanskrit text-[11px] text-sky-200/80">
                              {m.sanskrit}
                            </div>
                          )}
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                            {m.role}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {filteredDivisions.length === 0 && (
          <p className="py-8 text-center text-xs text-slate-400">
            No deity divisions match &ldquo;{search}&rdquo;.
          </p>
        )}
      </div>
    </section>
  );
}
