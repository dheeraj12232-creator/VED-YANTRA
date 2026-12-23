import { useMemo, useState } from 'react';
import { ArrowUpRight, BookOpen, ChevronDown, ChevronUp, Clock, Search, Sparkles } from 'lucide-react';
import { TIMELINE_ERAS, TIMELINE_EVENTS, type TimelineEraId } from '../data/mythologyTimeline';
import { findDeityByName } from '../data/deities';
import type { DeityNode } from '../types/scripture';

interface TimelineViewProps {
  onOpenScripture: (idOrTitle: string) => void;
  onOpenDeity: (deity: DeityNode) => void;
}

export default function TimelineView({ onOpenScripture, onOpenDeity }: TimelineViewProps) {
  const [selectedEra, setSelectedEra] = useState<TimelineEraId | 'all'>('all');
  const [searchText, setSearchText] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['hiranyagarbha-om', 'samudra-manthan', 'ramayana-hanuman-lanka', 'bhagavad-gita-war']));

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredEvents = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return TIMELINE_EVENTS.filter((ev) => {
      if (selectedEra !== 'all' && ev.era !== selectedEra) return false;
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.sanskrit.toLowerCase().includes(q) ||
        ev.timeTag.toLowerCase().includes(q) ||
        ev.shortDesc.toLowerCase().includes(q) ||
        ev.fullStory.toLowerCase().includes(q) ||
        ev.deities.some((d) => d.toLowerCase().includes(q)) ||
        (ev.scriptureLabel || '').toLowerCase().includes(q)
      );
    });
  }, [selectedEra, searchText]);

  const groupedByEra = useMemo(() => {
    return TIMELINE_ERAS.map((era) => ({
      era,
      events: filteredEvents.filter((ev) => ev.era === era.id),
    })).filter((g) => g.events.length > 0);
  }, [filteredEvents]);

  const allExpanded = filteredEvents.length > 0 && filteredEvents.every((ev) => expandedIds.has(ev.id));

  return (
    <main className="cosmic-page-aura mx-auto w-full max-w-5xl px-5 pt-24 pb-24 sm:px-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-amber-300">
            <Clock className="h-3.5 w-3.5" />
            <span>Complete Chronology · From Beginning to Present</span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (allExpanded) {
                setExpandedIds(new Set());
              } else {
                setExpandedIds(new Set(filteredEvents.map((e) => e.id)));
              }
            }}
            className="border border-slate-700/80 bg-[#080e1b] px-3 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-amber-400/60 hover:text-amber-200"
          >
            {allExpanded ? 'Collapse All Stories' : 'Read All Stories'}
          </button>
        </div>

        <h1 className="headline-balance mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Hindu Mythology & Heritage Timeline
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300">
          Journey step-by-step from the very first cosmic vibration (OM) through Satya, Treta, Dvapara, and Kali Yuga — Dashavatara, Ramayana, Mahabharata, Bhakti saints, and today’s digital Vedic revival.
        </p>

        {/* Search */}
        <div className="relative mt-5">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search any era, story, or avatar (e.g. Samudra Manthan, Ramayana, Gita, Narasimha, Tulsidas)..."
            className="w-full border border-slate-700/80 bg-[#080e1b] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
          />
        </div>

        {/* Era selector tabs */}
        <div className="holo-scroll mt-5 flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedEra('all')}
            className={`shrink-0 whitespace-nowrap border px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedEra === 'all'
                ? 'border-amber-400/60 bg-amber-400/15 text-amber-200'
                : 'border-slate-800 bg-[#080e1b] text-slate-400 hover:text-slate-200'
            }`}
          >
            All Eras ({TIMELINE_EVENTS.length})
          </button>
          {TIMELINE_ERAS.map((era) => {
            const count = TIMELINE_EVENTS.filter((e) => e.era === era.id).length;
            const active = selectedEra === era.id;
            return (
              <button
                key={era.id}
                type="button"
                onClick={() => setSelectedEra(era.id)}
                className={`shrink-0 whitespace-nowrap border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-white/40 bg-slate-800 text-white'
                    : 'border-slate-800 bg-[#080e1b] text-slate-400 hover:text-slate-200'
                }`}
                style={active ? { borderColor: era.color } : undefined}
              >
                {era.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty search state */}
      {groupedByEra.length === 0 ? (
        <div className="mt-10 border border-slate-800 bg-[#080e1b] p-8 text-center">
          <p className="text-sm text-slate-300">No timeline events matched &ldquo;{searchText}&rdquo;.</p>
          <button
            type="button"
            onClick={() => {
              setSearchText('');
              setSelectedEra('all');
            }}
            className="mt-3 border border-amber-400/60 px-4 py-1.5 text-xs text-amber-200 hover:bg-amber-400/10"
          >
            Show All Eras
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-12">
          {groupedByEra.map(({ era, events }) => (
            <section key={era.id}>
              {/* Era header */}
              <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-800/90 pb-3">
                <div>
                  <div className="flex items-center gap-2 text-[11px]" style={{ color: era.color }}>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{era.spanLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-sanskrit">{era.sanskrit}</span>
                  </div>
                  <h2 className="mt-1 text-2xl font-semibold text-white">{era.label}</h2>
                </div>
                <p className="max-w-md text-xs leading-relaxed text-slate-400">{era.summary}</p>
              </div>

              {/* Vertical timeline rail */}
              <div className="relative mt-6 space-y-4 pl-6 sm:pl-8">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 bottom-2 left-1.5 w-px sm:left-2"
                  style={{ background: `linear-gradient(180deg, ${era.color}88 0%, ${era.color}22 100%)` }}
                />
                {events.map((ev) => {
                  const isOpen = expandedIds.has(ev.id);
                  return (
                    <article
                      key={ev.id}
                      className="holo-card relative border border-slate-800/90 bg-[#081020]/90 p-4 transition-colors hover:border-slate-700 sm:p-5"
                    >
                      {/* Timeline node dot */}
                      <span
                        aria-hidden="true"
                        className="absolute top-6 -left-[22px] h-2.5 w-2.5 rounded-full border-2 bg-[#050811] sm:-left-[28px]"
                        style={{ borderColor: era.color, boxShadow: `0 0 8px ${era.color}80` }}
                      />

                      <button
                        type="button"
                        onClick={() => toggleExpand(ev.id)}
                        className="flex w-full items-start justify-between gap-3 text-left"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="font-mono-tabular font-semibold" style={{ color: era.color }}>
                              #{String(ev.order).padStart(2, '0')} · {ev.timeTag}
                            </span>
                            <span className="font-sanskrit text-amber-200/80">{ev.sanskrit}</span>
                          </div>
                          <h3 className="mt-1 text-base font-semibold text-white sm:text-lg">
                            {ev.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-[13px]">
                            {ev.shortDesc}
                          </p>
                        </div>
                        <span className="mt-1 shrink-0 text-slate-400">
                          {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="holo-fade-up mt-4 space-y-3 border-t border-slate-800/80 pt-3.5">
                          <p className="text-sm leading-relaxed text-slate-200">{ev.fullStory}</p>
                          <div className="border-l-2 border-amber-400/70 bg-amber-950/15 px-3.5 py-2 text-xs text-amber-100">
                            <span className="font-semibold text-amber-300">Key Lesson: </span>
                            {ev.keyLesson}
                          </div>

                          {/* Quick Jump Links */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {ev.scriptureId && (
                              <button
                                type="button"
                                onClick={() => onOpenScripture(ev.scriptureId!)}
                                className="inline-flex items-center gap-1.5 border border-emerald-400/40 bg-emerald-950/30 px-3 py-1.5 text-[11px] font-medium text-emerald-200 transition-colors hover:bg-emerald-900/40"
                              >
                                <BookOpen className="h-3.5 w-3.5" />
                                <span>Open {ev.scriptureLabel || 'Scripture'}</span>
                                <ArrowUpRight className="h-3 w-3" />
                              </button>
                            )}
                            {ev.deities.map((dName) => {
                              const matched = findDeityByName(dName);
                              if (!matched) return null;
                              return (
                                <button
                                  key={dName}
                                  type="button"
                                  onClick={() => onOpenDeity(matched)}
                                  className="inline-flex items-center gap-1 border border-slate-700/80 bg-[#050a14] px-2.5 py-1.5 text-[11px] text-sky-200 transition-colors hover:border-sky-400/60"
                                >
                                  <span>{matched.name}</span>
                                  <ArrowUpRight className="h-3 w-3" />
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
