import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AudioLines,
  Award,
  Captions,
  Globe,
  Hand,
  Loader2,
  Maximize2,
  Minimize2,
  Music,
  PartyPopper,
  Pause,
  Play,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { buildOfflineCartoonStory } from '../data/offlineStories';
import { useOnlineStatus } from '../hooks/usePWA';
import {
  playHoloChime,
  playStorySfx,
  startStoryMusic,
  stopStoryMusic,
} from '../lib/audio';
import StoryQuizCard from './StoryQuizCard';
import {
  createCartoonParticles,
  getCharacterHitboxes,
  renderCartoonFrame,
  type CartoonBurst,
} from '../lib/cartoonRenderer';
import {
  VIDEO_LANGUAGES,
  type LanguageMode,
  type StoryAction,
  type StoryScene,
  type StoryStoryboard,
  type VideoLanguageCode,
} from '../types/scripture';

interface StoryVideoPlayerProps {
  subjectKind: 'scripture' | 'compare';
  subjectId: string;
  title: string;
  sanskrit?: string;
  accentHex?: string;
  language: LanguageMode;
  compact?: boolean;
  initialFocusTopic?: string;
  autoPlayOnLoad?: boolean;
}

const STORY_CACHE_KEY = 'veda_yantra_cartoon_stories_v2';
const clientTtsAudioCache = new Map<string, string>();

function loadSavedStory(key: string): StoryStoryboard | null {
  try {
    const raw = localStorage.getItem(STORY_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, StoryStoryboard>;
    return map[key] || null;
  } catch {
    return null;
  }
}

function saveStoryOffline(key: string, story: StoryStoryboard): void {
  try {
    const raw = localStorage.getItem(STORY_CACHE_KEY);
    const map: Record<string, StoryStoryboard> = raw ? JSON.parse(raw) : {};
    map[key] = story;
    const keys = Object.keys(map);
    if (keys.length > 180) {
      delete map[keys[0]];
    }
    localStorage.setItem(STORY_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors silently
  }
}

const QUICK_REACTIONS: Record<'en' | 'hi' | 'hl', string[]> = {
  en: ['Namaste! Keep watching!', 'Ask your heart too!', 'Light always wins!', 'Listen closely!'],
  hi: ['नमस्ते! आगे देखिए!', 'मन शांत रखें!', 'सत्य की सदा जीत!', 'ध्यान से सुनिए!'],
  hl: ['Namaste! Aage dekhiye!', 'Dil se samjho!', 'Sacchai hamesha jeet-ti hai!', 'Dhyan se suno!'],
};

export default function StoryVideoPlayer({
  subjectKind,
  subjectId,
  title,
  sanskrit,
  accentHex = '#E8B04B',
  language,
  compact = false,
  initialFocusTopic = '',
  autoPlayOnLoad = true,
}: StoryVideoPlayerProps) {
  const isOnline = useOnlineStatus();
  const [videoLang, setVideoLang] = useState<VideoLanguageCode>(language);
  const [storyboard, setStoryboard] = useState<StoryStoryboard>(() =>
    buildOfflineCartoonStory({
      subjectKind,
      subjectId,
      title,
      sanskrit,
      accentHex,
      focusTopic: initialFocusTopic,
      language,
    })
  );
  const [generatingAI, setGeneratingAI] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [focusInput, setFocusInput] = useState(initialFocusTopic);
  const [activeFocus, setActiveFocus] = useState(initialFocusTopic);
  const [customStoryOpen, setCustomStoryOpen] = useState(Boolean(initialFocusTopic));

  const [sceneIndex, setSceneIndex] = useState(0);
  const [sceneAtStart, setSceneAtStart] = useState(true);
  const [isPlaying, setIsPlaying] = useState(autoPlayOnLoad);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [hdVoiceEnabled, setHdVoiceEnabled] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [speed, setSpeed] = useState<0.8 | 1 | 1.25>(1);
  const [finished, setFinished] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeBarRef = useRef<HTMLSpanElement | null>(null);
  const quizSectionRef = useRef<HTMLDivElement | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const particlesRef = useRef(createCartoonParticles(42));
  const requestIdRef = useRef(0);
  const sceneElapsedRef = useRef(0);
  const hasMovedRef = useRef(false);
  const speechDoneRef = useRef(false);
  const lastSpokenKeyRef = useRef('');
  const transitionRef = useRef(0);
  const tapCountRef = useRef(0);
  const beatFlagsRef = useRef({ scene: -1, beat1: false, beat2: false });
  const pointerActiveRef = useRef(false);
  const musicEnabledRef = useRef(true);
  const swipeStartRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);

  // Interactive animation state ref (read/updated smoothly inside rAF without re-rendering React)
  const interactRef = useRef({
    targetPX: 0,
    targetPY: 0,
    px: 0,
    py: 0,
    hoverSide: null as 'left' | 'right' | null,
    leftJump: 0,
    rightJump: 0,
    overrideSpeech: null as { side: 'left' | 'right'; text: string; ttl: number } | null,
    overrideAction: null as { action: StoryAction; ttl: number } | null,
    bursts: [] as CartoonBurst[],
  });

  const stateRef = useRef({
    sceneIndex: 0,
    isPlaying: false,
    speed: 1,
    voiceEnabled: true,
    scenes: [] as StoryScene[],
    prefersReduced: false,
  });

  useEffect(() => {
    setVideoLang(language);
  }, [language]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
        audioElRef.current.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
      audioElRef.current = null;
    }
  }, []);

  useEffect(() => {
    musicEnabledRef.current = musicEnabled;
  }, [musicEnabled]);

  const currentLangMeta = useMemo(
    () => VIDEO_LANGUAGES.find((l) => l.code === videoLang) || VIDEO_LANGUAGES[0],
    [videoLang]
  );

  const fetchAICartoon = useCallback(
    async (topic: string, targetLang: VideoLanguageCode, autoStart: boolean) => {
      const cleaned = topic.trim();
      const cacheKey = `${subjectKind}::${subjectId}::${targetLang}::${cleaned.toLowerCase()}`;
      const saved = loadSavedStory(cacheKey);
      if (saved) {
        stopSpeech();
        sceneElapsedRef.current = 0;
        hasMovedRef.current = false;
        if (activeBarRef.current) activeBarRef.current.style.transform = 'scaleX(0)';
        speechDoneRef.current = false;
        lastSpokenKeyRef.current = '';
        beatFlagsRef.current.scene = -1;
        transitionRef.current = 0.9;
        setStoryboard(saved);
        setSceneIndex(0);
        setSceneAtStart(true);
        setFinished(false);
        setNotice(`Loaded saved ${VIDEO_LANGUAGES.find((l) => l.code === targetLang)?.nativeLabel || targetLang} story (offline ready).`);
        if (autoStart) setIsPlaying(true);
        return;
      }

      if (!isOnline) {
        setNotice(
          `Offline: built-in story shown in English/Hinglish/Hindi. Connect online once to save ${
            VIDEO_LANGUAGES.find((l) => l.code === targetLang)?.nativeLabel || targetLang
          } offline.`
        );
        return;
      }

      const reqId = ++requestIdRef.current;
      setGeneratingAI(true);
      stopSpeech();
      setIsPlaying(false);

      try {
        const resp = await fetch('/api/story/storyboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subjectKind,
            subjectId,
            title,
            sanskrit,
            accentHex,
            focusTopic: cleaned,
            language: targetLang === 'hinglish' || targetLang === 'hindi' ? targetLang : 'english',
            videoLanguage: targetLang,
          }),
        });
        const data = await resp.json();
        if (!resp.ok) {
          throw new Error(data.error || 'Could not generate custom cartoon.');
        }
        if (reqId !== requestIdRef.current) return;
        const parsed = data as StoryStoryboard;
        if (!Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
          throw new Error('Story returned empty scenes.');
        }
        parsed.isOfflineBuiltIn = false;
        saveStoryOffline(cacheKey, parsed);
        setStoryboard(parsed);
        setSceneIndex(0);
        setSceneAtStart(true);
        setFinished(false);
        sceneElapsedRef.current = 0;
        hasMovedRef.current = false;
        if (activeBarRef.current) activeBarRef.current.style.transform = 'scaleX(0)';
        speechDoneRef.current = false;
        lastSpokenKeyRef.current = '';
        beatFlagsRef.current.scene = -1;
        transitionRef.current = 1;
        setNotice(`Saved offline in ${VIDEO_LANGUAGES.find((l) => l.code === targetLang)?.nativeLabel || targetLang}.`);
        if (autoStart) setIsPlaying(true);
      } catch {
        if (reqId !== requestIdRef.current) return;
        setNotice('Using built-in offline cartoon story right now.');
      } finally {
        if (reqId === requestIdRef.current) {
          setGeneratingAI(false);
        }
      }
    },
    [subjectKind, subjectId, title, sanskrit, accentHex, isOnline, stopSpeech]
  );

  // Instant offline load on subject/focus/language change; auto-translate when choosing a regional language
  useEffect(() => {
    const cacheKey = `${subjectKind}::${subjectId}::${videoLang}::${activeFocus.trim().toLowerCase()}`;
    const saved = loadSavedStory(cacheKey);
    const baseLang: LanguageMode =
      videoLang === 'hindi' ? 'hindi' : videoLang === 'hinglish' ? 'hinglish' : 'english';

    const instant =
      saved ||
      buildOfflineCartoonStory({
        subjectKind,
        subjectId,
        title,
        sanskrit,
        accentHex,
        focusTopic: activeFocus,
        language: baseLang,
      });

    stopSpeech();
    lastSpokenKeyRef.current = '';
    speechDoneRef.current = false;
    sceneElapsedRef.current = 0;
    hasMovedRef.current = false;
    if (activeBarRef.current) activeBarRef.current.style.transform = 'scaleX(0)';
    beatFlagsRef.current.scene = -1;
    transitionRef.current = 0.85;
    interactRef.current.overrideSpeech = null;
    interactRef.current.overrideAction = null;
    setStoryboard(instant);
    setSceneIndex(0);
    setSceneAtStart(true);
    setFinished(false);
    setNotice(null);

    const isBuiltInLang =
      videoLang === 'english' || videoLang === 'hinglish' || videoLang === 'hindi';
    if (!saved && !isBuiltInLang) {
      void fetchAICartoon(activeFocus, videoLang, true);
    } else if (autoPlayOnLoad) {
      setIsPlaying(true);
    }
  }, [subjectKind, subjectId, title, sanskrit, accentHex, videoLang, activeFocus, stopSpeech, autoPlayOnLoad, fetchAICartoon]);

  useEffect(() => {
    return () => {
      stopSpeech();
      stopStoryMusic();
    };
  }, [stopSpeech]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const currentScene: StoryScene | null = useMemo(() => {
    if (!storyboard?.scenes[sceneIndex]) return null;
    return storyboard.scenes[sceneIndex];
  }, [storyboard, sceneIndex]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    stateRef.current = {
      sceneIndex,
      isPlaying,
      speed,
      voiceEnabled,
      scenes: storyboard?.scenes ?? [],
      prefersReduced: Boolean(prefersReduced),
    };
  }, [sceneIndex, isPlaying, speed, voiceEnabled, storyboard]);

  // Mood-synced background flute/tanpura/bell/drum music
  useEffect(() => {
    if (isPlaying && musicEnabled && currentScene && !generatingAI) {
      startStoryMusic(currentScene.mood || 'wisdom', true);
    } else {
      stopStoryMusic();
    }
  }, [isPlaying, musicEnabled, currentScene, generatingAI]);

  // Synchronized multi-language voice-over narration (optional HD natural voice when online, instant offline fallback)
  useEffect(() => {
    if (!isPlaying || !voiceEnabled || !currentScene) {
      if (!isPlaying || !voiceEnabled) stopSpeech();
      return;
    }

    const spokenKey = `${storyboard.subjectId}-${sceneIndex}-${videoLang}-${activeFocus}-${hdVoiceEnabled ? 'hd' : 'std'}`;
    if (lastSpokenKeyRef.current === spokenKey) return;
    lastSpokenKeyRef.current = spokenKey;
    speechDoneRef.current = false;

    const playBrowserSpeech = () => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        speechDoneRef.current = true;
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(currentScene.narration);
      const voices = window.speechSynthesis.getVoices();
      const targetPrefix = currentLangMeta.speechLocale.split('-')[0];
      const matched = voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
      if (matched) utter.voice = matched;
      utter.lang = matched?.lang || currentLangMeta.speechLocale;
      utter.rate = speed * 0.94;
      utter.onend = () => {
        speechDoneRef.current = true;
      };
      utter.onerror = () => {
        speechDoneRef.current = true;
      };
      window.speechSynthesis.speak(utter);
    };

    if (!hdVoiceEnabled || !isOnline) {
      playBrowserSpeech();
      return;
    }

    let cancelled = false;
    const ttsKey = `${currentLangMeta.speechLocale}::${currentScene.narration}`;
    const playWavUrl = (src: string) => {
      if (cancelled) return;
      stopSpeech();
      const el = new Audio(src);
      el.playbackRate = speed;
      el.onended = () => {
        speechDoneRef.current = true;
      };
      el.onerror = () => {
        playBrowserSpeech();
      };
      audioElRef.current = el;
      void el.play().catch(() => playBrowserSpeech());
    };

    const cachedSrc = clientTtsAudioCache.get(ttsKey);
    if (cachedSrc) {
      playWavUrl(cachedSrc);
      return () => {
        cancelled = true;
      };
    }

    void (async () => {
      try {
        const resp = await fetch('/api/story/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: currentScene.narration,
            language: currentLangMeta.speechLocale,
          }),
        });
        if (!resp.ok) throw new Error('TTS unavailable');
        const data = (await resp.json()) as { data?: string; mimeType?: string };
        if (!data.data) throw new Error('Empty audio');
        const dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.data}`;
        if (clientTtsAudioCache.size > 40) {
          const oldest = clientTtsAudioCache.keys().next().value;
          if (oldest) clientTtsAudioCache.delete(oldest);
        }
        clientTtsAudioCache.set(ttsKey, dataUrl);
        playWavUrl(dataUrl);
      } catch {
        if (!cancelled) playBrowserSpeech();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    isPlaying,
    voiceEnabled,
    hdVoiceEnabled,
    isOnline,
    currentScene,
    sceneIndex,
    storyboard.subjectId,
    videoLang,
    currentLangMeta.speechLocale,
    activeFocus,
    speed,
    stopSpeech,
  ]);

  // 60fps interactive cartoon canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let visualTime = 0;
    let width = 640;
    let height = 360;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const particles = particlesRef.current;

    const tick = (ts: number) => {
      rafId = window.requestAnimationFrame(tick);
      const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      const s = stateRef.current;
      const scene = s.scenes[s.sceneIndex];
      const dt = s.prefersReduced ? rawDt * 0.12 : rawDt;
      visualTime += s.isPlaying ? dt * s.speed : dt * 0.48;

      if (transitionRef.current > 0) {
        transitionRef.current = Math.max(0, transitionRef.current - rawDt * 2.1);
      }

      // Smoothly update autonomous or pointer parallax, jumps, speech TTL & bursts
      const ia = interactRef.current;
      if (!pointerActiveRef.current && !s.prefersReduced) {
        ia.targetPX = Math.sin(visualTime * 0.28) * 0.36;
        ia.targetPY = Math.cos(visualTime * 0.22) * 0.2;
      }
      ia.px += (ia.targetPX - ia.px) * Math.min(1, rawDt * 4.5);
      ia.py += (ia.targetPY - ia.py) * Math.min(1, rawDt * 4.5);
      if (ia.leftJump > 0) ia.leftJump = Math.max(0, ia.leftJump - rawDt * 1.85);
      if (ia.rightJump > 0) ia.rightJump = Math.max(0, ia.rightJump - rawDt * 1.85);
      if (ia.overrideSpeech) {
        ia.overrideSpeech.ttl -= rawDt;
        if (ia.overrideSpeech.ttl <= 0) ia.overrideSpeech = null;
      }
      if (ia.overrideAction) {
        ia.overrideAction.ttl -= rawDt;
        if (ia.overrideAction.ttl <= 0) ia.overrideAction = null;
      }
      for (let i = ia.bursts.length - 1; i >= 0; i--) {
        ia.bursts[i].age += rawDt;
        if (ia.bursts[i].age >= 0.85) ia.bursts.splice(i, 1);
      }

      if (s.isPlaying && scene) {
        const dur = Math.max(6, Math.min(16, scene.durationSec || 9)) / s.speed;
        sceneElapsedRef.current += rawDt;
        const progress = Math.min(1, sceneElapsedRef.current / dur);
        // GPU-composited progress update (zero React re-renders per frame)
        if (activeBarRef.current) {
          activeBarRef.current.style.transform = `scaleX(${progress})`;
        }
        if (!hasMovedRef.current && progress > 0.01) {
          hasMovedRef.current = true;
          setSceneAtStart(false);
        }

        // Automated director choreography per scene (no clicking needed!)
        const bf = beatFlagsRef.current;
        if (bf.scene !== s.sceneIndex) {
          bf.scene = s.sceneIndex;
          bf.beat1 = false;
          bf.beat2 = false;
        }
        if (!s.prefersReduced && !bf.beat1 && progress >= 0.24) {
          bf.beat1 = true;
          ia.leftJump = 0.85;
          playStorySfx('hop', musicEnabledRef.current);
          ia.bursts.push({
            x: width * (scene.rightChar && scene.rightChar !== 'none' ? 0.3 : 0.5),
            y: height * 0.56,
            age: 0,
            color: scene.palette?.primary || '#fde047',
          });
        }
        if (!s.prefersReduced && !bf.beat2 && progress >= 0.62) {
          bf.beat2 = true;
          if (scene.rightChar && scene.rightChar !== 'none') {
            ia.rightJump = 0.8;
          }
          playStorySfx('sparkle', musicEnabledRef.current);
          ia.bursts.push({
            x: width * 0.5,
            y: height * 0.44,
            age: 0,
            color: scene.palette?.secondary || '#7dd3fc',
          });
        }

        const canAdvance = s.voiceEnabled
          ? (sceneElapsedRef.current >= dur && speechDoneRef.current) ||
            sceneElapsedRef.current >= dur + 7
          : sceneElapsedRef.current >= dur;

        if (canAdvance) {
          sceneElapsedRef.current = 0;
          hasMovedRef.current = false;
          if (activeBarRef.current) activeBarRef.current.style.transform = 'scaleX(0)';
          speechDoneRef.current = false;
          bf.scene = -1;
          transitionRef.current = 0.9;
          lastSpokenKeyRef.current = '';
          playStorySfx('scene', musicEnabledRef.current);
          if (s.sceneIndex + 1 < s.scenes.length) {
            setSceneIndex(s.sceneIndex + 1);
            setSceneAtStart(true);
          } else {
            // Auto-loop smoothly back to Scene 1
            setSceneIndex(0);
            setSceneAtStart(true);
            setFinished(false);
          }
        }
      }

      renderCartoonFrame(
        ctx,
        width,
        height,
        scene,
        visualTime,
        s.isPlaying,
        particles,
        dt,
        transitionRef.current,
        {
          parallaxX: ia.px,
          parallaxY: ia.py,
          hoverSide: ia.hoverSide,
          leftJump: ia.leftJump,
          rightJump: ia.rightJump,
          overrideSpeech: ia.overrideSpeech
            ? { side: ia.overrideSpeech.side, text: ia.overrideSpeech.text }
            : null,
          overrideAction: ia.overrideAction?.action || null,
          bursts: ia.bursts,
        }
      );
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [stopSpeech]);

  const jumpToScene = useCallback(
    (idx: number, autoplay = true) => {
      const clamped = Math.max(0, Math.min(storyboard.scenes.length - 1, idx));
      stopSpeech();
      lastSpokenKeyRef.current = '';
      speechDoneRef.current = false;
      sceneElapsedRef.current = 0;
      hasMovedRef.current = false;
      if (activeBarRef.current) activeBarRef.current.style.transform = 'scaleX(0)';
      beatFlagsRef.current.scene = -1;
      transitionRef.current = 0.9;
      interactRef.current.overrideSpeech = null;
      interactRef.current.overrideAction = null;
      setSceneIndex(clamped);
      setSceneAtStart(true);
      setFinished(false);
      if (autoplay) setIsPlaying(true);
    },
    [storyboard.scenes.length, stopSpeech]
  );

  const togglePlay = useCallback(() => {
    if (finished) {
      jumpToScene(0, true);
      return;
    }
    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
    } else {
      lastSpokenKeyRef.current = '';
      setIsPlaying(true);
    }
  }, [finished, isPlaying, jumpToScene, stopSpeech]);

  // Keyboard shortcuts while player is mounted & focused on stage
  const handleStageKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === ' ') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      jumpToScene(sceneIndex + 1, isPlaying);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      jumpToScene(sceneIndex - 1, isPlaying);
    }
  };

  // Interactive canvas pointer tracking & character tap reactions
  const handleCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointerActiveRef.current = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ia = interactRef.current;
    ia.targetPX = (x / rect.width) * 2 - 1;
    ia.targetPY = (y / rect.height) * 2 - 1;

    const hasRight = Boolean(currentScene?.rightChar && currentScene.rightChar !== 'none');
    const boxes = getCharacterHitboxes(rect.width, rect.height, hasRight);
    const inBox = (b: { cx: number; topY: number; bottomY: number; halfW: number }) =>
      x >= b.cx - b.halfW && x <= b.cx + b.halfW && y >= b.topY && y <= b.bottomY;

    if (inBox(boxes.left)) {
      ia.hoverSide = 'left';
      e.currentTarget.style.cursor = 'pointer';
    } else if (boxes.right && inBox(boxes.right)) {
      ia.hoverSide = 'right';
      e.currentTarget.style.cursor = 'pointer';
    } else {
      ia.hoverSide = null;
      e.currentTarget.style.cursor = 'crosshair';
    }
  };

  const handleCanvasLeave = () => {
    pointerActiveRef.current = false;
    interactRef.current.targetPX = 0;
    interactRef.current.targetPY = 0;
    interactRef.current.hoverSide = null;
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    swipeStartRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const start = swipeStartRef.current;
    swipeStartRef.current = null;
    if (!start || start.pointerId !== e.pointerId) return;

    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;

    // Horizontal swipe switches scene effortlessly on phones & tablets
    if (Math.abs(dx) >= 56 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0 && sceneIndex + 1 < storyboard.scenes.length) {
        jumpToScene(sceneIndex + 1, isPlaying);
      } else if (dx > 0 && sceneIndex > 0) {
        jumpToScene(sceneIndex - 1, isPlaying);
      }
      return;
    }

    // Ignore accidental drags
    if (Math.hypot(dx, dy) > 16) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ia = interactRef.current;
    const hasRight = Boolean(currentScene?.rightChar && currentScene.rightChar !== 'none');
    const boxes = getCharacterHitboxes(rect.width, rect.height, hasRight);
    const inBox = (b: { cx: number; topY: number; bottomY: number; halfW: number }) =>
      x >= b.cx - b.halfW && x <= b.cx + b.halfW && y >= b.topY && y <= b.bottomY;

    ia.bursts.push({ x, y, age: 0, color: currentScene?.palette?.primary || '#fde047' });
    playHoloChime('select', true);

    const bankKey = videoLang === 'hindi' ? 'hi' : videoLang === 'hinglish' ? 'hl' : 'en';
    const bank = QUICK_REACTIONS[bankKey];
    const line = bank[tapCountRef.current % bank.length];
    tapCountRef.current += 1;

    if (inBox(boxes.left)) {
      ia.leftJump = 1;
      ia.overrideSpeech = {
        side: 'left',
        text: currentScene?.speechLine && tapCountRef.current % 2 === 1 ? currentScene.speechLine : line,
        ttl: 2.8,
      };
    } else if (boxes.right && inBox(boxes.right)) {
      ia.rightJump = 1;
      ia.overrideSpeech = {
        side: 'right',
        text: line,
        ttl: 2.8,
      };
    }
  };

  const triggerStageEffect = (action: StoryAction) => {
    playStorySfx(action === 'celebration' ? 'bell' : 'sparkle', true);
    interactRef.current.overrideAction = { action, ttl: 3.4 };
    interactRef.current.leftJump = 0.85;
    if (currentScene?.rightChar && currentScene.rightChar !== 'none') {
      interactRef.current.rightJump = 0.7;
    }
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      interactRef.current.bursts.push({
        x: rect.width * 0.5,
        y: rect.height * 0.45,
        age: 0,
        color: '#fde047',
      });
    }
  };

  const toggleFullscreen = async () => {
    const el = stageRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      // Ignore fullscreen denial inside restricted iframes
    }
  };

  const totalScenes = storyboard.scenes.length;
  const activePrimary = currentScene?.palette?.primary || accentHex;

  const openQuizAndScroll = () => {
    playHoloChime('open', musicEnabled);
    setShowQuiz((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => {
          quizSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 60);
      }
      return next;
    });
  };

  return (
    <div className="space-y-3.5">
      {/* Clean Top Bar: Language + Collapsible Custom Story Search */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Dedicated 12-Language Selector inside Video Player */}
          <label className="inline-flex h-9 shrink-0 items-center gap-1.5 border border-slate-700/80 bg-[#050a14] px-2.5 text-xs text-slate-200 transition-colors hover:border-slate-500">
            <Globe className="h-3.5 w-3.5 text-sky-300" />
            <select
              value={videoLang}
              onChange={(e) => setVideoLang(e.target.value as VideoLanguageCode)}
              aria-label="Video language"
              className="bg-transparent text-xs font-medium text-amber-100 focus:outline-none"
            >
              {VIDEO_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-[#080e1b] text-slate-100">
                  {lang.nativeLabel}
                </option>
              ))}
            </select>
          </label>

          {activeFocus && (
            <button
              type="button"
              onClick={() => {
                setFocusInput('');
                setActiveFocus('');
                setCustomStoryOpen(false);
              }}
              className="inline-flex h-9 shrink-0 items-center gap-1 border border-slate-700 px-3 text-xs text-slate-300 transition-[color,border-color,transform] hover:border-amber-400/60 hover:text-white active:scale-[0.96]"
            >
              Full Book
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCustomStoryOpen((v) => !v)}
          className={`inline-flex h-9 shrink-0 items-center gap-1.5 border px-3 text-xs font-medium transition-[color,border-color,background-color,transform] active:scale-[0.96] ${
            customStoryOpen
              ? 'border-amber-400/60 bg-amber-400/10 text-amber-200'
              : 'border-slate-700/80 bg-[#050a14] text-slate-200 hover:border-amber-400/60 hover:text-amber-100'
          }`}
        >
          {customStoryOpen ? <X className="h-3.5 w-3.5" /> : <Search className="h-3.5 w-3.5 text-amber-300" />}
          <span>{customStoryOpen ? 'Close' : 'Custom Story'}</span>
        </button>
      </div>

      {customStoryOpen && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setActiveFocus(focusInput.trim());
            void fetchAICartoon(focusInput.trim(), videoLang, true);
          }}
          className="holo-fade-up flex flex-wrap items-center gap-2 sm:flex-nowrap"
        >
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={focusInput}
              onChange={(e) => setFocusInput(e.target.value)}
              placeholder={`Any episode inside ${title} (e.g. chapter or scene)`}
              className="h-9 w-full border border-slate-700/80 bg-[#050a14] pr-3 pl-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/70 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={generatingAI}
            className="holo-cta-sheen h-9 shrink-0 whitespace-nowrap bg-amber-400 px-3.5 text-xs font-semibold text-[#050811] transition-[background-color,transform] hover:bg-amber-300 active:scale-[0.96] disabled:opacity-50"
          >
            {generatingAI ? 'Animating...' : isOnline ? 'Make Story' : 'Play Offline'}
          </button>
        </form>
      )}

      {notice && (
        <div className="flex items-center gap-2 text-[11px] text-sky-300">
          {!isOnline && <WifiOff className="h-3.5 w-3.5 text-amber-300" />}
          <span>{notice}</span>
        </div>
      )}

      {/* Main Interactive Cartoon Stage */}
      <div
        ref={stageRef}
        tabIndex={0}
        onKeyDown={handleStageKeyDown}
        className="relative overflow-hidden border border-slate-700/80 bg-[#040812] shadow-2xl focus:border-amber-400/70 focus:outline-none"
      >
        <div className={`relative w-full ${compact ? 'aspect-[16/10]' : 'aspect-video'}`}>
          <canvas
            ref={canvasRef}
            onPointerMove={handleCanvasMove}
            onPointerLeave={handleCanvasLeave}
            onPointerDown={handleCanvasPointerDown}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={() => {
              swipeStartRef.current = null;
            }}
            className="block h-full w-full touch-none select-none"
          />

          {/* Top Scene Card */}
          {currentScene && !generatingAI && (
            <div className="pointer-events-none absolute top-3 right-3 left-3 flex items-start justify-between gap-3">
              <div
                className="border-l-2 bg-[#050811]/65 px-2.5 py-1"
                style={{ borderColor: activePrimary }}
              >
                <div className="font-mono-tabular text-[10px] tracking-wider uppercase text-amber-200/90">
                  {currentScene.chapterLabel} · {sceneIndex + 1}/{totalScenes}
                </div>
                <div className="text-sm font-semibold text-white drop-shadow sm:text-base">
                  {currentScene.title}
                </div>
              </div>
              {currentScene.shlokaSnippet && (
                <div className="font-sanskrit hidden max-w-[44%] truncate bg-[#050811]/65 px-2.5 py-1 text-right text-xs text-amber-100 sm:block">
                  {currentScene.shlokaSnippet}
                </div>
              )}
            </div>
          )}

          {/* Generating Overlay */}
          {generatingAI && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#040812]/82 px-6 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-amber-300" />
              <p className="mt-3 text-sm font-medium text-white">
                Creating {currentLangMeta.nativeLabel} cartoon for {title}...
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Saving automatically for offline replay anytime.
              </p>
            </div>
          )}

          {/* Subtle center Play button (only when paused and before user starts, keeps canvas tappable!) */}
          {!generatingAI && !isPlaying && sceneAtStart && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label={finished ? 'Replay cartoon story' : 'Play cartoon story'}
              className="group absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            >
              <span
                className="flex h-14 w-14 items-center justify-center border-2 bg-[#050a16]/85 text-white shadow-xl transition-transform duration-200 group-hover:scale-110"
                style={{ borderColor: activePrimary }}
              >
                {finished ? (
                  <RotateCcw className="h-6 w-6 text-amber-200" />
                ) : (
                  <Play className="ml-0.5 h-6 w-6 text-amber-200" />
                )}
              </span>
              <span className="mt-2 bg-[#050811]/80 px-2.5 py-0.5 text-[11px] font-medium text-amber-100">
                {finished ? 'Replay' : 'Play Cartoon'}
              </span>
            </button>
          )}

          {/* Subtitles */}
          {currentScene && showSubtitles && !generatingAI && (
            <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 flex justify-center">
              <p className="max-w-2xl bg-[#040812]/82 px-3.5 py-1.5 text-center text-xs leading-snug font-medium text-amber-50 sm:text-sm">
                {currentScene.subtitle}
              </p>
            </div>
          )}
        </div>

        {/* Timeline Scrubber (GPU transform, zero React re-renders per frame) */}
        <div className="flex items-center gap-1.5 bg-[#060c18] px-3 pt-2.5 pb-1.5">
          {storyboard.scenes.map((sc, idx) => {
            const isPast = idx < sceneIndex;
            const isActive = idx === sceneIndex;
            return (
              <button
                key={sc.sceneNumber}
                type="button"
                onClick={() => jumpToScene(idx, true)}
                title={`Scene ${idx + 1}: ${sc.title}`}
                aria-label={`Jump to Scene ${idx + 1}: ${sc.title}`}
                className="relative h-2.5 flex-1 overflow-hidden bg-slate-800/90 transition-colors hover:bg-slate-700"
              >
                <span
                  ref={isActive ? activeBarRef : null}
                  className="block h-full w-full origin-left"
                  style={{
                    transform: `scaleX(${isPast ? 1 : 0})`,
                    backgroundColor: isActive ? activePrimary : '#94a3b8',
                    willChange: isActive ? 'transform' : undefined,
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Row 1: Calm Main Playback Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-[#060c18] px-3 py-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => jumpToScene(sceneIndex - 1, isPlaying)}
              disabled={sceneIndex === 0}
              aria-label="Previous scene"
              className="flex h-9 w-9 items-center justify-center border border-slate-800 text-slate-300 transition-[color,border-color,transform] hover:border-slate-600 hover:text-amber-200 active:scale-[0.95] disabled:opacity-35"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={togglePlay}
              disabled={generatingAI}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-9 w-10 items-center justify-center border border-amber-400/50 bg-slate-900 text-amber-200 transition-[color,border-color,background-color,transform] hover:border-amber-400 hover:bg-amber-400/10 active:scale-[0.95]"
            >
              {finished ? (
                <RotateCcw className="h-4 w-4" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="ml-0.5 h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => jumpToScene(sceneIndex + 1, isPlaying)}
              disabled={sceneIndex >= totalScenes - 1}
              aria-label="Next scene"
              className="flex h-9 w-9 items-center justify-center border border-slate-800 text-slate-300 transition-[color,border-color,transform] hover:border-slate-600 hover:text-amber-200 active:scale-[0.95] disabled:opacity-35"
            >
              <SkipForward className="h-4 w-4" />
            </button>
            <span className="font-mono-tabular ml-1 text-xs text-slate-300">
              {sceneIndex + 1}/{totalScenes}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMusicEnabled((v) => !v)}
              title={musicEnabled ? 'Mute background music & SFX' : 'Enable background music & SFX'}
              aria-label={musicEnabled ? 'Mute music' : 'Enable music'}
              className={`flex h-9 w-9 items-center justify-center border transition-[color,border-color,transform] active:scale-[0.95] ${
                musicEnabled
                  ? 'border-emerald-400/60 text-emerald-200'
                  : 'border-slate-700/70 text-slate-400 hover:text-slate-100'
              }`}
            >
              <Music className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (voiceEnabled) stopSpeech();
                setVoiceEnabled((v) => !v);
              }}
              title={voiceEnabled ? 'Mute voice-over' : 'Enable voice-over'}
              aria-label={voiceEnabled ? 'Mute voice-over' : 'Enable voice-over'}
              className={`flex h-9 w-9 items-center justify-center border transition-[color,border-color,transform] active:scale-[0.95] ${
                voiceEnabled
                  ? 'border-amber-400/60 text-amber-200'
                  : 'border-slate-700/70 text-slate-400 hover:text-slate-100'
              }`}
            >
              {voiceEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            {isOnline && voiceEnabled && (
              <button
                type="button"
                onClick={() => {
                  stopSpeech();
                  lastSpokenKeyRef.current = '';
                  setHdVoiceEnabled((v) => !v);
                }}
                title="Toggle natural HD storytelling voice"
                className={`inline-flex h-9 items-center gap-1 border px-2.5 text-[11px] font-medium transition-[color,border-color,background-color,transform] active:scale-[0.95] ${
                  hdVoiceEnabled
                    ? 'border-sky-400/70 bg-sky-500/20 text-sky-100'
                    : 'border-slate-700/70 text-slate-400 hover:text-sky-200'
                }`}
              >
                <AudioLines className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">HD</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSubtitles((v) => !v)}
              aria-label={showSubtitles ? 'Hide subtitles' : 'Show subtitles'}
              className={`flex h-9 w-9 items-center justify-center border transition-[color,border-color,transform] active:scale-[0.95] ${
                showSubtitles
                  ? 'border-sky-400/60 text-sky-200'
                  : 'border-slate-700/70 text-slate-400 hover:text-slate-100'
              }`}
            >
              <Captions className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              className="flex h-9 w-9 items-center justify-center border border-slate-700/70 text-slate-300 transition-[color,border-color,transform] hover:border-amber-400/60 hover:text-amber-200 active:scale-[0.95]"
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Row 2: Quick Reactions & Quiz Launcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/60 bg-[#050a14] px-3 py-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
            <Hand className="h-3.5 w-3.5 text-amber-300" />
            <span>Tap characters · Swipe scene</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => triggerStageEffect('blessing')}
              title="Trigger golden blessing beam"
              className="inline-flex h-8 items-center gap-1 border border-slate-700/70 px-2.5 text-[11px] text-amber-200 transition-[color,border-color,transform] hover:border-amber-400/60 active:scale-[0.95]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Bless</span>
            </button>
            <button
              type="button"
              onClick={() => triggerStageEffect('celebration')}
              title="Launch glowing diyas & petals"
              className="inline-flex h-8 items-center gap-1 border border-slate-700/70 px-2.5 text-[11px] text-pink-200 transition-[color,border-color,transform] hover:border-pink-400/60 active:scale-[0.95]"
            >
              <PartyPopper className="h-3.5 w-3.5" />
              <span>Celebrate</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const next: Array<0.8 | 1 | 1.25> = [0.8, 1, 1.25];
                setSpeed(next[(next.indexOf(speed) + 1) % next.length]);
              }}
              className="font-mono-tabular flex h-8 items-center border border-slate-700/70 px-2.5 text-[11px] text-slate-300 transition-[color,border-color,transform] hover:border-amber-400/60 hover:text-amber-200 active:scale-[0.95]"
            >
              {speed}x
            </button>
            <button
              type="button"
              onClick={openQuizAndScroll}
              className={`inline-flex h-8 items-center gap-1 border px-2.5 text-[11px] font-semibold transition-[color,border-color,background-color,transform] active:scale-[0.95] ${
                showQuiz
                  ? 'border-amber-400 bg-amber-400 text-[#050811]'
                  : 'border-amber-400/50 bg-amber-400/10 text-amber-200 hover:bg-amber-400/20'
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              <span>Quiz</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Scene Narration & Interactive Hint */}
      {currentScene && (
        <div className="border border-slate-800 bg-[#080e1b] p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="text-xs font-semibold" style={{ color: activePrimary }}>
              {currentScene.chapterLabel} · {currentScene.title}
            </div>
            <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
              <Hand className="h-3 w-3 text-amber-300" />
              <span>Tap characters or sky to interact</span>
            </div>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-200">{currentScene.narration}</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-2.5 text-xs">
            <span className="text-sky-200/90">
              <strong className="font-semibold text-slate-400">Seekh: </strong>
              {currentScene.keyTakeaway}
            </span>
            <span className="text-[10px] text-slate-500">
              {currentLangMeta.nativeLabel} · {storyboard.isOfflineBuiltIn ? 'Offline ready' : 'Saved offline'}
            </span>
          </div>
        </div>
      )}

      {/* Scene Chapter Strip */}
      <div className={`grid gap-2 ${compact ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'}`}>
        {storyboard.scenes.map((sc, idx) => {
          const active = idx === sceneIndex;
          return (
            <button
              key={sc.sceneNumber}
              type="button"
              onClick={() => jumpToScene(idx, true)}
              className={`border p-3 text-left transition-colors ${
                active
                  ? 'border-amber-400/70 bg-[#0c162b]'
                  : 'border-slate-800 bg-[#080e1b] hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400">
                <span className="font-mono-tabular">Scene {sc.sceneNumber}</span>
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: sc.palette.primary }}
                />
              </div>
              <div className="mt-1 line-clamp-1 text-xs font-semibold text-white">
                {sc.title}
              </div>
              <div className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                {sc.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Closing Moral + Quick Quiz Badge Launcher */}
      <div ref={quizSectionRef} className="scroll-mt-4 space-y-3">
        {storyboard.closingMoral && (
          <div className="flex flex-wrap items-center justify-between gap-3 border border-amber-400/25 bg-amber-950/15 px-4 py-3 text-xs leading-relaxed text-amber-100/90">
            <div className="min-w-0 flex-1">
              <span className="font-semibold text-amber-300">Puri Kahani ka Saar: </span>
              {storyboard.closingMoral}
            </div>
            <button
              type="button"
              onClick={openQuizAndScroll}
              className="inline-flex shrink-0 items-center gap-1.5 border border-amber-400/60 bg-amber-400/15 px-3 py-1.5 text-xs font-semibold text-amber-200 transition-[color,background-color,transform] hover:bg-amber-400 hover:text-[#050811] active:scale-[0.96]"
            >
              <Award className="h-3.5 w-3.5" />
              <span>{showQuiz ? 'Hide Quiz' : 'Quiz & Badge'}</span>
            </button>
          </div>
        )}
        {showQuiz && (
          <div className="holo-fade-up">
            <StoryQuizCard
              subjectId={subjectId}
              title={title}
              accentHex={accentHex}
              language={videoLang === 'hindi' ? 'hindi' : videoLang === 'hinglish' ? 'hinglish' : 'english'}
              soundEnabled={musicEnabled}
            />
          </div>
        )}
      </div>
    </div>
  );
}
