import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Film,
  Grid3X3,
  Hand,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ScanLine,
  Search,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import AskArchiveModal from './components/AskArchiveModal';
import CanonView from './components/CanonView';
import CommandSearchModal from './components/CommandSearchModal';
import CompareView from './components/CompareView';
import DailyShlokaModal from './components/DailyShlokaModal';
import GodsView from './components/GodsView';
import HandGestureController from './components/HandGestureController';
import HoloObservatory, { type HoloOrbitHandle } from './components/HoloObservatory';
import JarvisAssistant, { type JarvisAction } from './components/JarvisAssistant';
import LanguageToggle from './components/LanguageToggle';
import { OfflineBanner, PWAInstallButton } from './components/PWAInstallButton';
import SavedView from './components/SavedView';
import ScriptureInspector from './components/ScriptureInspector';
import StarkHudOverlay from './components/StarkHudOverlay';
import StoryTheaterModal, { type StoryTheaterTarget } from './components/StoryTheaterModal';
import TimelineView from './components/TimelineView';
import {
  LAYER_META,
  matchesScriptureSearch,
  SCRIPTURE_CANON,
  SCRIPTURE_MAP,
} from './data/canon';
import { getBookChapters, type BookChapter } from './data/bookChapters';
import { DEITY_CATALOG, findDeityByName } from './data/deities';
import { playHoloChime, setAmbientDrone } from './lib/audio';
import type {
  ActiveView,
  DeityNode,
  LanguageMode,
  SavedBookmark,
  ScriptureLayerId,
  ScriptureNode,
} from './types/scripture';

const STORAGE_KEY = 'veda_yantra_bookmarks_v1';
const LANG_KEY = 'veda_yantra_language_v1';
const PROGRESS_KEY = 'veda_yantra_progress_v1';

interface StudyProgress {
  scriptureIds: string[];
  deityIds: string[];
  lastLabel?: string;
  lastKind?: 'scripture' | 'deity';
  lastId?: string;
}

function loadBookmarks(): SavedBookmark[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadLanguage(): LanguageMode {
  try {
    const raw = localStorage.getItem(LANG_KEY);
    if (raw === 'hinglish' || raw === 'hindi' || raw === 'english') return raw;
    return 'english';
  } catch {
    return 'english';
  }
}

function loadProgress(): StudyProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { scriptureIds: [], deityIds: [] };
    const parsed = JSON.parse(raw);
    return {
      scriptureIds: Array.isArray(parsed?.scriptureIds) ? parsed.scriptureIds : [],
      deityIds: Array.isArray(parsed?.deityIds) ? parsed.deityIds : [],
      lastLabel: typeof parsed?.lastLabel === 'string' ? parsed.lastLabel : undefined,
      lastKind: parsed?.lastKind === 'scripture' || parsed?.lastKind === 'deity' ? parsed.lastKind : undefined,
      lastId: typeof parsed?.lastId === 'string' ? parsed.lastId : undefined,
    };
  } catch {
    return { scriptureIds: [], deityIds: [] };
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('observatory');
  const [language, setLanguage] = useState<LanguageMode>(() => loadLanguage());
  const [selectedScripture, setSelectedScripture] = useState<ScriptureNode | null>(null);
  const [selectedDeity, setSelectedDeity] = useState<DeityNode | null>(null);
  const [highlightedIds, setHighlightedIds] = useState<string[]>([]);
  const [activeLayer, setActiveLayer] = useState<ScriptureLayerId | 'all'>('all');
  const [explodeAmount, setExplodeAmount] = useState(0.28);
  const [autoRotate, setAutoRotate] = useState(true);
  const [blueprintMode, setBlueprintMode] = useState(false);
  const [scanSignal, setScanSignal] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ambientOn, setAmbientOn] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [askOpen, setAskOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [storyTarget, setStoryTarget] = useState<StoryTheaterTarget | null>(null);
  const [compareSeed, setCompareSeed] = useState<string | undefined>(undefined);
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>(() => loadBookmarks());
  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());
  const [handCamOn, setHandCamOn] = useState(false);
  const [activeChapterIndex, setActiveChapterIndex] = useState<number | null>(null);
  const [externalChapterFocus, setExternalChapterFocus] = useState<{ text: string; seq: number } | null>(null);
  const [liveChapterBreakdown, setLiveChapterBreakdown] = useState<Array<{ label: string; detail: string }>>([]);
  const orbitHandleRef = useRef<HoloOrbitHandle | null>(null);
  const pendingOrbitCmdRef = useRef<
    ('left' | 'right' | 'up' | 'down' | 'in' | 'out' | 'top' | 'reset') | null
  >(null);

  useEffect(() => {
    setActiveChapterIndex(null);
    setExternalChapterFocus(null);
    setLiveChapterBreakdown([]);
  }, [selectedScripture?.id]);

  const activeBookChapters = useMemo(() => {
    if (!selectedScripture) return [] as BookChapter[];
    return getBookChapters(selectedScripture, liveChapterBreakdown);
  }, [selectedScripture, liveChapterBreakdown]);

  const chapterOrbitConfig = useMemo(() => {
    if (!selectedScripture || activeBookChapters.length === 0) return null;
    return {
      scripture: selectedScripture,
      chapters: activeBookChapters,
      activeIndex: activeChapterIndex,
    };
  }, [selectedScripture, activeBookChapters, activeChapterIndex]);

  useEffect(() => {
    if (activeView !== 'observatory' || !pendingOrbitCmdRef.current) return;
    const preset = pendingOrbitCmdRef.current;
    const timer = window.setTimeout(() => {
      if (orbitHandleRef.current) {
        orbitHandleRef.current.nudgeView(preset);
        pendingOrbitCmdRef.current = null;
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [activeView]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [bookmarks]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, language);
    } catch {
      // Ignore storage errors silently
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors silently
    }
  }, [progress]);

  useEffect(() => {
    setAmbientDrone(ambientOn);
    return () => {
      if (ambientOn) setAmbientDrone(false);
    };
  }, [ambientOn]);

  useEffect(() => {
    if (scanSignal === 0) return;
    const timer = window.setTimeout(() => setScanning(false), 2250);
    return () => window.clearTimeout(timer);
  }, [scanSignal]);

  const triggerScan = () => {
    playHoloChime('layer', soundEnabled);
    setScanning(true);
    setScanSignal((n) => n + 1);
  };

  // Global shortcuts: Ctrl/Cmd+K or '/' opens instant search; H dock, B blueprint, S scan
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        setAskOpen(false);
        setDailyOpen(false);
        setSearchOpen((prev) => !prev);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '/' && !askOpen && !dailyOpen && !storyTarget) {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (activeView === 'observatory' && !askOpen && !dailyOpen && !searchOpen && !storyTarget) {
        if (e.key === 'd' || e.key === 'D') {
          setDockCollapsed((prev) => !prev);
        } else if (e.key === 'b' || e.key === 'B') {
          playHoloChime('layer', soundEnabled);
          setBlueprintMode((prev) => !prev);
        } else if (e.key === 's' || e.key === 'S') {
          playHoloChime('layer', soundEnabled);
          setScanning(true);
          setScanSignal((n) => n + 1);
        } else if (e.key === 'h' || e.key === 'H') {
          playHoloChime('open', soundEnabled);
          setHandCamOn((prev) => !prev);
        } else if (e.key === 'Escape') {
          if (selectedScripture) setSelectedScripture(null);
          else if (handCamOn) setHandCamOn(false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeView, askOpen, dailyOpen, searchOpen, storyTarget, soundEnabled, selectedScripture, handCamOn]);

  const recordScriptureVisit = (node: ScriptureNode) => {
    setProgress((prev) => ({
      ...prev,
      scriptureIds:
        SCRIPTURE_MAP[node.id] && !prev.scriptureIds.includes(node.id)
          ? [...prev.scriptureIds, node.id]
          : prev.scriptureIds,
      lastKind: 'scripture',
      lastId: node.id,
      lastLabel: node.title,
    }));
  };

  const recordDeityVisit = (deity: DeityNode) => {
    setProgress((prev) => ({
      ...prev,
      deityIds:
        !deity.id.startsWith('custom-deity-') && !prev.deityIds.includes(deity.id)
          ? [...prev.deityIds, deity.id]
          : prev.deityIds,
      lastKind: 'deity',
      lastId: deity.id,
      lastLabel: deity.name,
    }));
  };

  const handleSelectScripture = (node: ScriptureNode) => {
    playHoloChime('select', soundEnabled);
    setSelectedScripture(node);
    setHighlightedIds([]);
    recordScriptureVisit(node);
  };

  const handleOpenByIdOrTitle = (idOrTitle: string) => {
    const byId = SCRIPTURE_MAP[idOrTitle];
    if (byId) {
      setActiveView('observatory');
      handleSelectScripture(byId);
      return;
    }
    const fuzzyMatch = SCRIPTURE_CANON.find((s) =>
      matchesScriptureSearch(s, idOrTitle)
    );
    if (fuzzyMatch) {
      setActiveView('observatory');
      handleSelectScripture(fuzzyMatch);
      return;
    }
    // Dynamic entry for any scripture in the wider Indian tradition
    const lower = idOrTitle.toLowerCase();
    const customNode: ScriptureNode = {
      id: `custom-${lower.replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`,
      title: idOrTitle,
      sanskrit: 'ग्रन्थ',
      transliteration: idOrTitle,
      layer: 'granthas',
      categoryLabel: 'Library Entry',
      tradition: 'Indian Tradition',
      structure: 'Live guide',
      estimatedVerses: 'Full scope',
      primaryFocus: `Simple guide to ${idOrTitle}.`,
      summary: `Live guide generated for ${idOrTitle}.`,
      deitiesOrFigures: [],
      linkedIds: [],
      featuredSampleRef: 'Main teaching or famous shloka',
      suggestedPrompts: [
        `${idOrTitle} simple matlab batao`,
        `Key Sanskrit shloka from ${idOrTitle}`,
        `Main chapters and stories of ${idOrTitle}`,
      ],
    };
    setActiveView('observatory');
    handleSelectScripture(customNode);
  };

  const handleToggleBookmark = (entry: SavedBookmark) => {
    playHoloChime('layer', soundEnabled);
    setBookmarks((prev) => {
      const exists = prev.some((item) => item.id === entry.id);
      if (exists) return prev.filter((item) => item.id !== entry.id);
      return [entry, ...prev];
    });
  };

  const handleAddNote = (title: string, content: string) => {
    const entry: SavedBookmark = {
      id: `note-${Date.now()}`,
      type: 'note',
      title,
      subtitle: new Date().toLocaleDateString(),
      content,
      savedAt: new Date().toISOString(),
    };
    setBookmarks((prev) => [entry, ...prev]);
  };

  const handleCompareFromInspector = (title: string) => {
    setCompareSeed(title);
    setSelectedScripture(null);
    setActiveView('compare');
  };

  const handleOpenDeityProfile = (deity: DeityNode) => {
    playHoloChime('select', soundEnabled);
    setSelectedScripture(null);
    setSelectedDeity(deity);
    setActiveView('gods');
    recordDeityVisit(deity);
  };

  const handleOpenCustomDeity = (name: string) => {
    const matched = findDeityByName(name);
    if (matched) {
      handleOpenDeityProfile(matched);
      return;
    }
    const clean = name.trim();
    const custom: DeityNode = {
      id: `custom-deity-${clean.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}`,
      name: clean,
      sanskrit: 'देवता',
      epithet: 'Sacred Deity Profile',
      group: 'avatars',
      eraLabel: 'Vedic & Puranic Tradition',
      universeName: `${clean} Loka`,
      universeSanskrit: 'दिव्यलोक',
      accentHex: '#E8B04B',
      symbolKey: 'lotus',
      symbols: ['Sacred Emblem', 'Lotus', 'Vahana', 'Abhaya Mudra'],
      vahana: 'Traditional Vahana',
      mantraDevanagari: 'ॐ नमः',
      mantraRoman: `Om ${clean} Namah`,
      shortSummary: `Full profile, sacred symbols, Vedic origins, and chapter-wise stories for ${clean}.`,
      firstMention: 'Vedas & Puranas',
      aliases: [],
      linkedScriptureIds: ['rigveda', 'bhagavata-purana'],
      chapters: [
        { number: 1, title: 'Origins & First Appearance', focus: 'Earliest mentions in scriptures' },
        { number: 2, title: 'Sacred Symbols & Meaning', focus: 'Weapons, mudras, and vahana' },
        { number: 3, title: 'Iconic Story & Teaching', focus: 'Memorable episode and life lesson' },
      ],
    };
    handleOpenDeityProfile(custom);
  };

  const handleJarvisAction = (action: JarvisAction): string => {
    const args = action.args || {};
    switch (action.type) {
      case 'control_orbit': {
        const cmd = String(args.action || '').toLowerCase();
        const layer = args.layer ? String(args.layer).toLowerCase() : '';

        // Global non-orbit utility actions execute immediately on any view
        if (cmd === 'hand_cam_on') {
          setActiveView('observatory');
          setHandCamOn(true);
          return 'Hand Cam enabled';
        }
        if (cmd === 'hand_cam_off') {
          setHandCamOn(false);
          return 'Hand Cam disabled';
        }
        if (cmd === 'ambient_on') {
          setAmbientOn(true);
          return 'Om drone enabled';
        }
        if (cmd === 'ambient_off') {
          setAmbientOn(false);
          return 'Om drone stopped';
        }
        if (cmd === 'mute') {
          setSoundEnabled(false);
          return 'Sound muted';
        }
        if (cmd === 'unmute') {
          setSoundEnabled(true);
          return 'Sound unmuted';
        }
        if (cmd === 'daily_shloka') {
          setDailyOpen(true);
          return 'Opened Aaj ka Shloka';
        }
        if (cmd === 'open_search') {
          setSearchOpen(true);
          return 'Opened Quick Jump search';
        }
        if (cmd === 'close_overlays') {
          setAskOpen(false);
          setDailyOpen(false);
          setSearchOpen(false);
          setStoryTarget(null);
          setSelectedScripture(null);
          setHandCamOn(false);
          return 'Closed overlays';
        }

        setActiveView('observatory');
        if (
          layer === 'all' ||
          layer === 'vedas' ||
          layer === 'upanishads' ||
          layer === 'itihasas' ||
          layer === 'puranas' ||
          layer === 'granthas'
        ) {
          setActiveLayer(layer as ScriptureLayerId | 'all');
        }

        const runNudge = (
          preset: 'left' | 'right' | 'up' | 'down' | 'in' | 'out' | 'top' | 'reset'
        ) => {
          if (orbitHandleRef.current) {
            orbitHandleRef.current.nudgeView(preset);
          } else {
            pendingOrbitCmdRef.current = preset;
          }
        };

        switch (cmd) {
          case 'rotate_left':
            runNudge('left');
            break;
          case 'rotate_right':
            runNudge('right');
            break;
          case 'tilt_up':
            runNudge('up');
            break;
          case 'tilt_down':
            runNudge('down');
            break;
          case 'zoom_in':
            runNudge('in');
            break;
          case 'zoom_out':
            runNudge('out');
            break;
          case 'top_view':
            runNudge('top');
            break;
          case 'reset':
            setExplodeAmount(0.28);
            setActiveLayer('all');
            setHighlightedIds([]);
            setResetSignal((n) => n + 1);
            runNudge('reset');
            break;
          case 'expand':
            setExplodeAmount(0.92);
            break;
          case 'collapse':
            setExplodeAmount(0.05);
            break;
          case 'blueprint_on':
            setBlueprintMode(true);
            break;
          case 'blueprint_off':
            setBlueprintMode(false);
            break;
          case 'scan':
            triggerScan();
            break;
          case 'pause':
            setAutoRotate(false);
            break;
          case 'resume':
            setAutoRotate(true);
            break;
        }
        return `Orbit ${cmd}`;
      }
      case 'open_scripture': {
        const q = String(args.query || '').trim();
        if (q) handleOpenByIdOrTitle(q);
        return `Opened ${q}`;
      }
      case 'open_deity': {
        const name = String(args.name || '').trim();
        if (name) handleOpenCustomDeity(name);
        return `Opened ${name}`;
      }
      case 'play_story': {
        const title = String(args.title || 'Bhagavad Gita').trim();
        const focusTopic = args.focusTopic ? String(args.focusTopic).trim() : undefined;
        const found = SCRIPTURE_CANON.find((s) => matchesScriptureSearch(s, title));
        setStoryTarget({
          subjectKind: 'scripture',
          subjectId: found?.id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          title: found?.title || title,
          sanskrit: found?.sanskrit,
          accentHex: found
            ? LAYER_META.find((l) => l.id === found.layer)?.cssColor || '#E8B04B'
            : '#E8B04B',
          focusTopic,
        });
        return `Playing ${title}`;
      }
      case 'navigate_view': {
        const view = String(args.view || 'observatory') as ActiveView;
        if (['observatory', 'timeline', 'gods', 'canon', 'compare', 'saved'].includes(view)) {
          setActiveView(view);
          if (view !== 'observatory') setSelectedScripture(null);
          if (view === 'gods') setSelectedDeity(null);
        }
        return `Switched to ${view}`;
      }
      case 'compare_scriptures': {
        const left = String(args.left || '').trim();
        if (left) setCompareSeed(left);
        setSelectedScripture(null);
        setActiveView('compare');
        return `Compare ${left}`;
      }
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#050811] text-[#e6ecf5]">
      {/* Clean 3-Zone Top Bar */}
      <header className="fixed top-0 right-0 left-0 z-40 flex h-16 items-center justify-between gap-3 overflow-hidden border-b border-amber-200/12 bg-[#060a16]/96 px-3 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.95)] sm:gap-6 sm:px-6">
        {/* Subtle sweeping holographic beam along bottom border */}
        <span
          aria-hidden="true"
          className="holo-header-beam pointer-events-none absolute right-0 bottom-0 left-0 h-[1px]"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(232,176,75,0.9) 45%, rgba(122,199,232,0.9) 55%, transparent 100%)',
          }}
        />
        {/* Zone 1: Brand mark & wordmark */}
        <button
          type="button"
          onClick={() => {
            setActiveView('observatory');
            setSelectedScripture(null);
          }}
          className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-bold tracking-tight transition-transform duration-200 hover:scale-[1.02] sm:text-lg"
        >
          <svg
            viewBox="0 0 32 32"
            width="24"
            height="24"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-500 group-hover:rotate-30"
          >
            <circle cx="16" cy="16" r="14" fill="none" stroke="#e8b04b" strokeWidth="1.2" strokeOpacity="0.65" />
            <polygon points="16,4.5 26,22 6,22" fill="none" stroke="#f5c96b" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="16,27.5 26,10 6,10" fill="none" stroke="#38bdf8" strokeWidth="1.25" strokeLinejoin="round" strokeOpacity="0.88" />
            <circle cx="16" cy="16" r="2.2" fill="#fde68a" />
          </svg>
          <span className="brand-gold-text">Ved Yantra</span>
        </button>

        {/* Zone 2: Simple single-line navigation links */}
        <nav className="holo-scroll flex min-w-0 items-center gap-3.5 overflow-x-auto text-sm font-medium sm:gap-6">
          {(
            [
              { id: 'observatory', label: 'Explore' },
              { id: 'timeline', label: 'Timeline' },
              { id: 'gods', label: 'Gods' },
              { id: 'canon', label: 'Library' },
              { id: 'compare', label: 'Compare' },
              { id: 'saved', label: 'Saved' },
            ] as Array<{ id: ActiveView; label: string }>
          ).map((nav) => {
            const active = activeView === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  setActiveView(nav.id);
                  if (nav.id !== 'observatory') setSelectedScripture(null);
                  if (nav.id === 'gods') setSelectedDeity(null);
                }}
                className={`shrink-0 whitespace-nowrap border-b-2 py-1 transition-colors ${
                  active
                    ? 'border-amber-400 text-white'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                {nav.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Install App + Primary Action */}
        <div className="flex shrink-0 items-center gap-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => {
              playHoloChime('open', soundEnabled);
              setAskOpen(true);
            }}
            className="holo-cta-sheen holo-cta-primary shrink-0 whitespace-nowrap px-3 py-2 text-xs font-semibold text-[#050811] transition-all duration-200 active:scale-[0.97] sm:px-4"
          >
            Ask Anything
          </button>
        </div>
      </header>

      {/* Main Views */}
      {activeView === 'observatory' && (
        <section className="relative h-screen w-full pt-16">
          <HoloObservatory
            selectedId={selectedScripture?.id ?? null}
            highlightedIds={highlightedIds}
            activeLayer={activeLayer}
            explodeAmount={explodeAmount}
            autoRotate={autoRotate}
            blueprintMode={blueprintMode}
            scanSignal={scanSignal}
            resetSignal={resetSignal}
            chapterOrbit={chapterOrbitConfig}
            orbitHandleRef={orbitHandleRef}
            onSelectScripture={handleSelectScripture}
            onSelectChapter={(chapter, idx) => {
              playHoloChime('select', soundEnabled);
              setActiveChapterIndex(idx);
              setExternalChapterFocus({ text: chapter.focusQuery, seq: Date.now() });
            }}
            onHoverScripture={() => {}}
          />

          <HandGestureController
            active={handCamOn}
            orbitHandleRef={orbitHandleRef}
            onExplodeChange={setExplodeAmount}
            onSetAutoRotate={setAutoRotate}
            onToggleAutoRotate={() => {
              setAutoRotate((prev) => !prev);
            }}
            onCycleLayer={() => {
              const order: Array<ScriptureLayerId | 'all'> = [
                'all',
                ...LAYER_META.map((l) => l.id),
              ];
              const idx = order.indexOf(activeLayer);
              const next = order[(idx + 1) % order.length];
              setActiveLayer(next);
              if (next === 'all') return 'Layer: All Books';
              const meta = LAYER_META.find((l) => l.id === next);
              return `Layer: ${meta?.label || next}`;
            }}
            onSetLayer={(layer) => {
              setActiveLayer(layer);
            }}
            onGoBack={() => {
              if (selectedScripture) {
                setSelectedScripture(null);
                return true;
              }
              return false;
            }}
            onNodeSelected={() => playHoloChime('select', soundEnabled)}
            onTriggerScan={triggerScan}
            onToggleBlueprint={() => {
              playHoloChime('layer', soundEnabled);
              setBlueprintMode((prev) => !prev);
            }}
            onResetView={() => {
              playHoloChime('layer', soundEnabled);
              setExplodeAmount(0.28);
              setActiveLayer('all');
              setHighlightedIds([]);
              setResetSignal((n) => n + 1);
            }}
            onToggleSound={() => {
              const next = !soundEnabled;
              setSoundEnabled(next);
              return next;
            }}
            onToggleAmbient={(force) => {
              const next = typeof force === 'boolean' ? force : !ambientOn;
              setAmbientOn(next);
              return next;
            }}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenDailyShloka={() => setDailyOpen(true)}
            onOpenStoryVideo={() => {
              setStoryTarget({
                subjectKind: 'scripture',
                subjectId: selectedScripture?.id || 'bhagavad-gita',
                title: selectedScripture?.title || 'Bhagavad Gita',
                sanskrit: selectedScripture?.sanskrit || 'भगवद्गीता',
                accentHex: selectedScripture
                  ? LAYER_META.find((l) => l.id === selectedScripture.layer)?.cssColor || '#E8B04B'
                  : '#E8B04B',
              });
            }}
            onNavigateView={(view) => {
              setActiveView(view);
              if (view !== 'observatory') setSelectedScripture(null);
              if (view === 'gods') setSelectedDeity(null);
            }}
            onGestureChime={(kind) => playHoloChime(kind, soundEnabled)}
            onClose={() => setHandCamOn(false)}
            shiftLeft={Boolean(selectedScripture)}
          />

          <StarkHudOverlay
            blueprintMode={blueprintMode}
            scanning={scanning}
            hidden={Boolean(selectedScripture)}
          />

          {/* Compact Chapter Orbit HUD when a book is open */}
          {selectedScripture && (
            <div className="pointer-events-auto fixed top-20 left-3 z-20 flex flex-wrap items-center gap-2 sm:left-5">
              <button
                type="button"
                onClick={() => {
                  playHoloChime('layer', soundEnabled);
                  setSelectedScripture(null);
                }}
                className="inline-flex h-8 items-center gap-1.5 border border-amber-400/60 bg-[#080e1b]/95 px-2.5 text-[11px] font-medium text-amber-200 transition-colors hover:border-amber-300 hover:bg-amber-400/15"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>All Books Orbit</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playHoloChime('open', soundEnabled);
                  setHandCamOn((prev) => !prev);
                }}
                aria-pressed={handCamOn}
                className={`inline-flex h-8 items-center gap-1.5 border px-2.5 text-[11px] font-medium transition-colors ${
                  handCamOn
                    ? 'border-emerald-400/80 bg-emerald-500/20 text-emerald-100'
                    : 'border-slate-700/70 bg-[#080e1b]/95 text-slate-200 hover:border-sky-400/60 hover:text-sky-200'
                }`}
              >
                <Hand className="h-3.5 w-3.5 text-sky-300" />
                <span>Hand Cam</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playHoloChime('layer', soundEnabled);
                  setActiveChapterIndex(null);
                  setExternalChapterFocus(null);
                  setResetSignal((n) => n + 1);
                }}
                title="Re-center chapter orbit"
                className="inline-flex h-8 items-center gap-1.5 border border-slate-700/70 bg-[#080e1b]/95 px-2.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-200"
              >
                <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
                <span>Reset</span>
              </button>
              <div className="hidden border border-slate-700/70 bg-[#080e1b]/95 px-2.5 py-1.5 text-[11px] text-slate-300 sm:block">
                <span className="font-medium text-white">{selectedScripture.title}</span>
                <span className="ml-1.5 text-sky-300">
                  {activeBookChapters.length} Chapters Orbit
                </span>
              </div>
            </div>
          )}

          {/* Responsive top HUD strip: Holo controls (left) + Quick actions (right) */}
          {!selectedScripture && (
            <div className="pointer-events-none fixed inset-x-3 top-20 z-20 flex flex-wrap items-start justify-between gap-2 sm:inset-x-5">
              <div className="pointer-events-auto flex flex-col items-start">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playHoloChime('layer', soundEnabled);
                      setBlueprintMode((prev) => !prev);
                    }}
                    aria-pressed={blueprintMode}
                    title="Toggle wireframe blueprint mode (B)"
                    className={`inline-flex h-8 items-center gap-1.5 border px-2.5 text-[11px] font-medium transition-colors ${
                      blueprintMode
                        ? 'border-sky-400/80 bg-sky-500/20 text-sky-200'
                        : 'border-slate-700/70 bg-[#080e1b]/95 text-slate-200 hover:border-sky-400/60 hover:text-sky-200'
                    }`}
                  >
                    <Grid3X3 className="h-3.5 w-3.5 text-sky-300" />
                    <span>Blueprint</span>
                  </button>
                  <button
                    type="button"
                    onClick={triggerScan}
                    title="Sweep holographic scan pulse (S)"
                    className={`inline-flex h-8 items-center gap-1.5 border px-2.5 text-[11px] font-medium transition-colors ${
                      scanning
                        ? 'border-amber-400/80 bg-amber-400/20 text-amber-100'
                        : 'border-slate-700/70 bg-[#080e1b]/95 text-slate-200 hover:border-amber-400/60 hover:text-amber-200'
                    }`}
                  >
                    <ScanLine className="h-3.5 w-3.5 text-amber-300" />
                    <span>{scanning ? 'Scanning' : 'Scan'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playHoloChime('open', soundEnabled);
                      setHandCamOn((prev) => !prev);
                    }}
                    aria-pressed={handCamOn}
                    title="Control 3D orbit with hand gestures using camera"
                    className={`inline-flex h-8 items-center gap-1.5 border px-2.5 text-[11px] font-medium transition-[color,border-color,background-color,transform] active:scale-[0.96] ${
                      handCamOn
                        ? 'border-emerald-400/80 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-700/70 bg-[#080e1b]/95 text-slate-200 hover:border-sky-400/60 hover:text-sky-200'
                    }`}
                  >
                    <Hand className="h-3.5 w-3.5 text-sky-300" />
                    <span>Hand Cam</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playHoloChime('layer', soundEnabled);
                      setBlueprintMode(false);
                      setActiveLayer('all');
                      setHighlightedIds([]);
                      setExplodeAmount(0.28);
                      setAutoRotate(true);
                      setHandCamOn(false);
                      setResetSignal((n) => n + 1);
                    }}
                    title="Clean & reset orbit view"
                    className="inline-flex h-8 items-center gap-1.5 border border-slate-700/70 bg-[#080e1b]/95 px-2.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-200"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
                    <span>Reset</span>
                  </button>
                </div>
                <div className="pointer-events-none mt-1.5 hidden text-xs text-slate-400 sm:block">
                  Tap any glowing book to open its Chapter Orbit · Say “Hey Yantra” to ask anything
                </div>
                {highlightedIds.length > 0 && (
                  <div className="pointer-events-none mt-1 text-xs text-sky-300">
                    Highlighting {highlightedIds.length} matching scriptures
                  </div>
                )}
              </div>

              <div className="pointer-events-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playHoloChime('open', soundEnabled);
                    setSearchOpen(true);
                  }}
                  title="Instant search (Ctrl+K or /)"
                  className="inline-flex h-8 items-center gap-1.5 border border-slate-700/70 bg-[#080e1b]/95 px-2.5 text-[11px] font-medium text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-200"
                >
                  <Search className="h-3.5 w-3.5 text-amber-300" />
                  <span>Quick Jump</span>
                  <span className="font-mono-tabular hidden text-[10px] text-slate-500 sm:inline">
                    Ctrl+K
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playHoloChime('open', soundEnabled);
                    setStoryTarget({
                      subjectKind: 'scripture',
                      subjectId: 'bhagavad-gita',
                      title: 'Bhagavad Gita',
                      sanskrit: 'भगवद्गीता',
                      accentHex: '#E8B04B',
                    });
                  }}
                  title="Watch animated story video"
                  className="inline-flex h-8 items-center gap-1.5 border border-amber-400/50 bg-[#080e1b]/95 px-2.5 text-[11px] font-medium text-amber-200 transition-colors hover:border-amber-400 hover:bg-amber-400/15"
                >
                  <Film className="h-3.5 w-3.5" />
                  <span>Story Video</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playHoloChime('open', soundEnabled);
                    setDailyOpen(true);
                  }}
                  title="Aaj ka Shloka"
                  className="inline-flex h-8 items-center gap-1.5 border border-slate-700/70 bg-[#080e1b]/95 px-2.5 text-[11px] font-medium text-amber-200 transition-colors hover:border-amber-400/60 hover:text-amber-100"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Aaj ka Shloka</span>
                </button>
              </div>
            </div>
          )}

          {/* Unified Collapsible Bottom Control Dock */}
          <div
            className={`holo-dock-rise pointer-events-none fixed bottom-0 left-0 z-20 flex justify-center px-3 transition-[right] duration-300 ease-out ${
              selectedScripture ? 'right-0 xl:right-[36rem]' : 'right-0'
            }`}
          >
            <div
              className={`pointer-events-auto w-full max-w-[1040px] transition-transform duration-300 ease-out ${
                dockCollapsed ? 'translate-y-[calc(100%-30px)]' : 'translate-y-0'
              }`}
            >
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setDockCollapsed((prev) => !prev)}
                  className="inline-flex h-[30px] items-center gap-1.5 border border-b-0 border-slate-700/70 bg-[#080e1b]/95 px-3.5 text-[11px] font-medium text-slate-300 transition-colors hover:text-amber-200"
                >
                  {dockCollapsed ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" />
                      <span>Show Controls</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" />
                      <span>Hide Controls</span>
                    </>
                  )}
                </button>
              </div>

              <div className="holo-panel-surface border border-b-0 border-amber-200/15 px-3.5 py-2.5 sm:px-4 sm:py-3">
                <div
                  className={`flex flex-col gap-2.5 ${
                    selectedScripture
                      ? '2xl:flex-row 2xl:items-center 2xl:justify-between 2xl:gap-4'
                      : 'lg:flex-row lg:items-center lg:justify-between lg:gap-4'
                  }`}
                >
                  {/* Layer Filter Segmented Control */}
                  <div
                    className={`holo-scroll flex min-w-0 items-center gap-1 overflow-x-auto pb-0.5 ${
                      selectedScripture ? '2xl:pb-0' : 'lg:pb-0'
                    }`}
                  >
                  <button
                    type="button"
                    onClick={() => {
                      playHoloChime('layer', soundEnabled);
                      setActiveLayer('all');
                    }}
                    className={`shrink-0 whitespace-nowrap px-3 py-2 text-xs font-medium transition-[color,background-color,transform] active:scale-[0.96] ${
                      activeLayer === 'all'
                        ? 'bg-slate-800 text-amber-200'
                        : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    All
                  </button>
                  {LAYER_META.map((layer) => {
                    const active = activeLayer === layer.id;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => {
                          playHoloChime('layer', soundEnabled);
                          setActiveLayer(layer.id);
                        }}
                        className={`shrink-0 whitespace-nowrap px-3 py-2 text-xs font-medium transition-[color,background-color,transform] active:scale-[0.96] ${
                          active
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-400 hover:text-slate-100'
                        }`}
                      >
                        <span
                          className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full align-middle"
                          style={{ backgroundColor: layer.cssColor }}
                        />
                        {layer.label}
                      </button>
                    );
                  })}
                </div>

                {/* Language Switch + Expand Slider + Utility Controls */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-800 pt-2.5 sm:gap-3 ${
                    selectedScripture
                      ? '2xl:shrink-0 2xl:flex-nowrap 2xl:border-t-0 2xl:border-l 2xl:pt-0 2xl:pl-4'
                      : 'lg:shrink-0 lg:flex-nowrap lg:border-t-0 lg:border-l lg:pt-0 lg:pl-4'
                  }`}
                >
                  <LanguageToggle value={language} onChange={setLanguage} compact />

                  <label className="flex shrink-0 items-center gap-2 text-xs text-slate-300">
                    <Layers className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span className="shrink-0 whitespace-nowrap">Expand</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={explodeAmount}
                      onChange={(e) => setExplodeAmount(Number(e.target.value))}
                      className="holo-range w-20 sm:w-24"
                      aria-label="Expand layers"
                    />
                  </label>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAutoRotate((prev) => !prev)}
                      title={autoRotate ? 'Pause spin' : 'Resume spin'}
                      aria-label={autoRotate ? 'Pause spin' : 'Resume spin'}
                      className="flex h-9 w-9 items-center justify-center border border-slate-700/70 text-slate-300 transition-[color,border-color,transform] hover:border-amber-400/60 hover:text-amber-200 active:scale-[0.95]"
                    >
                      {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAmbientOn((prev) => !prev)}
                      title={ambientOn ? 'Stop Om drone' : 'Play calm Om drone'}
                      aria-label={ambientOn ? 'Stop Om drone' : 'Play calm Om drone'}
                      aria-pressed={ambientOn}
                      className={`flex h-9 w-9 items-center justify-center border transition-[color,border-color,background-color,transform] active:scale-[0.95] ${
                        ambientOn
                          ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                          : 'border-slate-700/70 text-slate-300 hover:border-amber-400/60 hover:text-amber-200'
                      }`}
                    >
                      <Waves className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSoundEnabled((prev) => !prev)}
                      title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
                      aria-label={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
                      className="flex h-9 w-9 items-center justify-center border border-slate-700/70 text-slate-300 transition-[color,border-color,transform] hover:border-amber-400/60 hover:text-amber-200 active:scale-[0.95]"
                    >
                      {soundEnabled ? (
                        <Volume2 className="h-3.5 w-3.5" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExplodeAmount(0.28);
                        setActiveLayer('all');
                        setHighlightedIds([]);
                        setResetSignal((n) => n + 1);
                      }}
                      title="Reset view"
                      aria-label="Reset view"
                      className="flex h-9 w-9 items-center justify-center border border-slate-700/70 text-slate-300 transition-[color,border-color,transform] hover:border-amber-400/60 hover:text-amber-200 active:scale-[0.95]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
              </div>
            </div>
          </div>

          {/* Slide-over Scripture Guide Drawer */}
          <ScriptureInspector
            scripture={selectedScripture}
            language={language}
            onChangeLanguage={setLanguage}
            onClose={() => setSelectedScripture(null)}
            onJumpToScripture={handleOpenByIdOrTitle}
            onOpenDeity={handleOpenDeityProfile}
            onCompareScripture={handleCompareFromInspector}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            externalFocusSection={externalChapterFocus}
            onDossierChapters={setLiveChapterBreakdown}
          />
        </section>
      )}

      {activeView === 'gods' && (
        <div key="view-gods" className="holo-view-enter">
          <GodsView
            language={language}
            onChangeLanguage={setLanguage}
            selectedDeity={selectedDeity}
            onSelectDeity={(deity) => {
              if (deity) {
                playHoloChime('select', soundEnabled);
                recordDeityVisit(deity);
              }
              setSelectedDeity(deity);
            }}
            onOpenCustomDeity={handleOpenCustomDeity}
            onJumpToScripture={(idOrTitle) => {
              setSelectedDeity(null);
              handleOpenByIdOrTitle(idOrTitle);
            }}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
          />
        </div>
      )}

      {activeView === 'timeline' && (
        <div key="view-timeline" className="holo-view-enter">
          <TimelineView
            onOpenScripture={(idOrTitle) => handleOpenByIdOrTitle(idOrTitle)}
            onOpenDeity={(deity) => handleOpenDeityProfile(deity)}
          />
        </div>
      )}

      {activeView === 'canon' && (
        <div key="view-canon" className="holo-view-enter">
          <CanonView
            language={language}
            onChangeLanguage={setLanguage}
            onOpenScripture={(node) => {
              setActiveView('observatory');
              handleSelectScripture(node);
            }}
            onWatchStory={(node) => {
              playHoloChime('open', soundEnabled);
              setStoryTarget({
                subjectKind: 'scripture',
                subjectId: node.id,
                title: node.title,
                sanskrit: node.sanskrit,
                accentHex: LAYER_META.find((l) => l.id === node.layer)?.cssColor || '#E8B04B',
              });
            }}
            onInspectCustomTitle={(title) => handleOpenByIdOrTitle(title)}
          />
        </div>
      )}

      {activeView === 'compare' && (
        <div key="view-compare" className="holo-view-enter">
          <CompareView
            language={language}
            onChangeLanguage={setLanguage}
            initialLeftTitle={compareSeed}
            onWatchCompareStory={(left, right, theme) => {
              playHoloChime('open', soundEnabled);
              setStoryTarget({
                subjectKind: 'compare',
                subjectId: `${left}-${right}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                title: `${left} & ${right}`,
                accentHex: '#67C7F0',
                focusTopic: theme || `Story connecting ${left} and ${right}`,
              });
            }}
          />
        </div>
      )}

      {activeView === 'saved' && (
        <div key="view-saved" className="holo-view-enter">
          <SavedView
            language={language}
            bookmarks={bookmarks}
            progress={progress}
            onRemoveBookmark={(id) =>
              setBookmarks((prev) => prev.filter((item) => item.id !== id))
            }
            onAddNote={handleAddNote}
            onOpenScripture={(id) => handleOpenByIdOrTitle(id)}
            onOpenDeityById={(id) => {
              const found = DEITY_CATALOG.find((d) => d.id === id);
              if (found) handleOpenDeityProfile(found);
            }}
          />
        </div>
      )}

      {/* Instant Holographic Search Palette (Ctrl+K / /) */}
      <CommandSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectScripture={(node) => {
          setActiveView('observatory');
          handleSelectScripture(node);
        }}
        onSelectDeity={(deity) => handleOpenDeityProfile(deity)}
        onOpenAsk={() => setAskOpen(true)}
      />

      {/* Curated Aaj ka Shloka Modal */}
      <DailyShlokaModal
        open={dailyOpen}
        language={language}
        onChangeLanguage={setLanguage}
        onClose={() => setDailyOpen(false)}
        onOpenScripture={(id) => handleOpenByIdOrTitle(id)}
        bookmarks={bookmarks}
        onToggleBookmark={handleToggleBookmark}
      />

      {/* Full-Screen Animated Story Theatre */}
      <StoryTheaterModal
        target={storyTarget}
        language={language}
        onChangeLanguage={setLanguage}
        onClose={() => setStoryTarget(null)}
      />

      {/* Global Ask Anything Panel */}
      <AskArchiveModal
        open={askOpen}
        language={language}
        onChangeLanguage={setLanguage}
        onClose={() => setAskOpen(false)}
        onSelectScriptureIds={(ids) => {
          setHighlightedIds(ids);
          setActiveView('observatory');
        }}
        onOpenScripture={(id) => handleOpenByIdOrTitle(id)}
      />

      {/* Global JARVIS-style AI Voice & Google-grounded Assistant */}
      <JarvisAssistant
        language={language}
        activeView={activeView}
        selectedTitle={selectedScripture?.title || selectedDeity?.name}
        soundEnabled={soundEnabled}
        onExecuteAction={handleJarvisAction}
      />

      {/* Shown only while offline */}
      <OfflineBanner />
    </div>
  );
}
