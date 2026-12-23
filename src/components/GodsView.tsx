import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Box,
  Loader2,
  Maximize2,
  Minimize2,
  Plus,
  Search,
  Volume2,
} from 'lucide-react';
import {
  DEITY_CATALOG,
  DEITY_GROUPS,
  KOTI_GROUPS,
  matchesDeitySearch,
} from '../data/deities';
import { SCRIPTURE_MAP } from '../data/canon';
import type {
  DeityGroup,
  DeityNode,
  DeityProfileData,
  KotiCategory,
  LanguageMode,
  SavedBookmark,
} from '../types/scripture';
import { DeityHoloGalaxy, DeityUniverseHolo } from './DeityHoloGalaxy';
import DeitySymbol from './DeitySymbol';
import LanguageToggle from './LanguageToggle';
import DeityDivisionsExplorer from './DeityDivisionsExplorer';

interface GodsViewProps {
  language: LanguageMode;
  onChangeLanguage: (mode: LanguageMode) => void;
  selectedDeity: DeityNode | null;
  onSelectDeity: (deity: DeityNode | null) => void;
  onOpenCustomDeity: (name: string) => void;
  onJumpToScripture: (idOrTitle: string) => void;
  bookmarks: SavedBookmark[];
  onToggleBookmark: (entry: SavedBookmark) => void;
}

type ProfileTab = 'universe' | 'chapters' | 'vedas' | 'mantra';

const PROFILE_TABS: Array<{ id: ProfileTab; label: string }> = [
  { id: 'universe', label: 'Universe & Symbols' },
  { id: 'chapters', label: 'Chapter-Wise Stories' },
  { id: 'vedas', label: 'Vedic Origins' },
  { id: 'mantra', label: 'Mantra & Places' },
];

const DEITY_PHOTO_MAP: Record<string, string> = {
  shiva: '/deities/shiva.jpg',
  krishna: '/deities/krishna.jpg',
  rama: '/deities/rama.jpg',
  hanuman: '/deities/hanuman.jpg',
  ganesha: '/deities/ganesha.jpg',
  vishnu: '/deities/vishnu.jpg',
  durga: '/deities/durga.jpg',
  saraswati: '/deities/saraswati.jpg',
};

export default function GodsView({
  language,
  onChangeLanguage,
  selectedDeity,
  onSelectDeity,
  onOpenCustomDeity,
  onJumpToScripture,
  bookmarks,
  onToggleBookmark,
}: GodsViewProps) {
  const [groupFilter, setGroupFilter] = useState<DeityGroup | 'all'>('all');
  const [kotiFilter, setKotiFilter] = useState<KotiCategory | 'all33' | null>(null);
  const [searchText, setSearchText] = useState('');
  const [activeTab, setActiveTab] = useState<ProfileTab>('universe');
  const [storyQuery, setStoryQuery] = useState('');
  const [activeStoryFocus, setActiveStoryFocus] = useState('');
  const [expandedChapter, setExpandedChapter] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<DeityProfileData | null>(null);
  const [cache, setCache] = useState<Record<string, DeityProfileData>>({});
  const [speaking, setSpeaking] = useState(false);
  const [showHoloStage, setShowHoloStage] = useState(true);
  const [holoExpanded, setHoloExpanded] = useState(false);
  const [heroMedia, setHeroMedia] = useState<'photo' | 'holo'>('photo');
  const [showDivisions, setShowDivisions] = useState(false);
  const requestIdRef = useRef(0);

  const filteredDeities = useMemo(() => {
    return DEITY_CATALOG.filter((d) => {
      if (kotiFilter === 'all33' && !d.kotiGroup) return false;
      if (kotiFilter && kotiFilter !== 'all33' && d.kotiGroup !== kotiFilter) return false;
      if (!kotiFilter && groupFilter !== 'all' && d.group !== groupFilter) return false;
      return matchesDeitySearch(d, searchText);
    });
  }, [groupFilter, kotiFilter, searchText]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    setActiveTab('universe');
    setStoryQuery('');
    setActiveStoryFocus('');
    setExpandedChapter(1);
    setError(null);
    setProfile(null);
    setHeroMedia(selectedDeity && DEITY_PHOTO_MAP[selectedDeity.id] ? 'photo' : 'holo');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, [selectedDeity?.id]);

  const fetchProfile = async (
    deity: DeityNode,
    focus: string,
    targetLang: LanguageMode
  ) => {
    const reqId = ++requestIdRef.current;
    const cacheKey = `${deity.id}::${targetLang}::${focus.trim().toLowerCase()}`;
    if (cache[cacheKey]) {
      setProfile(cache[cacheKey]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const resp = await fetch('/api/deity/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deityId: deity.id,
          name: deity.name,
          sanskrit: deity.sanskrit,
          universeName: deity.universeName,
          symbols: deity.symbols,
          chapterTopics: deity.chapters.map((c) => c.title),
          focusStory: focus,
          language: targetLang,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || 'Could not load this deity profile.');
      }
      if (reqId !== requestIdRef.current) return;
      const parsed = data as DeityProfileData;
      setCache((prev) => ({ ...prev, [cacheKey]: parsed }));
      setProfile(parsed);
      if (parsed.chapters?.length > 0) {
        setExpandedChapter(parsed.chapters[0].chapterNumber || 1);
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

  useEffect(() => {
    if (!selectedDeity) return;
    void fetchProfile(selectedDeity, activeStoryFocus, language);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDeity?.id, activeStoryFocus, language]);

  const handleSpeakMantra = () => {
    if (!selectedDeity || !profile?.mantraDetail) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const text =
      language === 'hindi'
        ? profile.mantraDetail.hindiMeaning
        : profile.mantraDetail.englishMeaning;
    const utter = new SpeechSynthesisUtterance(`${selectedDeity.name}. ${text}`);
    utter.lang = language === 'hindi' ? 'hi-IN' : 'en-IN';
    utter.rate = 0.94;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  // ── DEDICATED DEITY UNIVERSE & PROFILE VIEW ─────────────────────────
  if (selectedDeity) {
    const bookmarkId = `deity-${selectedDeity.id}`;
    const isSaved = bookmarks.some((b) => b.id === bookmarkId);

    return (
      <main
        className="relative min-h-screen w-full pt-16 pb-20"
        style={{
          background: `radial-gradient(ellipse 80% 45% at 50% 8%, ${selectedDeity.accentHex}20 0%, rgba(5,8,17,0) 70%), #050811`,
        }}
      >
        <div className="mx-auto w-full max-w-6xl px-5 pt-6 sm:px-8">
          {/* Top navigation strip */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelectDeity(null)}
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>All Gods & Universes</span>
            </button>
            <div className="flex items-center gap-2.5">
              <LanguageToggle value={language} onChange={onChangeLanguage} compact />
              <button
                type="button"
                onClick={() =>
                  onToggleBookmark({
                    id: bookmarkId,
                    type: 'note',
                    title: `${selectedDeity.name} — ${selectedDeity.universeName}`,
                    subtitle: `${selectedDeity.sanskrit} · ${selectedDeity.epithet}`,
                    content: profile?.originSummary || selectedDeity.shortSummary,
                    devanagari: selectedDeity.mantraDevanagari,
                    transliteration: selectedDeity.mantraRoman,
                    savedAt: new Date().toISOString(),
                  })
                }
                title={isSaved ? 'Remove from Saved' : 'Save profile'}
                className="flex h-8 w-8 items-center justify-center border border-slate-700/80 bg-[#080e1b] text-slate-300 transition-colors hover:border-amber-400/60 hover:text-amber-200"
              >
                {isSaved ? (
                  <BookmarkCheck className="h-4 w-4 text-amber-300" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          {/* Deity Universe Hero */}
          <section className="holo-fade-up mt-6 grid grid-cols-1 items-center gap-8 border-b border-slate-800/80 pb-8 lg:grid-cols-[290px_1fr]">
            <div className="holo-card relative flex flex-col items-center justify-center overflow-hidden px-4 pt-3 pb-5 text-center">
              {/* Subtle drifting hologram grid */}
              <div
                aria-hidden="true"
                className="holo-grid-bg holo-grid-drift pointer-events-none absolute -top-10 right-0 bottom-0 left-0 opacity-45"
              />

              {/* Subtle corner reticles */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 left-2 h-3.5 w-3.5 border-t border-l opacity-80"
                style={{ borderColor: selectedDeity.accentHex }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2 right-2 h-3.5 w-3.5 border-t border-r opacity-80"
                style={{ borderColor: selectedDeity.accentHex }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2 left-2 h-3.5 w-3.5 border-b border-l opacity-80"
                style={{ borderColor: selectedDeity.accentHex }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2 bottom-2 h-3.5 w-3.5 border-r border-b opacity-80"
                style={{ borderColor: selectedDeity.accentHex }}
              />

              {/* Subtle holographic scan sweep */}
              <span
                aria-hidden="true"
                className="holo-scan-line pointer-events-none absolute inset-x-0 top-0 h-14 opacity-30"
                style={{
                  background: `linear-gradient(180deg, transparent 0%, ${selectedDeity.accentHex}42 50%, transparent 100%)`,
                }}
              />

              {/* Portrait Photo OR Interactive 3D Rotating Deity Universe Hologram */}
              {DEITY_PHOTO_MAP[selectedDeity.id] && heroMedia === 'photo' ? (
                <div className="relative flex h-52 w-full items-center justify-center">
                  <div className="relative flex h-44 w-44 items-center justify-center">
                    <span
                      aria-hidden="true"
                      className="holo-orbit-cw pointer-events-none absolute inset-0 rounded-full border border-dashed opacity-75"
                      style={{ borderColor: selectedDeity.accentHex }}
                    />
                    <span
                      aria-hidden="true"
                      className="holo-orbit-ccw pointer-events-none absolute inset-1.5 rounded-full border border-sky-400/50"
                    />
                    <div
                      className="relative h-36 w-36 overflow-hidden rounded-full border shadow-2xl"
                      style={{
                        borderColor: `${selectedDeity.accentHex}99`,
                        boxShadow: `0 0 28px ${selectedDeity.accentHex}40`,
                      }}
                    >
                      <img
                        src={DEITY_PHOTO_MAP[selectedDeity.id]}
                        alt={selectedDeity.name}
                        className="h-full w-full scale-[1.05] object-cover"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative h-52 w-full">
                  <DeityUniverseHolo
                    accentHex={selectedDeity.accentHex}
                    universeName={selectedDeity.universeName}
                    universeSanskrit={selectedDeity.universeSanskrit}
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="holo-float">
                      <DeitySymbol
                        symbol={selectedDeity.symbolKey}
                        color={selectedDeity.accentHex}
                        size={88}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div
                className="relative z-10 mt-1 text-xs font-semibold tracking-wide"
                style={{ color: selectedDeity.accentHex }}
              >
                {selectedDeity.universeName}
              </div>
              <div className="font-sanskrit relative z-10 text-xs text-slate-300">
                {selectedDeity.universeSanskrit}
              </div>
              {DEITY_PHOTO_MAP[selectedDeity.id] ? (
                <div className="relative z-10 mt-2.5 flex items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setHeroMedia('photo')}
                    className={`border px-2.5 py-1 text-[10px] font-medium transition-colors ${
                      heroMedia === 'photo'
                        ? 'border-amber-400/80 bg-amber-400/15 text-amber-100'
                        : 'border-slate-700/80 bg-[#080e1b] text-slate-400 hover:text-white'
                    }`}
                  >
                    Portrait
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroMedia('holo')}
                    className={`border px-2.5 py-1 text-[10px] font-medium transition-colors ${
                      heroMedia === 'holo'
                        ? 'border-sky-400/80 bg-sky-500/20 text-sky-100'
                        : 'border-slate-700/80 bg-[#080e1b] text-slate-400 hover:text-white'
                    }`}
                  >
                    3D Orbit
                  </button>
                </div>
              ) : (
                <div className="relative z-10 mt-1 text-[10px] text-slate-500">
                  Drag to rotate 3D universe
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span style={{ color: selectedDeity.accentHex }}>
                  {selectedDeity.eraLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>First mention: {selectedDeity.firstMention}</span>
                <span aria-hidden="true">·</span>
                <span>Vahana: {selectedDeity.vahana}</span>
              </div>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                  {selectedDeity.name}
                </h1>
                <span className="font-sanskrit text-xl text-amber-200/90 sm:text-2xl">
                  {selectedDeity.sanskrit}
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-300">{selectedDeity.epithet}</p>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-200">
                {profile?.originSummary || selectedDeity.shortSummary}
              </p>

              <div className="mt-4 text-xs text-slate-400">
                <span className="text-slate-300">Sacred symbols: </span>
                {selectedDeity.symbols.join(' · ')}
              </div>

              {/* Search any specific story/chapter of this deity */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setActiveTab('chapters');
                  setActiveStoryFocus(storyQuery.trim());
                }}
                className="mt-5 flex max-w-xl items-center gap-2"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={storyQuery}
                    onChange={(e) => setStoryQuery(e.target.value)}
                    placeholder={`Ask any story or chapter of ${selectedDeity.name} (English / Hinglish / Hindi)`}
                    className="w-full border border-slate-700/80 bg-[#050a14] py-2 pr-3 pl-8 text-xs text-white placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="holo-cta-sheen shrink-0 whitespace-nowrap bg-amber-400 px-4 py-2 text-xs font-semibold text-[#050811] transition-colors hover:bg-amber-300"
                >
                  Open Story
                </button>
                {activeStoryFocus && (
                  <button
                    type="button"
                    onClick={() => {
                      setStoryQuery('');
                      setActiveStoryFocus('');
                    }}
                    className="shrink-0 border border-slate-700 px-2.5 py-2 text-xs text-slate-300 hover:text-white"
                  >
                    Reset
                  </button>
                )}
              </form>
            </div>
          </section>

          {/* Profile Tabs */}
          <div className="holo-scroll mt-4 flex items-center gap-2 overflow-x-auto border-b border-slate-800 pb-0.5">
            {PROFILE_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-medium transition-colors ${
                    active
                      ? 'border-amber-400 text-amber-200'
                      : 'border-transparent text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Loading / Error */}
          {loading && !profile && (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-amber-300" />
              <p className="mt-3 text-sm text-slate-300">
                Opening {selectedDeity.name}&apos;s universe ({selectedDeity.universeName})...
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Preparing sacred symbol meanings, Vedic origins, and chapter-wise stories.
              </p>
            </div>
          )}

          {error && (
            <div className="mt-6 border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
              <p className="font-medium">Could not load this profile</p>
              <p className="mt-1 text-xs text-rose-200/80">{error}</p>
              <button
                type="button"
                onClick={() => void fetchProfile(selectedDeity, activeStoryFocus, language)}
                className="mt-3 border border-rose-400/50 px-3 py-1.5 text-xs font-medium hover:bg-rose-900/40"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Profile Tab Content */}
          {profile && (
            <div
              key={activeTab}
              className={`holo-fade-up mt-7 space-y-8 transition-opacity ${loading ? 'opacity-50' : 'opacity-100'}`}
            >
              {activeTab === 'universe' && (
                <>
                  <section className="border border-slate-800 bg-[#080e1b] p-6">
                    <div
                      className="text-xs font-semibold"
                      style={{ color: selectedDeity.accentHex }}
                    >
                      Universe · {profile.universeName}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-slate-200">
                      {profile.universeDescription}
                    </p>
                  </section>

                  <section>
                    <h2 className="border-b border-slate-800 pb-2 text-sm font-semibold text-amber-300">
                      Meaning of Every Sacred Symbol
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {profile.symbolMeanings.map((item, idx) => (
                        <div key={idx} className="border border-slate-800 bg-[#080e1b] p-4">
                          <div
                            className="text-sm font-semibold"
                            style={{ color: selectedDeity.accentHex }}
                          >
                            {item.symbol}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                            {item.meaning}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h2 className="border-b border-slate-800 pb-2 text-sm font-semibold text-sky-300">
                      Connected Scriptures in 3D View
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                      {profile.connectedScriptures.map((ref, idx) => {
                        const match = ref.id ? SCRIPTURE_MAP[ref.id] : undefined;
                        return (
                          <button
                            key={`${ref.title}-${idx}`}
                            type="button"
                            onClick={() => onJumpToScripture(match ? match.id : ref.title)}
                            className="flex items-start justify-between gap-3 border border-slate-800 bg-[#091120] p-4 text-left transition-colors hover:border-sky-400/50 hover:bg-[#0d182d]"
                          >
                            <div>
                              <div className="flex items-center gap-2 text-xs font-semibold text-sky-200">
                                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                                <span>{match ? match.title : ref.title}</span>
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                {ref.reason}
                              </p>
                            </div>
                            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500" />
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </>
              )}

              {activeTab === 'chapters' && (
                <section className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-semibold text-amber-300">
                      Chapter-Wise Stories & Teachings
                    </h2>
                    {activeStoryFocus && (
                      <span className="text-xs text-sky-300">
                        Custom story: {activeStoryFocus}
                      </span>
                    )}
                  </div>

                  {/* Quick chapter selector pills/buttons */}
                  <div className="holo-scroll flex items-center gap-2 overflow-x-auto pb-1">
                    {profile.chapters.map((ch) => {
                      const active = expandedChapter === ch.chapterNumber;
                      return (
                        <button
                          key={ch.chapterNumber}
                          type="button"
                          onClick={() => setExpandedChapter(ch.chapterNumber)}
                          className={`shrink-0 whitespace-nowrap border px-3 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                              : 'border-slate-800 bg-[#080e1b] text-slate-400 hover:text-white'
                          }`}
                        >
                          Ch {ch.chapterNumber}: {ch.title}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-3">
                    {profile.chapters.map((ch) => {
                      const isOpen = expandedChapter === ch.chapterNumber;
                      return (
                        <article
                          key={`${ch.chapterNumber}-${ch.title}`}
                          className={`border transition-colors ${
                            isOpen
                              ? 'border-amber-400/50 bg-[#0a1222]'
                              : 'border-slate-800 bg-[#080e1b]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedChapter(ch.chapterNumber)}
                            className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                          >
                            <div>
                              <div className="font-mono-tabular text-[11px] text-slate-400">
                                Chapter {ch.chapterNumber} · {ch.sourceRef}
                              </div>
                              <h3 className="mt-1 text-base font-semibold text-white">
                                {ch.title}
                              </h3>
                            </div>
                            <span className="shrink-0 text-xs text-amber-300">
                              {isOpen ? 'Reading' : 'Read'}
                            </span>
                          </button>

                          {isOpen && (
                            <div className="holo-fade-up border-t border-slate-800/90 px-5 py-4">
                              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-200">
                                {ch.story}
                              </p>
                              <div className="mt-4 border border-amber-400/25 bg-amber-950/15 px-4 py-3">
                                <div className="text-[11px] font-semibold text-amber-300">
                                  Life Lesson
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                                  {ch.keyLesson}
                                </p>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              {activeTab === 'vedas' && (
                <section>
                  <h2 className="border-b border-slate-800 pb-2 text-sm font-semibold text-amber-300">
                    Where {selectedDeity.name} Appears in the Vedas & Upanishads
                  </h2>
                  <div className="mt-4 divide-y divide-slate-800/80 border border-slate-800 bg-[#080e1b]">
                    {profile.vedicReferences.map((ref, idx) => (
                      <div key={idx} className="p-5">
                        <div className="text-xs font-semibold text-sky-200">
                          {ref.text} ·{' '}
                          <span className="font-mono-tabular text-slate-400">
                            {ref.reference}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                          {ref.insight}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {activeTab === 'mantra' && (
                <div className="space-y-7">
                  <section className="border border-slate-700/70 bg-[#0b1324] p-6">
                    <div className="flex items-center justify-between gap-3">
                      <div className="font-mono-tabular text-xs text-amber-200/90">
                        {profile.mantraDetail.reference}
                      </div>
                      <button
                        type="button"
                        onClick={handleSpeakMantra}
                        className="inline-flex items-center gap-1.5 border border-slate-700 px-3 py-1.5 text-xs text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-200"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{speaking ? 'Stop' : 'Listen'}</span>
                      </button>
                    </div>
                    <p className="font-sanskrit mt-4 text-2xl leading-loose text-amber-100">
                      {profile.mantraDetail.devanagari}
                    </p>
                    <p className="font-editorial mt-2 text-base italic text-slate-300">
                      {profile.mantraDetail.transliteration}
                    </p>
                    <p className="mt-3 text-xs text-slate-400">
                      <span className="font-medium text-slate-300">Word meaning: </span>
                      {profile.mantraDetail.wordByWord}
                    </p>
                    <div className="mt-4 space-y-2 text-sm leading-relaxed">
                      <p className="text-slate-100">
                        <span className="mr-1.5 text-xs text-slate-400">English:</span>
                        {profile.mantraDetail.englishMeaning}
                      </p>
                      <p className="font-sanskrit text-sm text-sky-200/90">
                        <span className="mr-1.5 font-sans text-xs text-slate-400">हिन्दी:</span>
                        {profile.mantraDetail.hindiMeaning}
                      </p>
                    </div>
                  </section>

                  <section>
                    <h2 className="border-b border-slate-800 pb-2 text-sm font-semibold text-amber-300">
                      Festivals & Sacred Places
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {profile.festivalsAndPlaces.map((item, idx) => (
                        <div key={idx} className="border border-slate-800 bg-[#080e1b] p-4">
                          <div className="text-sm font-semibold text-white">{item.name}</div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-300">
                            {item.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    );
  }

  // ── ALL GODS & SACRED SYMBOLS DIRECTORY ─────────────────────────────
  return (
    <main className="cosmic-page-aura mx-auto w-full max-w-6xl px-5 pt-24 pb-20 sm:px-8">
      <div className="border-b border-slate-800 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-amber-300">Deities, Sacred Symbols & Lokas</div>
          <LanguageToggle value={language} onChange={onChangeLanguage} compact />
        </div>
        <h1 className="headline-balance mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Every God&apos;s Universe & Chapter-Wise Stories
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300">
          Includes <strong className="font-semibold text-amber-200">all 33 Koti Devtas</strong> individually (12 Adityas, 11 Rudras, 8 Vasus, 2 Ashvins) plus Trimurti, Navagrahas, Devi, Sacred Rivers, and Dashavatara—{DEITY_CATALOG.length} deities, each with its own unique animated symbol, loka, Vedic origin, and chapter-wise stories.
        </p>

        {/* Search + Dynamic custom deity */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search any deity, symbol, or universe (e.g. Shiv, Trishul, Ganesh, Kailasha, Maa Durga)..."
              className="w-full border border-slate-700/80 bg-[#080e1b] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
            />
          </div>
          {searchText.trim().length > 1 && (
            <button
              type="button"
              onClick={() => onOpenCustomDeity(searchText.trim())}
              className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-amber-400 px-4 py-2.5 text-xs font-semibold text-[#050811] transition-colors hover:bg-amber-300"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Open &ldquo;{searchText.trim()}&rdquo;</span>
            </button>
          )}
        </div>

        {/* Group filter tabs + 3D Hologram toggle */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="holo-scroll flex items-center gap-1 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => {
                setGroupFilter('all');
                setKotiFilter(null);
              }}
              className={`shrink-0 whitespace-nowrap px-3.5 py-2 text-xs font-medium transition-colors ${
                !kotiFilter && groupFilter === 'all'
                  ? 'bg-slate-800 text-amber-200'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              All ({DEITY_CATALOG.length})
            </button>
            {DEITY_GROUPS.map((g) => {
              const count = DEITY_CATALOG.filter((d) => d.group === g.id).length;
              const active = !kotiFilter && groupFilter === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setGroupFilter(g.id);
                    setKotiFilter(null);
                  }}
                  className={`shrink-0 whitespace-nowrap px-3.5 py-2 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  {g.label} · {g.sanskrit} ({count})
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setShowHoloStage((v) => !v)}
            className="inline-flex shrink-0 items-center gap-1.5 border border-slate-700/80 bg-[#080e1b] px-3 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:border-amber-400/60"
          >
            <Box className="h-3.5 w-3.5" />
            <span>{showHoloStage ? 'Hide 3D Hologram' : 'Show 3D Hologram'}</span>
          </button>
        </div>

        {/* Dedicated 33 Koti Devta quick filter bar */}
        <div className="holo-scroll mt-2.5 flex items-center gap-1.5 overflow-x-auto border-t border-slate-800/70 pt-2.5 pb-0.5 text-[11px]">
          <span className="mr-1 shrink-0 font-medium text-amber-300">33 Koti:</span>
          <button
            type="button"
            onClick={() => {
              setGroupFilter('all');
              setKotiFilter(kotiFilter === 'all33' ? null : 'all33');
            }}
            className={`shrink-0 whitespace-nowrap border px-2.5 py-1 transition-colors ${
              kotiFilter === 'all33'
                ? 'border-amber-400 bg-amber-400/15 text-amber-200'
                : 'border-slate-800 bg-[#080e1b] text-slate-300 hover:border-amber-400/40 hover:text-amber-200'
            }`}
          >
            All 33 Koti ({DEITY_CATALOG.filter((d) => d.kotiGroup).length})
          </button>
          <button
            type="button"
            onClick={() => setShowDivisions((v) => !v)}
            className={`shrink-0 whitespace-nowrap border px-2.5 py-1 font-medium transition-colors ${
              showDivisions
                ? 'border-emerald-400 bg-emerald-400/15 text-emerald-200'
                : 'border-emerald-400/40 bg-emerald-950/25 text-emerald-300 hover:border-emerald-400 hover:bg-emerald-400/15'
            }`}
          >
            {showDivisions ? 'Hide' : 'Open'} 33 Koti Research &amp; All Divisions (13)
          </button>
          {KOTI_GROUPS.map((kg) => {
            const active = kotiFilter === kg.id;
            return (
              <button
                key={kg.id}
                type="button"
                onClick={() => {
                  setGroupFilter('all');
                  setKotiFilter(active ? null : kg.id);
                }}
                className={`shrink-0 whitespace-nowrap border px-2.5 py-1 transition-colors ${
                  active
                    ? 'border-amber-400 bg-amber-400/15 text-white'
                    : 'border-slate-800 bg-[#080e1b] text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <span style={{ color: kg.color }}>●</span> {kg.label} · {kg.sanskrit}
              </button>
            );
          })}
        </div>
      </div>

      {/* 33 Koti Research & Multiple Nested Deity Divisions Explorer */}
      {showDivisions && (
        <DeityDivisionsExplorer
          onSelectDeity={onSelectDeity}
          onClose={() => setShowDivisions(false)}
        />
      )}

      {/* Interactive 3D Gods Pantheon Hologram Stage */}
      {showHoloStage && (
        <section
          className={`holo-fade-up relative mt-6 overflow-hidden border border-slate-700/70 bg-[#050a14] transition-all duration-300 ${
            holoExpanded ? 'h-[580px]' : 'h-[360px] sm:h-[400px]'
          }`}
          style={{
            background:
              'radial-gradient(ellipse 75% 60% at 50% 48%, rgba(232,176,75,0.11) 0%, rgba(56,189,248,0.05) 45%, #050811 85%)',
          }}
        >
          {/* Drifting subtle holographic blueprint grid */}
          <div
            aria-hidden="true"
            className="holo-grid-bg holo-grid-drift pointer-events-none absolute -top-10 right-0 bottom-0 left-0 opacity-35"
          />

          {/* HUD Corner Reticles */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 z-10 h-4 w-4 border-t border-l border-amber-400/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 z-10 h-4 w-4 border-t border-r border-amber-400/75"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 h-4 w-4 border-b border-l border-sky-400/65"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2.5 bottom-2.5 z-10 h-4 w-4 border-r border-b border-sky-400/65"
          />

          {/* Top-left hint & legend */}
          <div className="pointer-events-none absolute top-4 left-5 z-10">
            <div className="text-xs font-semibold text-amber-200">
              3D Deva Mandal Hologram
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">
              Drag to orbit · Scroll to zoom · Tap any glowing deity to enter their universe
            </div>
          </div>

          {/* Top-right expand button */}
          <button
            type="button"
            onClick={() => setHoloExpanded((v) => !v)}
            title={holoExpanded ? 'Compact hologram' : 'Expand hologram'}
            className="absolute top-3.5 right-4 z-10 inline-flex items-center gap-1.5 border border-slate-700/80 bg-[#080e1b]/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-200"
          >
            {holoExpanded ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Compact</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Expand</span>
              </>
            )}
          </button>

          {/* Bottom-left ring legend */}
          <div className="pointer-events-none absolute bottom-3 left-5 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-400">
            <span className="text-amber-300">Ring 1 · Vedic</span>
            <span className="text-sky-300">Ring 2 · Trimurti &amp; Navagraha</span>
            <span className="text-pink-300">Ring 3 · Devi &amp; Rivers</span>
            <span className="text-emerald-300">Ring 4 · Avatars &amp; Guardians</span>
          </div>

          <DeityHoloGalaxy
            deities={DEITY_CATALOG}
            groupFilter={groupFilter}
            kotiFilter={kotiFilter}
            onSelectDeity={onSelectDeity}
            compact={!holoExpanded}
          />
        </section>
      )}

      {/* Deity Cards Grid */}
      {filteredDeities.length === 0 ? (
        <div className="mt-10 border border-slate-800 bg-[#080e1b] p-8 text-center">
          <p className="text-sm text-slate-300">
            &ldquo;{searchText}&rdquo; is not in the quick cards, but you can open a full Universe Profile for any deity right now.
          </p>
          <button
            type="button"
            onClick={() => onOpenCustomDeity(searchText.trim())}
            className="mt-4 bg-amber-400 px-5 py-2 text-xs font-semibold text-[#050811] hover:bg-amber-300"
          >
            Open Profile for &ldquo;{searchText.trim()}&rdquo;
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredDeities.map((deity, idx) => (
            <button
              key={deity.id}
              type="button"
              onClick={() => onSelectDeity(deity)}
              style={{ animationDelay: `${(idx % 12) * 28}ms` }}
              className="holo-fade-up holo-card group relative flex h-full flex-col justify-between overflow-hidden p-5 text-left transition-all duration-300 hover:-translate-y-1"
            >
              {/* Subtle accent aura glow on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -left-12 h-36 w-36 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background: `radial-gradient(circle, ${deity.accentHex}24 0%, transparent 70%)`,
                }}
              />

              {/* Subtle HUD corner reticles revealed on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 left-1.5 h-3 w-3 border-t border-l opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                style={{ borderColor: deity.accentHex }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1.5 right-1.5 h-3 w-3 border-t border-r opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                style={{ borderColor: deity.accentHex }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1.5 left-1.5 h-3 w-3 border-b border-l opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                style={{ borderColor: deity.accentHex }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-1.5 bottom-1.5 h-3 w-3 border-r border-b opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                style={{ borderColor: deity.accentHex }}
              />

              <div className="relative z-10">
                <div className="flex items-start justify-between gap-4">
                  {DEITY_PHOTO_MAP[deity.id] ? (
                    <div className="relative flex h-[60px] w-[60px] shrink-0 items-center justify-center">
                      <span
                        aria-hidden="true"
                        className="holo-orbit-cw pointer-events-none absolute inset-0 rounded-full border border-dashed opacity-70"
                        style={{ borderColor: deity.accentHex }}
                      />
                      <div
                        className="relative h-[50px] w-[50px] overflow-hidden rounded-full border"
                        style={{ borderColor: `${deity.accentHex}99` }}
                      >
                        <img
                          src={DEITY_PHOTO_MAP[deity.id]}
                          alt={deity.name}
                          loading="lazy"
                          className="h-full w-full scale-[1.06] object-cover transition-transform duration-300 group-hover:scale-[1.12]"
                        />
                      </div>
                    </div>
                  ) : (
                    <DeitySymbol
                      symbol={deity.symbolKey}
                      color={deity.accentHex}
                      size={60}
                    />
                  )}
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-300" />
                </div>

                <div className="mt-3 flex items-baseline gap-2.5">
                  <h2 className="text-xl font-semibold text-white transition-colors group-hover:text-amber-200">
                    {deity.name}
                  </h2>
                  <span className="font-sanskrit text-sm text-amber-200/80">
                    {deity.sanskrit}
                  </span>
                </div>
                <div
                  className="mt-0.5 text-xs font-medium"
                  style={{ color: deity.accentHex }}
                >
                  {deity.universeName} · {deity.universeSanskrit}
                  {deity.kotiGroup && (
                    <span className="ml-1.5 text-[10px] text-amber-300/90">
                      · 33 Koti ({deity.kotiGroup === 'aditya' ? 'Aditya' : deity.kotiGroup === 'rudra' ? 'Rudra' : deity.kotiGroup === 'vasu' ? 'Vasu' : 'Ashvin'})
                    </span>
                  )}
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                  {deity.shortSummary}
                </p>
              </div>

              <div className="relative z-10 mt-4 border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
                {deity.symbols.slice(0, 3).join(' · ')}
              </div>
            </button>
          ))}
        </div>
      )}
    </main>
  );
}
