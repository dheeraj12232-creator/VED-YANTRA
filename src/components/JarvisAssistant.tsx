import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AudioLines,
  ExternalLink,
  Globe,
  HelpCircle,
  Loader2,
  Mic,
  MicOff,
  Radio,
  Repeat,
  Send,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWA';
import { playHoloChime } from '../lib/audio';
import type { ActiveView, LanguageMode } from '../types/scripture';

export interface JarvisAction {
  type:
    | 'control_orbit'
    | 'open_scripture'
    | 'open_deity'
    | 'play_story'
    | 'navigate_view'
    | 'compare_scriptures';
  args: Record<string, unknown>;
}

interface SourceLink {
  url: string;
  title?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: JarvisAction[];
  sources?: SourceLink[];
  usedWebSearch?: boolean;
  isError?: boolean;
}

interface JarvisAssistantProps {
  language: LanguageMode;
  activeView: ActiveView;
  selectedTitle?: string;
  soundEnabled: boolean;
  onExecuteAction: (action: JarvisAction) => string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function getDomainLabel(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Source';
  }
}

function isNoiseInput(raw: string): boolean {
  const cleaned = raw.trim();
  if (cleaned.length < 2) return true;
  // Ignore pure punctuation/symbols or single repeated letter like "aaaa" / "...."
  if (!/[\p{L}\p{N}]/u.test(cleaned)) return true;
  if (/^(.)\1{3,}$/i.test(cleaned.replace(/\s+/g, ''))) return true;
  return false;
}

function looksLikeQuestion(raw: string): boolean {
  return /\?|\b(what|why|how|who|when|where|which|explain|tell me|difference|meaning|news|weather|score|price|latest|today|live|google|search|kya|kyu|kyon|kaise|kaun|kab|kahan|batao|samjhao|matlab|farak|story of|kaun sa|mausam|khabar)\b/i.test(
    raw
  );
}

// Instant multi-command local parser (works offline AND makes online pure commands zero-latency)
function parseInstantCommands(raw: string): { reply: string; actions: JarvisAction[] } | null {
  const q = raw.toLowerCase().trim();
  if (!q || looksLikeQuestion(q)) return null;

  // Never intercept explicit story/deity/scripture content searches (let Gemini handle exact title matching)
  if (/\b(story|video|cartoon|kahani|compare|tulna)\b/.test(q) && q.split(/\s+/).length > 2) {
    return null;
  }

  const actions: JarvisAction[] = [];

  // Camera / Orbit movements
  if (/\b(reset|home view|default view)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'reset' } });
  }
  if (/\b(zoom in|paas|pass lao|closer|andar)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'zoom_in' } });
  }
  if (/\b(zoom out|door|far|bahar)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'zoom_out' } });
  }
  if (/\b(rotate left|turn left|left|baaye|baye)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'rotate_left' } });
  }
  if (/\b(rotate right|turn right|right|daaye|daye)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'rotate_right' } });
  }
  if (/\b(tilt up|look up|upar)\b/.test(q) && !/\btop view\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'tilt_up' } });
  }
  if (/\b(tilt down|look down|neeche|niche)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'tilt_down' } });
  }
  if (/\b(top view|upar se|bird view|above)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'top_view' } });
  }

  // Layers & Hologram modes
  if (/\b(expand|spread|layers? open|kholo)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'expand' } });
  }
  if (/\b(collapse|layers? close|jodo|band karo)\b/.test(q) && !/\b(cam|camera|om|sound|modal|panel)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'collapse' } });
  }
  if (/\b(blueprint off|wireframe off|normal mode|blueprint band)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'blueprint_off' } });
  } else if (/\b(blueprint|wireframe|stark mode)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'blueprint_on' } });
  }
  if (/\b(scan|pulse|sweep)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'scan' } });
  }
  if (/\b(pause|stop orbit|freeze|ruko)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'pause' } });
  } else if (/\b(resume|start orbit|ghumo|keep spinning)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'resume' } });
  }

  // Hand Cam, Sound, Ambient Om, Shloka, Search, Close
  if (/\b(hand cam off|camera off|cam off|hand control off|camera band)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'hand_cam_off' } });
  } else if (/\b(hand cam|camera control|hand control|gesture mode)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'hand_cam_on' } });
  }
  if (/\b(om off|om band|drone off|ambient off)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'ambient_off' } });
  } else if (/\b(om on|om sound|om drone|ambient on|om chalo)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'ambient_on' } });
  }
  if (/\b(unmute|sound on|awaz on|awaaz on)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'unmute' } });
  } else if (/\b(mute|sound off|awaz band|awaaz band|silent)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'mute' } });
  }
  if (/\b(daily shloka|aaj ka shloka|shloka of the day)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'daily_shloka' } });
  }
  if (/\b(quick jump|open search|search kholo)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'open_search' } });
  }
  if (/\b(close all|close modal|sab band|clear screen|clean|recycle|safai|sab saaf|saaf karo)\b/.test(q)) {
    actions.push({ type: 'control_orbit', args: { action: 'close_overlays' } });
    actions.push({ type: 'control_orbit', args: { action: 'reset' } });
  }

  // Layer filters
  const layerMatch = q.match(/\b(vedas?|upanishads?|itihasas?|puranas?|granthas?|all layers)\b/);
  if (layerMatch) {
    const rawL = layerMatch[1];
    const layer = rawL.startsWith('veda')
      ? 'vedas'
      : rawL.startsWith('upanishad')
        ? 'upanishads'
        : rawL.startsWith('itihas')
          ? 'itihasas'
          : rawL.startsWith('puran')
            ? 'puranas'
            : rawL.startsWith('granth')
              ? 'granthas'
              : 'all';
    actions.push({ type: 'control_orbit', args: { action: 'resume', layer } });
  }

  // View navigation
  if (/\b(go to gods|open gods|gods section|devta)\b/.test(q)) {
    actions.push({ type: 'navigate_view', args: { view: 'gods' } });
  } else if (/\b(go to library|open library|canon|books section)\b/.test(q)) {
    actions.push({ type: 'navigate_view', args: { view: 'canon' } });
  } else if (/\b(open compare|compare section|tulna)\b/.test(q)) {
    actions.push({ type: 'navigate_view', args: { view: 'compare' } });
  } else if (/\b(open saved|my badges|bookmarks|saved section)\b/.test(q)) {
    actions.push({ type: 'navigate_view', args: { view: 'saved' } });
  } else if (/\b(open timeline|timeline|yuga|chronology|history of hindu|itihas timeline)\b/.test(q)) {
    actions.push({ type: 'navigate_view', args: { view: 'timeline' } });
  } else if (/\b(go to explore|open explore|home|observatory)\b/.test(q)) {
    actions.push({ type: 'navigate_view', args: { view: 'observatory' } });
  }

  if (actions.length === 0) return null;

  const summary = actions
    .map((a) => formatActionChip(a))
    .slice(0, 3)
    .join(', ');
  return {
    reply: `Right away. ${summary}.`,
    actions,
  };
}

const STARTERS: Record<LanguageMode, string[]> = {
  english: [
    'Zoom in, turn on Blueprint, and Scan',
    'Play Bhagavad Gita story video',
    'Hand cam on',
    'What is the latest ISRO space mission?',
  ],
  hinglish: [
    'Zoom in, Blueprint on aur Scan karo',
    'Bhagavad Gita story video chalao',
    'Hand cam on karo',
    'ISRO ka latest mission kya hai?',
  ],
  hindi: [
    'ज़ूम इन, ब्लूप्रिंट और स्कैन करो',
    'भगवद्गीता कहानी वीडियो चलाओ',
    'हैंड कैम चालू करो',
    'इसरो का ताज़ा मिशन क्या है?',
  ],
};

const COMMAND_GUIDE = [
  '“Hey Yantra, Zoom in / out / Reset”',
  '“Rotate left / right / Pause / Resume”',
  '“Blueprint on / off / Scan / Expand”',
  '“Hand cam on / off”',
  '“Show Vedas / Upanishads / Puranas”',
  '“Clean / Recycle / Clear screen”',
  '“Play Ramayana / Gita story video”',
  '“Aaj ki news / weather / live search”',
];

function formatActionChip(action: JarvisAction): string {
  switch (action.type) {
    case 'control_orbit': {
      const act = String(action.args.action || '').replace(/_/g, ' ');
      const layer = action.args.layer ? ` · ${String(action.args.layer)}` : '';
      return `Orbit: ${act}${layer}`;
    }
    case 'open_scripture':
      return `Open: ${String(action.args.query || '')}`;
    case 'open_deity':
      return `Deity: ${String(action.args.name || '')}`;
    case 'play_story':
      return `Story: ${String(action.args.title || '')}`;
    case 'navigate_view':
      return `View: ${String(action.args.view || '')}`;
    case 'compare_scriptures':
      return `Compare: ${String(action.args.left || '')} vs ${String(action.args.right || '')}`;
  }
}

export default function JarvisAssistant({
  language,
  activeView,
  selectedTitle,
  soundEnabled,
  onExecuteAction,
}: JarvisAssistantProps) {
  const isOnline = useOnlineStatus();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [interim, setInterim] = useState('');
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceReplyOn, setVoiceReplyOn] = useState(true);
  const [hdVoice, setHdVoice] = useState(false);
  const [handsFree, setHandsFree] = useState(false);
  const [wakeWordOn, setWakeWordOn] = useState(false);
  const [showCommands, setShowCommands] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [micNote, setMicNote] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const wakeRecRef = useRef<SpeechRecognitionLike | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const handsFreeRef = useRef(false);
  const wakeWordRef = useRef(false);
  const openRef = useRef(false);
  const listeningRef = useRef(false);
  const speakingRef = useRef(false);
  const thinkingRef = useRef(false);
  const sendQueryRef = useRef<(text: string) => void>(() => {});
  const startListeningRef = useRef<() => void>(() => {});
  const stopWakeRef = useRef<() => void>(() => {});
  const startWakeRef = useRef<() => void>(() => {});

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);
  useEffect(() => {
    wakeWordRef.current = wakeWordOn;
  }, [wakeWordOn]);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  useEffect(() => {
    listeningRef.current = listening;
  }, [listening]);
  useEffect(() => {
    speakingRef.current = speaking;
  }, [speaking]);
  useEffect(() => {
    thinkingRef.current = thinking;
  }, [thinking]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, thinking, interim]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
      audioRef.current = null;
    }
    setSpeaking(false);
    speakingRef.current = false;
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore already-stopped errors
      }
      recognitionRef.current = null;
    }
    setListening(false);
    listeningRef.current = false;
    setInterim('');
  }, []);

  const stopWakeListener = useCallback(() => {
    if (wakeRecRef.current) {
      try {
        wakeRecRef.current.abort();
      } catch {
        // Ignore cleanup errors
      }
      wakeRecRef.current = null;
    }
  }, []);

  useEffect(() => {
    stopWakeRef.current = stopWakeListener;
  }, [stopWakeListener]);

  useEffect(() => {
    return () => {
      stopWakeListener();
      stopListening();
      stopSpeaking();
    };
  }, [stopWakeListener, stopListening, stopSpeaking]);

  const speakText = useCallback(
    async (text: string) => {
      if (!voiceReplyOn || !text.trim()) {
        if (wakeWordRef.current) {
          window.setTimeout(() => startWakeRef.current(), 350);
        }
        return;
      }
      stopSpeaking();
      stopWakeRef.current();
      const speechLocale = language === 'hindi' ? 'hi-IN' : 'en-IN';

      const afterSpeech = () => {
        setSpeaking(false);
        speakingRef.current = false;
        if (handsFreeRef.current && openRef.current) {
          window.setTimeout(() => {
            if (handsFreeRef.current && openRef.current) {
              startListeningRef.current();
            }
          }, 260);
        } else if (wakeWordRef.current) {
          window.setTimeout(() => {
            if (wakeWordRef.current && !listeningRef.current && !speakingRef.current) {
              startWakeRef.current();
            }
          }, 380);
        }
      };

      const speakBrowser = () => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
          afterSpeech();
          return;
        }
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        const prefix = speechLocale.split('-')[0];
        const match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
        if (match) utter.voice = match;
        utter.lang = match?.lang || speechLocale;
        utter.rate = 1.03;
        utter.onstart = () => {
          setSpeaking(true);
          speakingRef.current = true;
        };
        utter.onend = afterSpeech;
        utter.onerror = afterSpeech;
        setSpeaking(true);
        speakingRef.current = true;
        window.speechSynthesis.speak(utter);
      };

      if (!hdVoice || !isOnline) {
        speakBrowser();
        return;
      }

      try {
        setSpeaking(true);
        speakingRef.current = true;
        const resp = await fetch('/api/story/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: text.slice(0, 580), language: speechLocale }),
        });
        if (!resp.ok) throw new Error('TTS unavailable');
        const data = (await resp.json()) as { data?: string; mimeType?: string };
        if (!data.data) throw new Error('Empty audio');
        const el = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.data}`);
        audioRef.current = el;
        el.onended = afterSpeech;
        el.onerror = speakBrowser;
        await el.play();
      } catch {
        speakBrowser();
      }
    },
    [voiceReplyOn, language, hdVoice, isOnline, stopSpeaking]
  );

  const sendQuery = useCallback(
    async (raw: string) => {
      const cleaned = raw.trim();
      if (!cleaned || thinkingRef.current) return;

      stopWakeRef.current();
      stopListening();
      stopSpeaking();
      setInput('');
      setMicNote(null);

      // Recycle/clean junk or garbled accidental voice noise without failing
      if (isNoiseInput(cleaned)) {
        setMicNote('Could not hear clearly — please say that again or type your question.');
        if (wakeWordRef.current) {
          window.setTimeout(() => startWakeRef.current(), 500);
        }
        return;
      }

      // Direct clear chat / recycle voice command
      if (/^(clear chat|clean chat|recycle chat|delete chat|chat saaf|chat clear)$/i.test(cleaned)) {
        setMessages([]);
        playHoloChime('layer', soundEnabled);
        return;
      }

      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, role: 'user', text: cleaned },
      ]);

      // Zero-latency instant local execution for pure orbit/app commands (online OR offline!)
      const instant = parseInstantCommands(cleaned);
      if (instant) {
        instant.actions.forEach((a) => onExecuteAction(a));
        playHoloChime('select', soundEnabled);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: instant.reply,
            actions: instant.actions,
          },
        ]);
        void speakText(instant.reply);
        return;
      }

      if (!isOnline) {
        const msg =
          'Offline mode: try orbit voice commands like zoom in, rotate left, blueprint on, scan, hand cam on, or reset. Connect online for live Google-grounded answers.';
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', text: msg, isError: true },
        ]);
        if (wakeWordRef.current) {
          window.setTimeout(() => startWakeRef.current(), 500);
        }
        return;
      }

      setThinking(true);
      thinkingRef.current = true;
      try {
        const historyPayload = messagesRef.current.slice(-6).map((m) => ({
          role: m.role,
          text: m.text.slice(0, 260),
        }));

        const resp = await fetch('/api/assistant/jarvis', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: cleaned,
            language,
            activeView,
            selectedTitle,
            history: historyPayload,
          }),
        });
        const data = (await resp.json()) as {
          reply?: string;
          spokenText?: string;
          actions?: JarvisAction[];
          sources?: SourceLink[];
          usedWebSearch?: boolean;
          error?: string;
        };

        if (!resp.ok) {
          throw new Error(data.error || 'Assistant could not reply right now.');
        }

        const actions = Array.isArray(data.actions) ? data.actions : [];
        if (actions.length > 0) {
          actions.forEach((act) => onExecuteAction(act));
          playHoloChime('select', soundEnabled);
        } else {
          playHoloChime('open', soundEnabled);
        }

        const reply = data.reply || 'Done.';
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: reply,
            actions,
            sources: Array.isArray(data.sources) ? data.sources : [],
            usedWebSearch: Boolean(data.usedWebSearch),
          },
        ]);

        void speakText(data.spokenText || reply);
      } catch (err) {
        const errText =
          err instanceof Error ? err.message : 'Could not reach Yantra AI right now.';
        setMessages((prev) => [
          ...prev,
          { id: `e-${Date.now()}`, role: 'assistant', text: errText, isError: true },
        ]);
        if (wakeWordRef.current) {
          window.setTimeout(() => startWakeRef.current(), 600);
        }
      } finally {
        setThinking(false);
        thinkingRef.current = false;
      }
    },
    [
      stopListening,
      stopSpeaking,
      isOnline,
      language,
      activeView,
      selectedTitle,
      soundEnabled,
      onExecuteAction,
      speakText,
    ]
  );

  useEffect(() => {
    sendQueryRef.current = (t: string) => {
      void sendQuery(t);
    };
  }, [sendQuery]);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setMicNote('Voice input is not supported in this browser. Type your command below.');
      return;
    }

    stopWakeRef.current();
    stopSpeaking();
    stopListening();
    setMicNote(null);

    try {
      const rec = new Ctor();
      rec.lang = language === 'hindi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      let finalText = '';
      let latestText = '';
      rec.onresult = (ev) => {
        let fBuf = '';
        let iBuf = '';
        for (let i = 0; i < ev.results.length; i++) {
          const item = ev.results[i];
          const t = item[0]?.transcript || '';
          if (item.isFinal) fBuf += `${t} `;
          else iBuf += `${t} `;
        }
        finalText = fBuf.trim();
        latestText = (fBuf + iBuf).trim();
        setInterim(latestText);
      };

      rec.onerror = (ev) => {
        setListening(false);
        listeningRef.current = false;
        setInterim('');
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setMicNote('Microphone access denied. Allow mic permission in browser settings.');
          setHandsFree(false);
          setWakeWordOn(false);
        }
      };

      rec.onend = () => {
        setListening(false);
        listeningRef.current = false;
        const committed = (finalText || latestText).trim();
        setInterim('');
        recognitionRef.current = null;
        if (committed) {
          sendQueryRef.current(committed);
        } else if (wakeWordRef.current) {
          window.setTimeout(() => startWakeRef.current(), 350);
        }
      };

      recognitionRef.current = rec;
      setListening(true);
      listeningRef.current = true;
      playHoloChime('open', soundEnabled);
      rec.start();
    } catch {
      setListening(false);
      listeningRef.current = false;
      setMicNote('Could not start microphone right now.');
    }
  }, [language, stopSpeaking, stopListening, soundEnabled]);

  useEffect(() => {
    startListeningRef.current = startListening;
  }, [startListening]);

  // Continuous background "Hey Yantra" / "Yantra" / "हे यंत्र" wake-word listener
  const startWakeListener = useCallback(() => {
    if (
      !wakeWordRef.current ||
      listeningRef.current ||
      speakingRef.current ||
      thinkingRef.current ||
      wakeRecRef.current
    ) {
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    try {
      const rec = new Ctor();
      rec.lang = language === 'hindi' ? 'hi-IN' : 'en-IN';
      rec.interimResults = true;
      rec.continuous = true;
      rec.maxAlternatives = 1;

      rec.onresult = (ev) => {
        const lastIdx = ev.results.length - 1;
        const latest = ev.results[lastIdx];
        if (!latest || !latest.isFinal) return;
        const transcript = (latest[0]?.transcript || '').trim();
        const wakeMatch = transcript.match(
          /(?:hey\s+|hi\s+|hello\s+|ok\s+|हे\s+|हाय\s+)?(?:yantra|यंत्र|यन्त्र)(?:[\s,:.!?-]+(.*))?$/iu
        );
        if (!wakeMatch) return;

        const commandAfterWake = (wakeMatch[1] || '').trim();
        stopWakeRef.current();
        setOpen(true);
        openRef.current = true;
        playHoloChime('open', soundEnabled);

        if (commandAfterWake.length >= 2) {
          sendQueryRef.current(commandAfterWake);
        } else {
          void speakText(
            language === 'hindi'
              ? 'जी, मैं सुन रहा हूँ।'
              : language === 'hinglish'
                ? 'Haan, bolo, Yantra sun raha hai.'
                : 'Yes, Yantra is listening.'
          );
          window.setTimeout(() => {
            if (!listeningRef.current) startListeningRef.current();
          }, 950);
        }
      };

      rec.onerror = (ev) => {
        wakeRecRef.current = null;
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setWakeWordOn(false);
          wakeWordRef.current = false;
          setMicNote('Allow microphone permission to enable Hey Yantra wake word.');
        }
      };

      rec.onend = () => {
        wakeRecRef.current = null;
        if (
          wakeWordRef.current &&
          !listeningRef.current &&
          !speakingRef.current &&
          !thinkingRef.current
        ) {
          window.setTimeout(() => startWakeRef.current(), 450);
        }
      };

      wakeRecRef.current = rec;
      rec.start();
    } catch {
      wakeRecRef.current = null;
    }
  }, [language, soundEnabled, speakText]);

  useEffect(() => {
    startWakeRef.current = startWakeListener;
  }, [startWakeListener]);

  useEffect(() => {
    if (wakeWordOn) {
      startWakeListener();
    } else {
      stopWakeListener();
    }
  }, [wakeWordOn, startWakeListener, stopWakeListener]);

  const reactorState = listening
    ? 'listening'
    : thinking
      ? 'thinking'
      : speaking
        ? 'speaking'
        : wakeWordOn
          ? 'wake'
          : 'idle';

  const statusLabel =
    reactorState === 'listening'
      ? 'Listening...'
      : reactorState === 'thinking'
        ? 'Searching live web...'
        : reactorState === 'speaking'
          ? 'Speaking...'
          : wakeWordOn
            ? 'Ready · Say “Hey Yantra”'
            : isOnline
              ? 'Live Internet · Voice Ready'
              : 'Offline · Orbit Voice Ready';

  return (
    <>
      {/* Floating Arc-Reactor Launcher */}
      {!open && (
        <button
          type="button"
          onClick={() => {
            playHoloChime('open', soundEnabled);
            setOpen(true);
          }}
          aria-label="Open Yantra AI Voice Assistant"
          title="Yantra AI — Live Web Voice Assistant"
          className="holo-panel-surface group fixed bottom-28 left-3 z-30 flex items-center gap-2.5 border border-sky-400/45 py-1.5 pr-4 pl-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/75 hover:shadow-[0_0_24px_-6px_rgba(232,176,75,0.45)] active:scale-[0.96] sm:bottom-6 sm:left-5"
        >
          <span className="relative flex h-9 w-9 items-center justify-center">
            <span className="holo-orbit-cw absolute inset-0 rounded-full border border-dashed border-sky-400/75" />
            <span className="holo-orbit-ccw absolute inset-1 rounded-full border border-amber-300/70" />
            <span
              className={`h-3 w-3 rounded-full transition-colors ${
                wakeWordOn
                  ? 'animate-pulse bg-emerald-300 shadow-[0_0_14px_rgba(110,231,183,0.95)]'
                  : 'bg-sky-300 shadow-[0_0_14px_rgba(56,189,248,0.9)] group-hover:bg-amber-300 group-hover:shadow-[0_0_14px_rgba(251,191,36,0.95)]'
              }`}
            />
          </span>
          <span className="text-left leading-tight">
            <span className="brand-gold-text block text-xs font-bold">Yantra AI</span>
            <span className={`block text-[10px] ${wakeWordOn ? 'text-emerald-300' : 'text-sky-300'}`}>
              {wakeWordOn ? 'Say “Hey Yantra”' : isOnline ? 'Live Web · Speak' : 'Voice Ready'}
            </span>
          </span>
        </button>
      )}

      {/* Holographic Yantra AI Assistant Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Yantra AI Voice Assistant"
          className="holo-fade-up holo-panel-surface fixed right-3 bottom-3 left-3 z-40 flex max-h-[78vh] flex-col border border-sky-400/45 sm:right-auto sm:bottom-5 sm:left-5 sm:w-[400px]"
        >
          {/* Stark corner brackets */}
          <span className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-sky-300" />
          <span className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-sky-300" />
          <span className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-amber-300" />
          <span className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-amber-300" />

          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
                <span
                  className={`holo-orbit-cw absolute inset-0 rounded-full border border-dashed ${
                    reactorState === 'listening'
                      ? 'border-amber-300'
                      : reactorState === 'speaking' || reactorState === 'wake'
                        ? 'border-emerald-300'
                        : 'border-sky-400/80'
                  }`}
                />
                <span className="holo-orbit-ccw absolute inset-1.5 rounded-full border border-amber-300/60" />
                {reactorState === 'listening' || reactorState === 'speaking' ? (
                  <span className="flex items-end gap-[2px]">
                    <span className={`h-2.5 w-[2px] animate-pulse ${reactorState === 'listening' ? 'bg-amber-300' : 'bg-emerald-300'}`} />
                    <span className={`h-4 w-[2px] animate-bounce ${reactorState === 'listening' ? 'bg-amber-200' : 'bg-emerald-200'}`} />
                    <span className={`h-2 w-[2px] animate-pulse ${reactorState === 'listening' ? 'bg-amber-300' : 'bg-emerald-300'}`} />
                  </span>
                ) : (
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      reactorState === 'thinking'
                        ? 'animate-pulse bg-sky-200'
                        : reactorState === 'wake'
                          ? 'animate-pulse bg-emerald-300'
                          : 'bg-sky-300'
                    }`}
                  />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white">Yantra AI</div>
                <div className="truncate text-[10px] text-sky-300">{statusLabel}</div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setWakeWordOn((v) => !v)}
                title="Wake word: say Hey Yantra hands-free"
                aria-label="Toggle Hey Yantra wake word"
                className={`flex h-8 w-8 items-center justify-center border transition-colors ${
                  wakeWordOn
                    ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200'
                    : 'border-slate-700 text-slate-400 hover:text-emerald-200'
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (voiceReplyOn) stopSpeaking();
                  setVoiceReplyOn((v) => !v);
                }}
                title={voiceReplyOn ? 'Mute spoken replies' : 'Speak replies aloud'}
                aria-label={voiceReplyOn ? 'Mute spoken replies' : 'Speak replies aloud'}
                className={`flex h-8 w-8 items-center justify-center border transition-colors ${
                  voiceReplyOn
                    ? 'border-amber-400/60 text-amber-200'
                    : 'border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                {voiceReplyOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>
              {isOnline && voiceReplyOn && (
                <button
                  type="button"
                  onClick={() => setHdVoice((v) => !v)}
                  title="Natural HD voice reply"
                  aria-label="Toggle HD voice reply"
                  className={`flex h-8 items-center gap-1 border px-1.5 text-[10px] font-medium transition-colors ${
                    hdVoice
                      ? 'border-sky-400/70 bg-sky-500/20 text-sky-100'
                      : 'border-slate-700 text-slate-400 hover:text-sky-200'
                  }`}
                >
                  <AudioLines className="h-3 w-3" />
                  <span className="hidden sm:inline">HD</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setHandsFree((v) => !v)}
                title="Continuous conversation loop"
                aria-label="Toggle hands-free voice loop"
                className={`flex h-8 w-8 items-center justify-center border transition-colors ${
                  handsFree
                    ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                    : 'border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  stopSpeaking();
                  setMessages([]);
                  setMicNote(null);
                  setInput('');
                  playHoloChime('layer', soundEnabled);
                }}
                title="Clean & recycle chat"
                aria-label="Clean chat"
                className="flex h-8 w-8 items-center justify-center border border-slate-700 text-slate-400 transition-colors hover:border-amber-400/60 hover:text-amber-200"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowCommands((v) => !v)}
                title="Show voice commands"
                aria-label="Show voice commands"
                className={`flex h-8 w-8 items-center justify-center border transition-colors ${
                  showCommands
                    ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                    : 'border-slate-700 text-slate-400 hover:text-amber-200'
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  stopSpeaking();
                  setOpen(false);
                }}
                aria-label="Close Yantra AI"
                className="flex h-8 w-8 items-center justify-center border border-slate-700 text-slate-300 hover:border-slate-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Voice Command Cheat-Sheet */}
          {showCommands && (
            <div className="holo-fade-up border-b border-slate-800 bg-[#071022] px-3.5 py-2.5 text-[11px] text-slate-300">
              <div className="mb-1.5 font-semibold text-amber-200">
                Voice Commands (English, Hinglish &amp; Hindi)
              </div>
              <div className="grid grid-cols-1 gap-1 text-[10px] text-slate-300 sm:grid-cols-2">
                {COMMAND_GUIDE.map((line) => (
                  <div key={line}>{line}</div>
                ))}
              </div>
            </div>
          )}

          {/* Messages Feed */}
          <div className="holo-scroll min-h-[190px] flex-1 space-y-3 overflow-y-auto overscroll-contain p-3.5">
            {messages.length === 0 && !thinking && (
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                  <Globe className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {isOnline
                      ? 'Connected live to the internet (Google Search enabled)'
                      : 'Offline mode · Orbit commands still work'}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  Tap the mic or say <span className="font-semibold text-emerald-300">“Hey Yantra”</span> (radio icon above). Ask any live question or control the 3D orbit by voice.
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {STARTERS[language].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendQuery(prompt)}
                      className="border border-slate-800 bg-[#081122] px-3 py-2 text-left text-xs text-amber-100/90 transition-[border-color,color,transform] hover:border-sky-400/60 hover:text-white active:scale-[0.98]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] px-3 py-2 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'border border-amber-400/40 bg-amber-400/12 text-amber-50'
                      : m.isError
                        ? 'border border-rose-500/40 bg-rose-950/30 text-rose-200'
                        : 'border border-slate-700/80 bg-[#091224] text-slate-100'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>

                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-800 pt-1.5">
                      {m.actions.map((act, i) => (
                        <span
                          key={`${m.id}-a-${i}`}
                          className="border border-sky-400/40 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-medium text-sky-200"
                        >
                          {formatActionChip(act)}
                        </span>
                      ))}
                    </div>
                  )}

                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-2 space-y-1 border-t border-slate-800 pt-1.5">
                      <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-300">
                        <Globe className="h-3 w-3" />
                        <span>Live Web Sources</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {m.sources.map((src) => (
                          <a
                            key={src.url}
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex max-w-full items-center gap-1 border border-slate-700 bg-[#050b16] px-2 py-0.5 text-[10px] text-sky-300 hover:border-sky-400 hover:text-sky-200"
                          >
                            <span className="truncate">{src.title || getDomainLabel(src.url)}</span>
                            <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                  {m.usedWebSearch && (!m.sources || m.sources.length === 0) && (
                    <div className="mt-1.5 flex items-center gap-1 border-t border-slate-800 pt-1 text-[10px] text-emerald-300/90">
                      <Globe className="h-2.5 w-2.5" />
                      <span>Verified with live web</span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {thinking && (
              <div className="flex items-center gap-2 text-xs text-sky-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Searching &amp; preparing answer...</span>
              </div>
            )}

            {listening && (
              <div className="border border-amber-400/40 bg-amber-950/20 px-3 py-2 text-xs text-amber-100">
                {interim || 'Listening... speak your command or question'}
              </div>
            )}

            <div ref={feedEndRef} />
          </div>

          {micNote && (
            <div className="border-t border-slate-800 bg-rose-950/20 px-3.5 py-1.5 text-[11px] text-rose-200">
              {micNote}
            </div>
          )}

          {/* Voice + Text Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuery(input);
            }}
            className="flex items-center gap-2 border-t border-slate-800 bg-[#040812] p-2.5"
          >
            <button
              type="button"
              onClick={() => (listening ? stopListening() : startListening())}
              aria-label={listening ? 'Stop listening' : 'Speak command'}
              className={`flex h-10 w-10 shrink-0 items-center justify-center border transition-[color,border-color,background-color,transform] active:scale-[0.94] ${
                listening
                  ? 'border-amber-300 bg-amber-400 text-[#050811]'
                  : 'border-sky-400/60 bg-sky-500/15 text-sky-200 hover:border-amber-300 hover:text-amber-200'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything or give a command..."
              className="h-10 min-w-0 flex-1 border border-slate-700/80 bg-[#070f20] px-3 text-xs text-white placeholder:text-slate-500 focus:border-sky-400/80 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center bg-amber-400 text-[#050811] transition-[background-color,transform] hover:bg-amber-300 active:scale-[0.94] disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
