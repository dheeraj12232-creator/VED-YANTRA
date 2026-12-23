import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Check,
  ChevronDown,
  Copy,
  Crosshair,
  Hand,
  HelpCircle,
  Loader2,
  Maximize2,
  Move,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  GESTURE_CATEGORIES,
  HAND_GESTURE_CATALOG,
  type GestureCategory,
  type GestureVfx,
  type HandGestureSpec,
} from '../data/handGestures';
import type { ActiveView, ScriptureLayerId } from '../types/scripture';
import type { HoloOrbitHandle } from './HoloObservatory';

type SensitivityLevel = 'low' | 'med' | 'high';
type PerfMode = 'smooth' | 'pro'; // smooth = 1-hand ultra-fast, pro = 2-hand full combos
type InputSource = 'camera' | 'pad';

const SENSITIVITY_MULT: Record<SensitivityLevel, number> = {
  low: 0.72,
  med: 1.05,
  high: 1.5,
};

interface HandGestureActions {
  onExplodeChange: (value: number) => void;
  onSetAutoRotate: (enabled: boolean) => void;
  onToggleAutoRotate?: () => void;
  onCycleLayer?: () => string;
  onSetLayer?: (layer: ScriptureLayerId | 'all') => void;
  onGoBack?: () => boolean;
  onNodeSelected?: () => void;
  onTriggerScan?: () => void;
  onToggleBlueprint?: () => void;
  onResetView?: () => void;
  onToggleSound?: () => boolean;
  onToggleAmbient?: (force?: boolean) => boolean;
  onOpenSearch?: () => void;
  onOpenDailyShloka?: () => void;
  onOpenStoryVideo?: () => void;
  onNavigateView?: (view: ActiveView) => void;
  onGestureChime?: (kind: 'select' | 'layer' | 'open') => void;
}

interface HandGestureControllerProps extends HandGestureActions {
  active: boolean;
  orbitHandleRef: React.MutableRefObject<HoloOrbitHandle | null>;
  onClose: () => void;
  shiftLeft?: boolean;
}

type TrackingMode = 'loading' | 'hand-landmarks' | 'motion-fallback' | 'error';

interface LandmarkPoint {
  x: number;
  y: number;
  z?: number;
}

interface TrailPoint {
  x: number;
  y: number;
  t: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface VfxEffect {
  kind: GestureVfx;
  x: number;
  y: number;
  start: number;
  duration: number;
  color: string;
  x2?: number;
  y2?: number;
  label?: string;
}

interface CameraDeviceInfo {
  deviceId: string;
  label: string;
}

const HAND_CONNECTIONS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

const FINGERTIP_INDICES = [4, 8, 12, 16, 20];
const TIP_COLORS = ['#fde047', '#38bdf8', '#34d399', '#c084fc', '#fb7185'];
const GESTURE_BY_ID: Record<string, HandGestureSpec> = Object.fromEntries(
  HAND_GESTURE_CATALOG.map((g) => [g.id, g])
);

const HOLD_MS = 360;
const ACTION_COOLDOWN_MS = 1150;
const RING_RADIUS = 21;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function isFingerExtended(lm: LandmarkPoint[], tip: number, pip: number, mcp: number): boolean {
  const wrist = lm[0];
  const dTip = Math.hypot(lm[tip].x - wrist.x, lm[tip].y - wrist.y);
  const dPip = Math.hypot(lm[pip].x - wrist.x, lm[pip].y - wrist.y);
  const dMcp = Math.hypot(lm[mcp].x - wrist.x, lm[mcp].y - wrist.y);
  return dTip > dPip * 1.1 && dTip > dMcp * 1.26;
}

function getPalmCenter(lm: LandmarkPoint[]): { x: number; y: number } {
  return {
    x: (lm[0].x + lm[5].x + lm[9].x + lm[17].x) * 0.25,
    y: (lm[0].y + lm[5].y + lm[9].y + lm[17].y) * 0.25,
  };
}

function drawArcReticle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  angle: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.85;
  for (let i = 0; i < 3; i++) {
    const start = (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, start + Math.PI * 0.42);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  alpha: number
) {
  const segs = 6;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.globalAlpha = 0.85 * alpha;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const nx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * 10;
    const ny = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 10;
    ctx.lineTo(nx, ny);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function renderVfxEffect(
  ctx: CanvasRenderingContext2D,
  ef: VfxEffect,
  now: number,
  w: number,
  h: number
): boolean {
  const t = (now - ef.start) / ef.duration;
  if (t >= 1) return false;
  const inv = 1 - t;

  ctx.save();
  switch (ef.kind) {
    case 'mandala': {
      ctx.translate(ef.x, ef.y);
      ctx.rotate(t * Math.PI * 0.85);
      ctx.globalAlpha = inv * 0.9;
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 1.5;
      const r = 10 + t * 42;
      ctx.strokeRect(-r * 0.6, -r * 0.6, r * 1.2, r * 1.2);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-r * 0.6, -r * 0.6, r * 1.2, r * 1.2);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'lotus': {
      ctx.translate(ef.x, ef.y);
      ctx.rotate(t * 0.7);
      ctx.globalAlpha = inv * 0.9;
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 1.3;
      const rad = 10 + t * 38;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 6);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(rad * 0.36, -rad * 0.45, 0, -rad);
        ctx.quadraticCurveTo(-rad * 0.36, -rad * 0.45, 0, 0);
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'vortex': {
      ctx.translate(ef.x, ef.y);
      ctx.rotate(t * Math.PI * 2.5);
      ctx.globalAlpha = inv * 0.88;
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 1.8;
      for (let arm = 0; arm < 2; arm++) {
        ctx.save();
        ctx.rotate(arm * Math.PI);
        ctx.beginPath();
        for (let s = 0; s <= 14; s++) {
          const a = s * 0.28;
          const sr = 4 + s * 2.1 * (0.5 + t * 0.6);
          const px = Math.cos(a) * sr;
          const py = Math.sin(a) * sr;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'scanline': {
      const sy = t * h;
      ctx.globalAlpha = 0.8 * Math.sin(t * Math.PI);
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(w, sy);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(w, sy);
      ctx.stroke();
      break;
    }
    case 'nova': {
      ctx.translate(ef.x, ef.y);
      ctx.globalAlpha = inv * 0.92;
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8 + t * 0.5;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (8 + t * 14), Math.sin(a) * (8 + t * 14));
        ctx.lineTo(Math.cos(a) * (18 + t * 44), Math.sin(a) * (18 + t * 44));
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 8 + t * 38, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'portal': {
      ctx.translate(ef.x, ef.y);
      ctx.globalAlpha = inv * 0.9;
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.rotate(t * Math.PI * 2);
      ctx.beginPath();
      ctx.arc(0, 0, 12 + t * 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'lightning': {
      if (ef.x2 !== undefined && ef.y2 !== undefined) {
        drawLightningBolt(ctx, ef.x, ef.y, ef.x2, ef.y2, ef.color, inv);
      } else {
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3 + t * 2.5;
          drawLightningBolt(ctx, ef.x, ef.y, ef.x + Math.cos(a) * (20 + t * 30), ef.y + Math.sin(a) * (20 + t * 30), ef.color, inv);
        }
      }
      break;
    }
    default: {
      ctx.strokeStyle = ef.color;
      ctx.globalAlpha = inv * 0.9;
      ctx.lineWidth = 2.2 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, 8 + t * 38, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }

  if (ef.label) {
    ctx.globalAlpha = inv;
    ctx.font = '600 10px Outfit, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#040914';
    ctx.fillText(ef.label, ef.x + 1, ef.y - 16 - t * 20 + 1);
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(ef.label, ef.x, ef.y - 16 - t * 20);
  }
  ctx.restore();
  return true;
}

function classifyCameraError(err: unknown): { msg: string; tip: string } {
  const name = err instanceof Error ? err.name : '';
  const message = err instanceof Error ? err.message : '';

  if (/NotAllowed|PermissionDenied/i.test(name) || /denied|permission/i.test(message)) {
    return {
      msg: 'Camera permission block hai.',
      tip: 'Browser lock icon → Camera → Allow karo, ya "Copy Link" se naye Chrome/Safari tab me kholo. Tab tak Virtual Pad use karo!',
    };
  }
  if (/NotFound|DevicesNotFound/i.test(name)) {
    return {
      msg: 'Device me camera nahi mila.',
      tip: 'Webcam connect karo ya neeche Virtual Hand Pad se bina camera orbit control karo.',
    };
  }
  if (/NotReadable|TrackStart/i.test(name)) {
    return {
      msg: 'Camera kisi aur app me busy hai.',
      tip: 'Dusre camera tabs/apps band karke Retry dabao, ya Virtual Pad use karo.',
    };
  }
  if (/Security/i.test(name) || /secure/i.test(message)) {
    return {
      msg: 'Is window me browser camera allow nahi kar raha.',
      tip: '"Copy Link" dabao aur seedha browser tab (HTTPS) me kholo, ya Virtual Pad use karo!',
    };
  }
  return {
    msg: 'Camera start nahi ho paya.',
    tip: 'Retry dabao ya neeche Virtual Hand Pad se smooth gestures chalao.',
  };
}

export default function HandGestureController({
  active,
  orbitHandleRef,
  onExplodeChange,
  onSetAutoRotate,
  onToggleAutoRotate,
  onCycleLayer,
  onSetLayer,
  onGoBack,
  onNodeSelected,
  onTriggerScan,
  onToggleBlueprint,
  onResetView,
  onToggleSound,
  onToggleAmbient,
  onOpenSearch,
  onOpenDailyShloka,
  onOpenStoryVideo,
  onNavigateView,
  onGestureChime,
  onClose,
  shiftLeft = false,
}: HandGestureControllerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayRef = useRef<HTMLCanvasElement | null>(null);
  const padCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Direct DOM refs for ZERO-React-rerender 60fps Air-Cursor!
  const cursorWrapRef = useRef<HTMLDivElement | null>(null);
  const dwellCircleRef = useRef<SVGCircleElement | null>(null);
  const cursorOuterRef = useRef<SVGCircleElement | null>(null);
  const cursorDotRef = useRef<HTMLSpanElement | null>(null);
  const cursorLabelRef = useRef<HTMLDivElement | null>(null);
  const cursorTextRef = useRef<HTMLSpanElement | null>(null);

  const actionsRef = useRef<HandGestureActions>({
    onExplodeChange,
    onSetAutoRotate,
    onToggleAutoRotate,
    onCycleLayer,
    onSetLayer,
    onGoBack,
    onNodeSelected,
    onTriggerScan,
    onToggleBlueprint,
    onResetView,
    onToggleSound,
    onToggleAmbient,
    onOpenSearch,
    onOpenDailyShloka,
    onOpenStoryVideo,
    onNavigateView,
    onGestureChime,
  });

  actionsRef.current = {
    onExplodeChange,
    onSetAutoRotate,
    onToggleAutoRotate,
    onCycleLayer,
    onSetLayer,
    onGoBack,
    onNodeSelected,
    onTriggerScan,
    onToggleBlueprint,
    onResetView,
    onToggleSound,
    onToggleAmbient,
    onOpenSearch,
    onOpenDailyShloka,
    onOpenStoryVideo,
    onNavigateView,
    onGestureChime,
  };

  const [inputSource, setInputSource] = useState<InputSource>('camera');
  const [perfMode, setPerfMode] = useState<PerfMode>('smooth');
  const [mode, setMode] = useState<TrackingMode>('loading');
  const [gestureLabel, setGestureLabel] = useState<string>('Starting camera...');
  const [activeBadge, setActiveBadge] = useState<string>('');
  const [handCount, setHandCount] = useState<number>(0);
  const [errorInfo, setErrorInfo] = useState<{ msg: string; tip: string } | null>(null);
  const [devices, setDevices] = useState<CameraDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [retrySeq, setRetrySeq] = useState(0);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [guideCat, setGuideCat] = useState<GestureCategory | 'All'>('All');
  const [lastTriggeredId, setLastTriggeredId] = useState<string | null>(null);
  const [sensitivity, setSensitivity] = useState<SensitivityLevel>('med');
  const [cursorEnabled, setCursorEnabled] = useState(true);
  const [toast, setToast] = useState<{ text: string; tone: 'gold' | 'sky' | 'emerald' } | null>(null);

  const sensitivityRef = useRef<SensitivityLevel>('med');
  const cursorEnabledRef = useRef(true);
  const minimizedRef = useRef(false);
  const padDraggingRef = useRef(false);
  const padLastRef = useRef<{ x: number; y: number } | null>(null);
  const padVelRef = useRef<{ az: number; pol: number }>({ az: 0, pol: 0 });
  const padCursorRef = useRef<{ x: number; y: number; active: boolean }>({ x: 120, y: 90, active: false });

  useEffect(() => { sensitivityRef.current = sensitivity; }, [sensitivity]);
  useEffect(() => { cursorEnabledRef.current = cursorEnabled; }, [cursorEnabled]);
  useEffect(() => { minimizedRef.current = minimized; }, [minimized]);

  const filteredGestures = useMemo(() => {
    if (guideCat === 'All') return HAND_GESTURE_CATALOG;
    return HAND_GESTURE_CATALOG.filter((g) => g.category === guideCat);
  }, [guideCat]);

  const handleCopyUrl = useCallback(() => {
    try {
      void navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Fallback ignored silently
    }
  }, []);

  const triggerRetryCamera = useCallback(() => {
    setInputSource('camera');
    setErrorInfo(null);
    setMode('loading');
    setRetrySeq((n) => n + 1);
  }, []);

  // ── VIRTUAL HAND PAD LOOP (Works 100% WITHOUT camera, ultra-smooth 60fps!) ──
  useEffect(() => {
    if (!active || inputSource !== 'pad') return;
    let rafId = 0;
    let angle = 0;
    const trail: TrailPoint[] = [];

    const drawPad = () => {
      rafId = window.requestAnimationFrame(drawPad);
      const pv = padVelRef.current;
      if (Math.abs(pv.az) > 0.0004 || Math.abs(pv.pol) > 0.0004) {
        orbitHandleRef.current?.rotateBy(pv.az, pv.pol);
        pv.az *= 0.88;
        pv.pol *= 0.86;
      }
      if (minimizedRef.current) return;
      const canvas = padCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      const now = performance.now();
      angle += 0.035;

      ctx.clearRect(0, 0, w, h);
      // Subtle grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.lineWidth = 1;
      for (let x = 24; x < w; x += 24) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 24; y < h; y += 24) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      const cp = padCursorRef.current;
      if (cp.active) {
        trail.push({ x: cp.x, y: cp.y, t: now });
      }
      while (trail.length > 0 && now - trail[0].t > 240) trail.shift();
      if (trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 1; i < trail.length; i++) {
          const life = Math.max(0, 1 - (now - trail[i].t) / 240);
          ctx.strokeStyle = '#38bdf8';
          ctx.globalAlpha = life * 0.65;
          ctx.lineWidth = 1 + life * 2.5;
          ctx.beginPath();
          ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
          ctx.lineTo(trail[i].x, trail[i].y);
          ctx.stroke();
        }
        ctx.restore();
      }

      drawArcReticle(ctx, cp.x, cp.y, cp.active ? 22 : 16, cp.active ? '#fbbf24' : '#38bdf8', angle);
    };

    rafId = window.requestAnimationFrame(drawPad);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, inputSource, orbitHandleRef]);

  // ── CAMERA + ZERO-LAG MEDIAPIPE ENGINE ─────────────────────────────────────
  useEffect(() => {
    if (!active || inputSource !== 'camera') return;

    let cancelled = false;
    let rafId = 0;
    let stream: MediaStream | null = null;
    let handLandmarker: {
      detectForVideo: (
        video: HTMLVideoElement,
        timestampMs: number
      ) => { landmarks?: LandmarkPoint[][] };
      close: () => void;
    } | null = null;

    setMode('loading');
    setErrorInfo(null);
    setGestureLabel('Requesting camera...');
    setActiveBadge('');
    setHandCount(0);

    // Direct DOM updater for 60fps Air-Cursor (ZERO React re-renders!)
    const updateCursorDom = (
      visible: boolean,
      x: number,
      y: number,
      title: string | null,
      dwellProgress: number,
      flash: boolean,
      pinching: boolean
    ) => {
      const wrap = cursorWrapRef.current;
      if (!wrap) return;
      if (!visible) {
        wrap.style.opacity = '0';
        return;
      }
      wrap.style.opacity = '1';
      wrap.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;

      const circle = dwellCircleRef.current;
      if (circle) {
        circle.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - dwellProgress));
        circle.setAttribute('stroke', flash ? '#34d399' : '#fbbf24');
        circle.style.opacity = dwellProgress > 0 ? '1' : '0';
      }
      if (cursorOuterRef.current) {
        cursorOuterRef.current.setAttribute('stroke', flash ? '#34d399' : title ? '#fbbf24' : '#38bdf8');
      }
      if (cursorDotRef.current) {
        cursorDotRef.current.style.backgroundColor = flash ? '#6ee7b7' : pinching ? '#ffffff' : title ? '#fcd34d' : '#7dd3fc';
        cursorDotRef.current.style.transform = flash ? 'scale(1.5)' : pinching || title ? 'scale(1.25)' : 'scale(1)';
      }
      if (cursorLabelRef.current && cursorTextRef.current) {
        if (title) {
          cursorTextRef.current.textContent = title;
          cursorLabelRef.current.style.display = 'block';
        } else {
          cursorLabelRef.current.style.display = 'none';
        }
      }
    };

    // Hide cursor initially
    updateCursorDom(false, 0, 0, null, 0, false, false);

    // Performance tuning based on Smooth (1H) vs Pro (2H)
    const maxHands = perfMode === 'pro' ? 2 : 1;
    const detectIntervalMs = perfMode === 'pro' ? 56 : 42; // ~18–24 Hz AI leaves full 60Hz headroom for 3D WebGL!

    let lastHandX: number | null = null;
    let lastHandY: number | null = null;
    let lastPalmSize: number | null = null;
    let lastPinchDist: number | null = null;
    let lastDetectTime = 0;
    let lastHoverTime = 0;
    let cachedHit: { id: string; title: string } | null = null;
    let lastLabel = '';
    let lastBadge = '';
    let lastLabelTime = 0;
    let lastExplodeVal = -1;
    let pausedByFist = false;
    let fallbackForced = false;
    let smoothCx = window.innerWidth * 0.5;
    let smoothCy = window.innerHeight * 0.5;
    let hoverTargetId: string | null = null;
    let hoverStartTime = 0;
    let lastSelectTime = 0;
    let wasPinching = false;
    let flashUntil = 0;
    let lastTwoHandDist: number | null = null;
    let lastTwoHandAngle: number | null = null;
    let lastTwoHandMidX: number | null = null;
    let lastTwoHandMidY: number | null = null;
    let wasHandsFarApart = false;
    let holdGestureId: string | null = null;
    let holdGestureStart = 0;
    let lastActionFire = 0;
    let lastFlickTime = 0;
    let lastDepthFire = 0;
    let toastTimer = 0;
    let lastHandCount = -1;
    let velAz = 0;
    let velPol = 0;
    let velZoom = 0;
    let reticleAngle = 0;

    const swirlHistory: Array<{ x: number; y: number; t: number }> = [];
    let lastWaveDir = 0;
    let waveFlips = 0;
    let lastWaveFlipTime = 0;

    const indexTrail: TrailPoint[] = [];
    const motionTrail: TrailPoint[] = [];
    const particles: Particle[] = [];
    const vfxList: VfxEffect[] = [];

    const spawnParticles = (x: number, y: number, color: string, count = 10) => {
      if (minimizedRef.current) return;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 1.2 + Math.random() * 2.4;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.4,
          life: 0,
          maxLife: 20 + Math.random() * 14,
          color: i % 3 === 0 ? '#ffffff' : color,
          size: 1.4 + Math.random() * 1.6,
        });
      }
      if (particles.length > 48) particles.splice(0, particles.length - 48);
    };

    const spawnVfx = (
      kind: GestureVfx,
      x: number,
      y: number,
      color: string,
      opts?: { label?: string; duration?: number; x2?: number; y2?: number }
    ) => {
      if (minimizedRef.current) return;
      vfxList.push({
        kind,
        x,
        y,
        start: performance.now(),
        duration: opts?.duration ?? 640,
        color,
        x2: opts?.x2,
        y2: opts?.y2,
        label: opts?.label,
      });
      if (vfxList.length > 6) vfxList.shift();
      if (kind !== 'scanline') spawnParticles(x, y, color, kind === 'nova' || kind === 'lotus' ? 14 : 9);
    };

    const stepAndDrawVfx = (ctx: CanvasRenderingContext2D, now: number, w: number, h: number) => {
      for (let i = vfxList.length - 1; i >= 0; i--) {
        if (!renderVfxEffect(ctx, vfxList[i], now, w, h)) vfxList.splice(i, 1);
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.life++;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const a = 1 - p.life / p.maxLife;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = a * 0.85;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a + 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const drawTrail = (ctx: CanvasRenderingContext2D, pts: TrailPoint[], now: number, color: string, maxAge = 165) => {
      while (pts.length > 0 && now - pts[0].t > maxAge) pts.shift();
      if (pts.length > 7) pts.splice(0, pts.length - 7);
      if (pts.length < 2) return;
      ctx.strokeStyle = color;
      ctx.lineCap = 'round';
      for (let i = 1; i < pts.length; i++) {
        const life = Math.max(0, 1 - (now - pts[i].t) / maxAge);
        ctx.globalAlpha = life * 0.65;
        ctx.lineWidth = 0.8 + life * 2.2;
        ctx.beginPath();
        ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
        ctx.lineTo(pts[i].x, pts[i].y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const showToast = (text: string, tone: 'gold' | 'sky' | 'emerald' = 'emerald') => {
      setToast({ text, tone });
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => setToast(null), 1200);
    };

    const setStatus = (label: string, badge = '') => {
      const now = performance.now();
      if ((label !== lastLabel || badge !== lastBadge) && now - lastLabelTime > 180) {
        lastLabel = label;
        lastBadge = badge;
        lastLabelTime = now;
        setGestureLabel(label);
        setActiveBadge(badge);
      }
    };

    const fireInstantGesture = (
      id: string,
      px: number,
      py: number,
      toastText?: string,
      tone: 'gold' | 'sky' | 'emerald' = 'sky',
      x2?: number,
      y2?: number
    ) => {
      const spec = GESTURE_BY_ID[id];
      spawnVfx(spec?.vfx ?? 'shockwave', px, py, spec?.color ?? '#38bdf8', {
        label: spec ? `#${spec.code} ${spec.name}` : toastText,
        x2,
        y2,
      });
      setLastTriggeredId(id);
      if (toastText) showToast(toastText, tone);
    };

    const stepInertia = () => {
      if (Math.abs(velAz) > 0.0005 || Math.abs(velPol) > 0.0005) {
        orbitHandleRef.current?.rotateBy(velAz, velPol);
        velAz *= 0.86;
        velPol *= 0.84;
      } else {
        velAz = 0;
        velPol = 0;
      }
      if (Math.abs(velZoom) > 0.0005) {
        orbitHandleRef.current?.zoomBy(Math.max(0.92, Math.min(1.08, 1 + velZoom)));
        velZoom *= 0.8;
      } else {
        velZoom = 0;
      }
    };

    // Offline motion-glide fallback
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 48;
    sampleCanvas.height = 36;
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    let prevLuma: Uint8Array | null = null;
    let smoothMx = 0.5;
    let smoothMy = 0.5;
    let lastMotionX: number | null = null;
    let lastMotionY: number | null = null;

    const drawMotionFallback = (
      video: HTMLVideoElement,
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      now: number
    ) => {
      if (!sampleCtx) return;
      const sens = SENSITIVITY_MULT[sensitivityRef.current];
      reticleAngle += 0.045;

      sampleCtx.save();
      sampleCtx.scale(-1, 1);
      sampleCtx.drawImage(video, -48, 0, 48, 36);
      sampleCtx.restore();

      const data = sampleCtx.getImageData(0, 0, 48, 36).data;
      const curLuma = new Uint8Array(48 * 36);
      let sumX = 0; let sumY = 0; let count = 0;

      for (let y = 0; y < 36; y++) {
        for (let x = 0; x < 48; x++) {
          const idx = y * 48 + x;
          const p = idx * 4;
          const l = (data[p] * 3 + data[p + 1] * 4 + data[p + 2]) >> 3;
          curLuma[idx] = l;
          if (prevLuma && Math.abs(l - prevLuma[idx]) > 26) {
            sumX += x; sumY += y; count++;
          }
        }
      }
      prevLuma = curLuma;

      if (!minimizedRef.current) ctx.clearRect(0, 0, w, h);
      if (count > 12) {
        const nx = sumX / count / 48;
        const ny = sumY / count / 36;
        smoothMx += (nx - smoothMx) * 0.4;
        smoothMy += (ny - smoothMy) * 0.4;
        const rx = smoothMx * w;
        const ry = smoothMy * h;

        if (lastMotionX !== null && lastMotionY !== null) {
          const dx = smoothMx - lastMotionX;
          const dy = smoothMy - lastMotionY;
          if (Math.hypot(dx, dy) > 0.006 && Math.hypot(dx, dy) < 0.25) {
            velAz = velAz * 0.42 + (-dx * 5.6 * sens) * 0.58;
            velPol = velPol * 0.42 + (-dy * 3.1 * sens) * 0.58;
            if (Math.abs(dx) > 0.08 && now - lastFlickTime > 900) {
              lastFlickTime = now;
              fireInstantGesture(dx > 0 ? 'flick-left' : 'flick-right', rx, ry, dx > 0 ? 'Spin Left' : 'Spin Right');
            }
          }
        }
        lastMotionX = smoothMx;
        lastMotionY = smoothMy;

        if (!minimizedRef.current) {
          motionTrail.push({ x: rx, y: ry, t: now });
          drawTrail(ctx, motionTrail, now, '#38bdf8', 220);
          drawArcReticle(ctx, rx, ry, 18, '#38bdf8', reticleAngle);
        }
        setStatus('Motion glide active', 'MOTION');
      } else {
        lastMotionX = null;
        lastMotionY = null;
        setStatus('Wave hand to spin', 'READY');
      }
      if (!minimizedRef.current) stepAndDrawVfx(ctx, now, w, h);
    };

    const startCameraAndTracker = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new DOMException('Camera API unavailable in this browser.', 'SecurityError');
        }

        const videoConstraints: MediaTrackConstraints = selectedDeviceId
          ? { deviceId: { exact: selectedDeviceId }, width: { ideal: 256 }, height: { ideal: 192 }, frameRate: { ideal: 24, max: 30 } }
          : { facingMode: 'user', width: { ideal: 256 }, height: { ideal: 192 }, frameRate: { ideal: 24, max: 30 } };

        stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        // Populate camera list once permission is granted
        try {
          const all = await navigator.mediaDevices.enumerateDevices();
          const cams = all
            .filter((d) => d.kind === 'videoinput')
            .map((d, i) => ({ deviceId: d.deviceId, label: d.label || `Camera ${i + 1}` }));
          if (!cancelled) setDevices(cams);
        } catch {
          // Ignore enumerate errors
        }

        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        setGestureLabel(perfMode === 'pro' ? 'Loading 2-hand AI...' : 'Loading fast hand AI...');

        let useLandmarks = false;
        const loadModel = async (delegate?: 'GPU') => {
          const vision = await import('@mediapipe/tasks-vision');
          const fileset = await vision.FilesetResolver.forVisionTasks(
            'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm'
          );
          handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
            baseOptions: {
              modelAssetPath:
                'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
              ...(delegate ? { delegate } : {}),
            },
            runningMode: 'VIDEO',
            numHands: maxHands,
          });
          useLandmarks = true;
        };

        try {
          if (navigator.onLine) await loadModel('GPU');
        } catch {
          try {
            if (navigator.onLine && !handLandmarker) await loadModel();
          } catch {
            useLandmarks = false;
          }
        }

        if (cancelled) {
          handLandmarker?.close();
          return;
        }

        if (useLandmarks && handLandmarker) {
          setMode('hand-landmarks');
          setStatus(perfMode === 'pro' ? '2-Hand Pro ready' : 'Smooth mode ready', perfMode === 'pro' ? 'PRO 2H' : 'FAST 1H');
        } else {
          setMode('motion-fallback');
          setStatus('Offline motion glide ready', 'MOTION');
        }

        const loop = () => {
          if (cancelled) return;
          rafId = window.requestAnimationFrame(loop);

          // Always run silky 60fps physics inertia every single frame!
          stepInertia();

          const v = videoRef.current;
          const ov = overlayRef.current;
          if (!v || !ov || v.readyState < 2) return;

          const now = performance.now();
          if (now - lastDetectTime < detectIntervalMs) return;
          lastDetectTime = now;

          const ctx = ov.getContext('2d');
          if (!ctx) return;
          const w = ov.width;
          const h = ov.height;

          if (!handLandmarker || fallbackForced) {
            drawMotionFallback(v, ctx, w, h, now);
            return;
          }

          reticleAngle += 0.065;

          let results: { landmarks?: LandmarkPoint[][] } | null = null;
          try {
            results = handLandmarker.detectForVideo(v, now);
          } catch {
            fallbackForced = true;
            try { handLandmarker.close(); } catch { /* ignore */ }
            handLandmarker = null;
            setMode('motion-fallback');
            setStatus('Switched to motion glide', 'MOTION');
            return;
          }

          const showCanvas = !minimizedRef.current;
          if (showCanvas) ctx.clearRect(0, 0, w, h);

          const hands = results?.landmarks ?? [];
          if (hands.length !== lastHandCount) {
            lastHandCount = hands.length;
            setHandCount(hands.length);
          }

          if (hands.length === 0 || !hands[0] || hands[0].length < 21) {
            lastHandX = null;
            lastHandY = null;
            lastPalmSize = null;
            lastPinchDist = null;
            lastTwoHandDist = null;
            lastTwoHandAngle = null;
            lastTwoHandMidX = null;
            lastTwoHandMidY = null;
            hoverTargetId = null;
            cachedHit = null;
            holdGestureId = null;
            wasPinching = false;
            wasHandsFarApart = false;
            updateCursorDom(false, 0, 0, null, 0, false, false);
            if (showCanvas) stepAndDrawVfx(ctx, now, w, h);
            setStatus('Show hand to control', 'STANDBY');
            return;
          }

          const drawFastHand = (hPoints: LandmarkPoint[], strokeColor: string) => {
            if (!showCanvas) return;
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (const [a, b] of HAND_CONNECTIONS) {
              ctx.moveTo((1 - hPoints[a].x) * w, hPoints[a].y * h);
              ctx.lineTo((1 - hPoints[b].x) * w, hPoints[b].y * h);
            }
            ctx.stroke();

            for (let i = 0; i < FINGERTIP_INDICES.length; i++) {
              const p = hPoints[FINGERTIP_INDICES[i]];
              ctx.fillStyle = TIP_COLORS[i];
              ctx.beginPath();
              ctx.arc((1 - p.x) * w, p.y * h, 3.0, 0, Math.PI * 2);
              ctx.fill();
            }
          };

          const sens = SENSITIVITY_MULT[sensitivityRef.current];

          const triggerHold = (id: string, px: number, py: number, run: () => string | void) => {
            const spec = GESTURE_BY_ID[id];
            if (!spec) return false;
            if (holdGestureId !== id) {
              holdGestureId = id;
              holdGestureStart = now;
            }
            const progress = Math.min(1, (now - holdGestureStart) / HOLD_MS);
            if (showCanvas) {
              ctx.strokeStyle = spec.color;
              ctx.lineWidth = 3;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.arc(px, py, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
              ctx.stroke();
            }
            if (now - holdGestureStart >= HOLD_MS && now - lastActionFire > ACTION_COOLDOWN_MS) {
              lastActionFire = now;
              holdGestureId = null;
              const customMsg = run();
              const msg = typeof customMsg === 'string' && customMsg ? customMsg : spec.name;
              actionsRef.current.onGestureChime?.(spec.category === 'Layers' ? 'layer' : 'open');
              fireInstantGesture(id, px, py, msg, spec.category === 'Navigation' ? 'sky' : 'emerald');
              setStatus(msg, `#${spec.code}`);
            } else {
              setStatus(spec.name, `${Math.round(progress * 100)}%`);
            }
            return true;
          };

          const analyzeHand = (hPoints: LandmarkPoint[]) => {
            const palmSize = Math.max(0.06, Math.hypot(hPoints[0].x - hPoints[9].x, hPoints[0].y - hPoints[9].y));
            const indexExt = isFingerExtended(hPoints, 8, 6, 5);
            const middleExt = isFingerExtended(hPoints, 12, 10, 9);
            const ringExt = isFingerExtended(hPoints, 16, 14, 13);
            const pinkyExt = isFingerExtended(hPoints, 20, 18, 17);
            const extCount = (indexExt ? 1 : 0) + (middleExt ? 1 : 0) + (ringExt ? 1 : 0) + (pinkyExt ? 1 : 0);

            const thumbTip = hPoints[4];
            const thumbIp = hPoints[3];
            const thumbMcp = hPoints[2];
            const thumbOut = Math.min(
              Math.hypot(thumbTip.x - hPoints[5].x, thumbTip.y - hPoints[5].y),
              Math.hypot(thumbTip.x - hPoints[9].x, thumbTip.y - hPoints[9].y)
            ) > palmSize * 0.56;

            const dTI = Math.hypot(thumbTip.x - hPoints[8].x, thumbTip.y - hPoints[8].y) / palmSize;
            const dTM = Math.hypot(thumbTip.x - hPoints[12].x, thumbTip.y - hPoints[12].y) / palmSize;
            const dTR = Math.hypot(thumbTip.x - hPoints[16].x, thumbTip.y - hPoints[16].y) / palmSize;
            const dTP = Math.hypot(thumbTip.x - hPoints[20].x, thumbTip.y - hPoints[20].y) / palmSize;

            const dyThumb = thumbTip.y - thumbMcp.y;
            const dxThumb = (1 - thumbTip.x) - (1 - thumbMcp.x);
            const thumbUp = extCount === 0 && dyThumb < -palmSize * 0.4 && thumbTip.y < thumbIp.y && dTI > 0.6;
            const thumbDown = extCount === 0 && dyThumb > palmSize * 0.38 && thumbTip.y > thumbIp.y && dTI > 0.6;
            const thumbLeft = extCount === 0 && dxThumb < -palmSize * 0.46 && Math.abs(dyThumb) < palmSize * 0.42;
            const thumbRight = extCount === 0 && dxThumb > palmSize * 0.46 && Math.abs(dyThumb) < palmSize * 0.42;

            return {
              palmSize, indexExt, middleExt, ringExt, pinkyExt, extCount, thumbOut,
              dTI, dTM, dTR, dTP, thumbUp, thumbDown, thumbLeft, thumbRight,
              isFist: extCount === 0 && !thumbUp && !thumbDown && !thumbLeft && !thumbRight && dTI < 0.9,
              isPeace: indexExt && middleExt && !ringExt && !pinkyExt && dTI > 0.48,
              isL: indexExt && !middleExt && !ringExt && !pinkyExt && thumbOut && Math.abs(thumbTip.y - hPoints[5].y) < palmSize * 0.6,
              isOpenPalm: extCount === 4 && thumbOut && dTI > 0.62,
              isFour: extCount === 4 && !thumbOut,
            };
          };

          // ── TWO-HAND PRO COMBOS (#41–#52) ─────────────────────────────────
          if (hands.length >= 2 && hands[1]?.length >= 21) {
            const hA = analyzeHand(hands[0]);
            const hB = analyzeHand(hands[1]);
            drawFastHand(hands[0], '#38bdf8');
            drawFastHand(hands[1], '#fbbf24');

            const c0 = getPalmCenter(hands[0]);
            const c1 = getPalmCenter(hands[1]);
            const p0x = 1 - c0.x; const p0y = c0.y;
            const p1x = 1 - c1.x; const p1y = c1.y;
            const span = Math.hypot(p1x - p0x, p1y - p0y);
            const midX = (p0x + p1x) * 0.5;
            const midY = (p0y + p1y) * 0.5;
            const midPx = midX * w;
            const midPy = midY * h;
            const angle = Math.atan2(p1y - p0y, p1x - p0x);

            if (showCanvas) {
              drawLightningBolt(ctx, p0x * w, p0y * h, p1x * w, p1y * h, '#fbbf24', 0.8);
              drawArcReticle(ctx, midPx, midPy, 8 + Math.min(16, span * 24), '#fde68a', reticleAngle * 1.4);
            }
            updateCursorDom(false, 0, 0, null, 0, false, false);

            if (wasHandsFarApart && span < 0.14 && now - lastActionFire > ACTION_COOLDOWN_MS) {
              wasHandsFarApart = false;
              lastActionFire = now;
              actionsRef.current.onResetView?.();
              actionsRef.current.onTriggerScan?.();
              actionsRef.current.onGestureChime?.('open');
              fireInstantGesture('two-hand-clap-pulse', midPx, midPy, 'Clap Shockwave!', 'emerald');
            }
            if (span > 0.34) wasHandsFarApart = true;

            if (span < 0.17 && hA.extCount >= 3 && hB.extCount >= 3 && midY > 0.2 && midY < 0.82) {
              if (triggerHold('two-hand-namaste', midPx, midPy, () => {
                actionsRef.current.onResetView?.();
                actionsRef.current.onToggleAmbient?.(true);
                return 'Namaste · Om & Center';
              })) {
                if (showCanvas) stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }
            if (hA.isFist && hB.isFist) {
              if (triggerHold('two-hand-double-fist', midPx, midPy, () => {
                actionsRef.current.onSetAutoRotate(false);
                velAz = 0; velPol = 0;
                return 'Double Lock';
              })) {
                if (showCanvas) stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }
            if (hA.isPeace && hB.isPeace) {
              if (triggerHold('two-hand-double-peace', midPx, midPy, () => {
                actionsRef.current.onTriggerScan?.();
                return 'Hyper Scan!';
              })) {
                if (showCanvas) stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }
            if (hA.isL && hB.isL) {
              if (triggerHold('two-hand-frame-story', midPx, midPy, () => {
                actionsRef.current.onOpenStoryVideo?.();
                return 'Cinema Story';
              })) {
                if (showCanvas) stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }
            if (hA.isOpenPalm && hB.isOpenPalm && midY < 0.28) {
              if (triggerHold('two-hand-double-palm-high', midPx, midPy, () => {
                actionsRef.current.onExplodeChange(1);
                return 'Solar Nova 100%';
              })) {
                if (showCanvas) stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }
            if (hA.isOpenPalm && hB.isOpenPalm && midY > 0.74) {
              if (triggerHold('two-hand-double-palm-low', midPx, midPy, () => {
                actionsRef.current.onExplodeChange(0.02);
                return 'Sphere Fold 0%';
              })) {
                if (showCanvas) stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }

            if (lastTwoHandDist !== null) {
              const dSpan = span - lastTwoHandDist;
              if (Math.abs(dSpan) > 0.005) velZoom = velZoom * 0.35 + (-dSpan * 2.7 * sens) * 0.65;
            }
            if (lastTwoHandMidX !== null && lastTwoHandMidY !== null) {
              const dmx = midX - lastTwoHandMidX;
              const dmy = midY - lastTwoHandMidY;
              if (Math.hypot(dmx, dmy) > 0.005 && Math.hypot(dmx, dmy) < 0.24) {
                velAz = velAz * 0.4 + (-dmx * 4.8 * sens) * 0.6;
                velPol = velPol * 0.4 + (-dmy * 2.8 * sens) * 0.6;
              }
            }
            if (lastTwoHandAngle !== null) {
              let dAng = angle - lastTwoHandAngle;
              if (dAng > Math.PI) dAng -= Math.PI * 2;
              if (dAng < -Math.PI) dAng += Math.PI * 2;
              if (Math.abs(dAng) > 0.018 && Math.abs(dAng) < 0.5) velAz += dAng * 0.6 * sens;
            }
            lastTwoHandDist = span;
            lastTwoHandAngle = angle;
            lastTwoHandMidX = midX;
            lastTwoHandMidY = midY;
            if (showCanvas) stepAndDrawVfx(ctx, now, w, h);
            setStatus('2H Zoom · Tilt · Namaste', '2 HANDS');
            return;
          }

          lastTwoHandDist = null;
          lastTwoHandAngle = null;
          lastTwoHandMidX = null;
          lastTwoHandMidY = null;
          wasHandsFarApart = false;

          // ── SINGLE-HAND ENGINE (#1–#40) ────────────────────────────────────
          const hand = hands[0];
          const a = analyzeHand(hand);
          const palmCenter = getPalmCenter(hand);
          const palmX = 1 - palmCenter.x;
          const palmY = palmCenter.y;
          const palmPx = palmX * w;
          const palmPy = palmY * h;

          const indexTip = hand[8];
          const thumbTip = hand[4];
          const pinchRatio = a.dTI;
          const isPinch = wasPinching ? pinchRatio < 0.5 : pinchRatio < 0.41;
          const isPinchEdge = isPinch && !wasPinching;

          const isOkSign = isPinch && a.middleExt && a.ringExt && a.pinkyExt;
          const isPinchMiddle = a.dTM < 0.4 && a.indexExt && a.ringExt && a.pinkyExt;
          const isPinchRing = a.dTR < 0.4 && a.indexExt && a.middleExt && a.pinkyExt;
          const isPinchPinky = a.dTP < 0.4 && a.indexExt && a.middleExt && a.ringExt;
          const isShaka = a.thumbOut && a.pinkyExt && !a.indexExt && !a.middleExt && !a.ringExt;
          const isPinkyOnly = !a.thumbOut && a.pinkyExt && !a.indexExt && !a.middleExt && !a.ringExt;
          const isRingOnly = !a.indexExt && !a.middleExt && a.ringExt && !a.pinkyExt;
          const isRock = a.indexExt && a.pinkyExt && !a.middleExt && !a.ringExt && !a.thumbOut && !isPinch;
          const isIly = a.indexExt && a.pinkyExt && a.thumbOut && !a.middleExt && !a.ringExt && !isPinch;
          const isMidRingPinky = !a.indexExt && a.middleExt && a.ringExt && a.pinkyExt;
          const isRingPinky = !a.indexExt && !a.middleExt && a.ringExt && a.pinkyExt;
          const isMidRing = !a.indexExt && a.middleExt && a.ringExt && !a.pinkyExt;
          const isIndexRing = a.indexExt && !a.middleExt && a.ringExt && !a.pinkyExt;
          const isPeaceThumb = a.isPeace && a.thumbOut;
          const isTripod = a.indexExt && a.middleExt && !a.ringExt && !a.pinkyExt && a.thumbOut && Math.abs(thumbTip.y - hand[5].y) < a.palmSize * 0.4;
          const isFingerGun = a.isL && hand[8].y < hand[5].y + a.palmSize * 0.15 && Math.abs(hand[8].x - hand[5].x) > a.palmSize * 0.65;
          const isThreeFingers = a.indexExt && a.middleExt && a.ringExt && !a.pinkyExt && !isPinch;
          const isPointing = a.indexExt && !a.middleExt && !a.ringExt && !a.pinkyExt && !a.thumbOut;
          const isClawHigh = a.isOpenPalm && palmY < 0.2;
          const isChopLow = a.isFour && palmY > 0.8;

          let accentColor = '#38bdf8';
          if (a.isPeace || isOkSign || isFingerGun) accentColor = '#fbbf24';
          else if (isThreeFingers || isMidRing) accentColor = '#22d3ee';
          else if (isRock || isPinchPinky) accentColor = '#c084fc';
          else if (isIly) accentColor = '#f472b6';
          else if (a.thumbUp || a.isFour || isRingOnly) accentColor = '#34d399';
          else if (a.thumbDown || a.isFist) accentColor = '#fb7185';
          else if (isShaka || isPinchMiddle) accentColor = '#f59e0b';

          drawFastHand(hand, accentColor);
          const tipPx = (1 - indexTip.x) * w;
          const tipPy = indexTip.y * h;
          if (showCanvas) {
            drawArcReticle(ctx, palmPx, palmPy, a.isOpenPalm ? 20 : 14, accentColor, reticleAngle);
            indexTrail.push({ x: tipPx, y: tipPy, t: now });
            drawTrail(ctx, indexTrail, now, accentColor, 180);
          }

          const poseChecks: Array<[boolean, string, () => string | void]> = [
            [isOkSign, 'ok-shloka', () => { actionsRef.current.onOpenDailyShloka?.(); return 'Aaj ka Shloka'; }],
            [isPinchMiddle, 'pinch-middle-vedas', () => { actionsRef.current.onSetLayer?.('vedas'); return 'Layer: Vedas'; }],
            [isPinchRing, 'pinch-ring-upanishads', () => { actionsRef.current.onSetLayer?.('upanishads'); return 'Layer: Upanishads'; }],
            [isPinchPinky, 'pinch-pinky-puranas', () => { actionsRef.current.onSetLayer?.('puranas'); return 'Layer: Puranas'; }],
            [isMidRingPinky, 'three-mid-itihasas', () => { actionsRef.current.onSetLayer?.('itihasas'); return 'Layer: Itihasas'; }],
            [isRingPinky, 'ring-pinky-granthas', () => { actionsRef.current.onSetLayer?.('granthas'); return 'Layer: Granthas'; }],
            [isIndexRing, 'index-ring-all', () => { actionsRef.current.onSetLayer?.('all'); return 'Layer: All Books'; }],
            [isShaka, 'shaka-ambient', () => (actionsRef.current.onToggleAmbient?.() ? 'Om Drone ON' : 'Om Drone OFF')],
            [isPinkyOnly, 'pinky-sound', () => (actionsRef.current.onToggleSound?.() ? 'Sound ON' : 'Sound Muted')],
            [isRingOnly, 'ring-only-saved', () => { actionsRef.current.onNavigateView?.('saved'); return 'Saved Shelf'; }],
            [isIly, 'ily-gods', () => { actionsRef.current.onNavigateView?.('gods'); return 'Gods Universe'; }],
            [isMidRing, 'middle-ring-library', () => { actionsRef.current.onNavigateView?.('canon'); return 'Scripture Library'; }],
            [isPeaceThumb, 'index-mid-thumb-compare', () => { actionsRef.current.onNavigateView?.('compare'); return 'Compare View'; }],
            [isRock, 'rock-layer', () => actionsRef.current.onCycleLayer?.()],
            [isFingerGun, 'finger-gun-story', () => { actionsRef.current.onOpenStoryVideo?.(); return 'Story Video'; }],
            [a.isL, 'l-shape-search', () => { actionsRef.current.onOpenSearch?.(); return 'Quick Jump Search'; }],
            [isTripod, 'tripod-top', () => { orbitHandleRef.current?.nudgeView('top'); return 'Top-Down View'; }],
            [a.isPeace, 'peace-scan', () => { actionsRef.current.onTriggerScan?.(); return 'Laser Scan Active'; }],
            [isThreeFingers, 'three-blueprint', () => { actionsRef.current.onToggleBlueprint?.(); return 'Blueprint Toggled'; }],
            [isClawHigh, 'claw-expand', () => { actionsRef.current.onExplodeChange(0.95); return 'Layers Expanded'; }],
            [isChopLow, 'flat-chop-collapse', () => { actionsRef.current.onExplodeChange(0.05); return 'Layers Compact'; }],
            [a.isFour, 'four-spin', () => { actionsRef.current.onToggleAutoRotate?.(); return 'Spin Toggled'; }],
            [a.thumbUp, 'thumbs-up', () => { actionsRef.current.onResetView?.(); return 'Orbit Reset'; }],
            [a.thumbDown, 'thumbs-down', () => (actionsRef.current.onGoBack?.() ? 'All Books Orbit' : (actionsRef.current.onResetView?.(), 'View Centered'))],
            [a.thumbLeft, 'thumb-left-prev', () => { orbitHandleRef.current?.nudgeView('left'); return 'Orbit Left'; }],
            [a.thumbRight, 'thumb-right-next', () => { orbitHandleRef.current?.nudgeView('right'); return 'Orbit Right'; }],
          ];

          for (const [cond, id, fn] of poseChecks) {
            if (cond && triggerHold(id, palmPx, palmPy, fn)) {
              updateCursorDom(false, 0, 0, null, 0, false, false);
              if (showCanvas) stepAndDrawVfx(ctx, now, w, h);
              wasPinching = isPinch;
              lastHandX = palmX;
              lastHandY = palmY;
              lastPalmSize = a.palmSize;
              return;
            }
          }
          holdGestureId = null;

          // Zero-render 60fps direct-DOM Air-Cursor
          const rawCx = Math.max(0, Math.min(window.innerWidth, (1 - indexTip.x) * window.innerWidth));
          const rawCy = Math.max(0, Math.min(window.innerHeight, indexTip.y * window.innerHeight));
          const moveDist = Math.hypot(rawCx - smoothCx, rawCy - smoothCy);
          const alpha = moveDist < 12 ? 0.22 : moveDist < 48 ? 0.42 : 0.7;
          smoothCx += (rawCx - smoothCx) * alpha;
          smoothCy += (rawCy - smoothCy) * alpha;

          const allowCursor = cursorEnabledRef.current && !a.isFist && !a.isOpenPalm;
          if (allowCursor && now - lastHoverTime > 64) {
            lastHoverTime = now;
            cachedHit = orbitHandleRef.current?.hoverAtScreen(smoothCx, smoothCy) ?? null;
          } else if (!allowCursor) {
            cachedHit = null;
          }

          if (cachedHit) {
            if (cachedHit.id !== hoverTargetId) {
              hoverTargetId = cachedHit.id;
              hoverStartTime = now;
            }
            const progress = Math.min(1, Math.max(0, (now - hoverStartTime) / 600));
            const canSelect = now - lastSelectTime > 850;
            if ((isPinchEdge || progress >= 1) && canSelect) {
              const selected = orbitHandleRef.current?.selectAtScreen(smoothCx, smoothCy);
              if (selected) {
                lastSelectTime = now;
                hoverStartTime = now;
                flashUntil = now + 400;
                actionsRef.current.onNodeSelected?.();
                fireInstantGesture(isPinchEdge ? 'pinch-click' : 'cursor-pulse', tipPx, tipPy, `Opened ${selected.title}`, 'gold');
                setStatus(selected.title, 'OPENED');
              }
            } else {
              setStatus(cachedHit.title, 'LOCKED');
            }
            updateCursorDom(true, smoothCx, smoothCy, cachedHit.title, progress, now < flashUntil, isPinch);
          } else if (isPointing && cursorEnabledRef.current) {
            hoverTargetId = null;
            updateCursorDom(true, smoothCx, smoothCy, null, 0, now < flashUntil, isPinch);
            setStatus('Aim at orb · Pinch/Hold', 'CURSOR');
          } else {
            hoverTargetId = null;
            updateCursorDom(false, 0, 0, null, 0, false, false);

            if (isPinch) {
              if (lastHandY !== null) {
                const dy = palmY - lastHandY;
                if (Math.abs(dy) > 0.003) velZoom = velZoom * 0.35 + (dy * 2.6 * sens) * 0.65;
              }
              if (lastPinchDist !== null) {
                const delta = pinchRatio - lastPinchDist;
                if (Math.abs(delta) > 0.025) velZoom += -delta * 0.48 * sens;
              }
              lastPinchDist = pinchRatio;
              setStatus('Pinch drag to zoom', 'ZOOM');
            } else if (a.isFist) {
              if (!pausedByFist) {
                pausedByFist = true;
                actionsRef.current.onSetAutoRotate(false);
                velAz = 0; velPol = 0;
                fireInstantGesture('fist-pause', palmPx, palmPy, 'Orbit Frozen', 'sky');
              }
              lastPinchDist = null;
              setStatus('Frozen', 'LOCK');
            } else {
              pausedByFist = false;
              lastPinchDist = null;

              if (lastHandX !== null && lastHandY !== null) {
                const dx = palmX - lastHandX;
                const dy = palmY - lastHandY;
                const speed = Math.hypot(dx, dy);
                if (speed > 0.003 && speed < 0.28) {
                  velAz = velAz * 0.36 + (-dx * 5.6 * sens) * 0.64;
                  velPol = velPol * 0.36 + (-dy * 3.1 * sens) * 0.64;

                  if (now - lastFlickTime > 650) {
                    if (Math.abs(dx) > 0.072 && Math.abs(dy) < 0.045) {
                      lastFlickTime = now;
                      velAz = (dx > 0 ? -1 : 1) * 0.26 * sens;
                      actionsRef.current.onGestureChime?.('layer');
                      fireInstantGesture(dx > 0 ? 'flick-left' : 'flick-right', palmPx, palmPy, dx > 0 ? 'Flick Left' : 'Flick Right', 'sky');
                    } else if (Math.abs(dy) > 0.075 && Math.abs(dx) < 0.045) {
                      lastFlickTime = now;
                      velPol = (dy > 0 ? -1 : 1) * 0.16 * sens;
                      actionsRef.current.onGestureChime?.('layer');
                      fireInstantGesture(dy < 0 ? 'flick-up' : 'flick-down', palmPx, palmPy, dy < 0 ? 'Flick Up' : 'Flick Down', 'gold');
                    }
                  }

                  if (Math.abs(dx) > 0.032) {
                    const dir = dx > 0 ? 1 : -1;
                    if (lastWaveDir !== 0 && dir !== lastWaveDir) {
                      waveFlips = now - lastWaveFlipTime < 450 ? waveFlips + 1 : 1;
                      lastWaveFlipTime = now;
                      if (waveFlips >= 4 && now - lastActionFire > 2200) {
                        waveFlips = 0;
                        lastActionFire = now;
                        actionsRef.current.onResetView?.();
                        fireInstantGesture('double-wave-reset', palmPx, palmPy, 'Wave Reset!', 'gold');
                      }
                    }
                    lastWaveDir = dir;
                  }
                }
              }

              if (lastPalmSize !== null && now - lastDepthFire > 450 && a.isOpenPalm) {
                const dSize = a.palmSize - lastPalmSize;
                if (dSize > 0.03) {
                  lastDepthFire = now;
                  velZoom -= 0.12 * sens;
                  fireInstantGesture('push-zoom-in', palmPx, palmPy, 'Push Zoom In', 'gold');
                } else if (dSize < -0.03) {
                  lastDepthFire = now;
                  velZoom += 0.12 * sens;
                  fireInstantGesture('pull-zoom-out', palmPx, palmPy, 'Pull Zoom Out', 'sky');
                }
              }

              swirlHistory.push({ x: palmX, y: palmY, t: now });
              while (swirlHistory.length > 0 && now - swirlHistory[0].t > 750) swirlHistory.shift();
              if (swirlHistory.length >= 10 && now - lastActionFire > 1500 && a.isOpenPalm) {
                let cx = 0; let cy = 0;
                for (const p of swirlHistory) { cx += p.x; cy += p.y; }
                cx /= swirlHistory.length; cy /= swirlHistory.length;
                let accum = 0;
                for (let i = 1; i < swirlHistory.length; i++) {
                  const a0 = Math.atan2(swirlHistory[i - 1].y - cy, swirlHistory[i - 1].x - cx);
                  const a1 = Math.atan2(swirlHistory[i].y - cy, swirlHistory[i].x - cx);
                  let da = a1 - a0;
                  if (da > Math.PI) da -= Math.PI * 2;
                  if (da < -Math.PI) da += Math.PI * 2;
                  accum += da;
                }
                if (Math.abs(accum) > Math.PI * 1.65) {
                  lastActionFire = now;
                  swirlHistory.length = 0;
                  velAz = (accum > 0 ? 1 : -1) * 0.28 * sens;
                  actionsRef.current.onGestureChime?.('open');
                  fireInstantGesture('swirl-cw', palmPx, palmPy, accum > 0 ? 'Vortex CW!' : 'Vortex CCW!', 'gold');
                }
              }

              if (a.isOpenPalm) {
                const mappedExplode = Math.max(0, Math.min(1, 1 - (palmY - 0.18) / 0.62));
                if (Math.abs(mappedExplode - lastExplodeVal) > 0.028) {
                  lastExplodeVal = mappedExplode;
                  actionsRef.current.onExplodeChange(Number(mappedExplode.toFixed(2)));
                }
                setStatus('Orbit · Flick · Swirl', 'ORBIT');
              } else {
                setStatus('52 gestures ready', 'ACTIVE');
              }
            }
          }

          if (showCanvas) stepAndDrawVfx(ctx, now, w, h);
          wasPinching = isPinch;
          lastHandX = palmX;
          lastHandY = palmY;
          lastPalmSize = a.palmSize;
        };

        rafId = window.requestAnimationFrame(loop);
      } catch (err) {
        if (cancelled) return;
        setErrorInfo(classifyCameraError(err));
        setMode('error');
        setStatus('Camera blocked / unavailable', 'PAD READY');
      }
    };

    void startCameraAndTracker();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(toastTimer);
      try { handLandmarker?.close(); } catch { /* ignore */ }
      if (stream) stream.getTracks().forEach((track) => track.stop());
      setToast(null);
      updateCursorDom(false, 0, 0, null, 0, false, false);
    };
  }, [active, inputSource, perfMode, selectedDeviceId, retrySeq, orbitHandleRef]);

  if (!active) return null;

  const padActions: Array<{ label: string; run: () => void }> = [
    { label: 'Scan', run: () => { actionsRef.current.onTriggerScan?.(); actionsRef.current.onGestureChime?.('open'); } },
    { label: 'Grid', run: () => { actionsRef.current.onToggleBlueprint?.(); actionsRef.current.onGestureChime?.('layer'); } },
    { label: 'Layer', run: () => { actionsRef.current.onCycleLayer?.(); actionsRef.current.onGestureChime?.('layer'); } },
    { label: 'Spin', run: () => { actionsRef.current.onToggleAutoRotate?.(); } },
    { label: 'Zoom+', run: () => orbitHandleRef.current?.zoomBy(0.84) },
    { label: 'Zoom-', run: () => orbitHandleRef.current?.zoomBy(1.2) },
    { label: 'Story', run: () => actionsRef.current.onOpenStoryVideo?.() },
    { label: 'Reset', run: () => { actionsRef.current.onResetView?.(); actionsRef.current.onGestureChime?.('layer'); } },
  ];

  return (
    <>
      {/* Zero-React-render 60fps Air-Cursor (moved directly via translate3d ref!) */}
      <div
        ref={cursorWrapRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-50 will-change-transform"
        style={{ opacity: 0, transition: 'opacity 120ms ease' }}
      >
        <div className="relative flex h-16 w-16 items-center justify-center">
          <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
            <circle
              ref={cursorOuterRef}
              cx="32"
              cy="32"
              r={RING_RADIUS}
              stroke="#38bdf8"
              strokeWidth="1.4"
              strokeOpacity="0.6"
              fill="none"
            />
            <circle
              ref={dwellCircleRef}
              cx="32"
              cy="32"
              r={RING_RADIUS}
              stroke="#fbbf24"
              strokeWidth="3.2"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE}
              strokeLinecap="round"
              fill="none"
              style={{ opacity: 0 }}
            />
          </svg>
          <span
            ref={cursorDotRef}
            className="absolute h-2.5 w-2.5 rounded-full bg-sky-300 shadow-[0_0_12px_#38bdf8] transition-transform duration-100"
          />
        </div>
        <div
          ref={cursorLabelRef}
          style={{ display: 'none' }}
          className="holo-panel-surface mt-0.5 whitespace-nowrap border border-amber-400/75 px-2.5 py-1 text-center text-[11px] font-medium text-amber-100"
        >
          <span ref={cursorTextRef} />
          <span className="ml-1.5 text-[10px] text-sky-300">Pinch/Hold</span>
        </div>
      </div>

      <div
        className={`holo-fade-up holo-panel-surface fixed z-30 overflow-hidden border border-sky-400/45 transition-[left,right,bottom,width] duration-200 ${
          minimized ? 'w-56' : showGuide ? 'w-72 sm:w-80' : 'w-64 sm:w-72'
        } ${
          shiftLeft
            ? 'bottom-44 left-3 sm:bottom-24 sm:left-5'
            : 'bottom-28 right-3 sm:bottom-6 sm:right-5'
        }`}
      >
        {/* Header toolbar */}
        <div className="flex items-center justify-between gap-1 border-b border-slate-800/90 px-2.5 py-1.5">
          <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-sky-100">
            {inputSource === 'pad' ? (
              <Move className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            ) : (
              <Hand className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            )}
            <span className="truncate">{inputSource === 'pad' ? 'Virtual Pad' : 'Hand Cam'}</span>
            {inputSource === 'camera' && mode === 'hand-landmarks' && handCount > 0 && (
              <span className="font-mono-tabular text-[10px] font-normal text-emerald-300">
                {handCount}H
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-0.5">
            {/* Instant Camera <-> Virtual Pad Switch */}
            <button
              type="button"
              onClick={() => {
                if (inputSource === 'camera') setInputSource('pad');
                else triggerRetryCamera();
              }}
              title={inputSource === 'camera' ? 'Switch to Virtual Hand Pad (no camera needed)' : 'Switch to live Webcam'}
              className="border border-slate-700/80 px-1.5 py-0.5 text-[9px] font-medium text-sky-200 transition-colors hover:border-amber-400/70 hover:text-amber-200"
            >
              {inputSource === 'camera' ? 'Pad' : 'Cam'}
            </button>

            {/* Smooth (1H) vs Pro (2H) performance toggle */}
            {inputSource === 'camera' && !minimized && (
              <button
                type="button"
                onClick={() => setPerfMode((p) => (p === 'smooth' ? 'pro' : 'smooth'))}
                title={perfMode === 'smooth' ? 'Fast 1-Hand mode (zero lag). Tap for 2-Hand Pro.' : '2-Hand Pro mode. Tap for ultra-fast 1-Hand mode.'}
                className={`border px-1.5 py-0.5 text-[9px] font-medium transition-colors ${
                  perfMode === 'pro'
                    ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                    : 'border-emerald-400/50 bg-emerald-500/10 text-emerald-200'
                }`}
              >
                {perfMode === 'pro' ? '2H' : '1H'}
              </button>
            )}

            {inputSource === 'camera' && mode === 'hand-landmarks' && (
              <button
                type="button"
                onClick={() => setCursorEnabled((v) => !v)}
                aria-label="Toggle air cursor"
                title={cursorEnabled ? 'Air-Cursor ON' : 'Air-Cursor OFF'}
                className={`flex h-6 w-6 items-center justify-center transition-colors ${
                  cursorEnabled ? 'text-amber-300' : 'text-slate-500 hover:text-slate-200'
                }`}
              >
                <Crosshair className="h-3.5 w-3.5" />
              </button>
            )}

            {!minimized && (
              <button
                type="button"
                onClick={() => setShowGuide((v) => !v)}
                aria-label="Toggle 52-gesture guide"
                title="All 52 gestures"
                className={`flex h-6 w-6 items-center justify-center transition-colors ${
                  showGuide ? 'text-amber-300' : 'text-slate-400 hover:text-amber-200'
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setMinimized((v) => !v)}
              aria-label={minimized ? 'Expand' : 'Minimize'}
              className="flex h-6 w-6 items-center justify-center text-slate-400 hover:text-sky-200"
            >
              {minimized ? <Maximize2 className="h-3 w-3" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Hand Cam"
              className="flex h-6 w-6 items-center justify-center text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* ── MODE A: VIRTUAL HAND PAD (NO CAMERA NEEDED — 0% LAG!) ── */}
        {inputSource === 'pad' && !minimized && (
          <div className="bg-[#030712]">
            <div className="relative aspect-[4/3] w-full touch-none select-none">
              <canvas
                ref={padCanvasRef}
                width={240}
                height={180}
                onPointerDown={(e) => {
                  padDraggingRef.current = true;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 240;
                  const y = ((e.clientY - rect.top) / rect.height) * 180;
                  padLastRef.current = { x, y };
                  padCursorRef.current = { x, y, active: true };
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 240;
                  const y = ((e.clientY - rect.top) / rect.height) * 180;
                  padCursorRef.current.x = x;
                  padCursorRef.current.y = y;
                  if (padDraggingRef.current && padLastRef.current) {
                    const dx = (x - padLastRef.current.x) / 240;
                    const dy = (y - padLastRef.current.y) / 180;
                    const sens = SENSITIVITY_MULT[sensitivityRef.current];
                    padVelRef.current.az = padVelRef.current.az * 0.35 + (-dx * 5.2 * sens) * 0.65;
                    padVelRef.current.pol = padVelRef.current.pol * 0.35 + (-dy * 3.0 * sens) * 0.65;
                    padLastRef.current = { x, y };
                  }
                }}
                onPointerUp={() => {
                  padDraggingRef.current = false;
                  padLastRef.current = null;
                  padCursorRef.current.active = false;
                }}
                onDoubleClick={() => {
                  actionsRef.current.onTriggerScan?.();
                  actionsRef.current.onGestureChime?.('open');
                }}
                onWheel={(e) => {
                  e.preventDefault();
                  orbitHandleRef.current?.zoomBy(e.deltaY > 0 ? 1.12 : 0.89);
                }}
                className="h-full w-full cursor-grab active:cursor-grabbing"
              />
              <div className="pointer-events-none absolute bottom-2 left-2 text-[9px] text-sky-300/80">
                Drag: Orbit · Scroll: Zoom · Dbl-tap: Scan
              </div>
            </div>
            <div className="grid grid-cols-4 gap-1 border-t border-slate-800 p-1.5">
              {padActions.map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={btn.run}
                  className="border border-slate-800 bg-[#081224] py-1 text-[10px] font-medium text-slate-200 transition-colors hover:border-amber-400/60 hover:text-amber-200 active:scale-[0.96]"
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── MODE B: LIVE CAMERA (kept mounted when minimized!) ── */}
        {inputSource === 'camera' && (
          <div className={`relative w-full bg-[#02050c] ${minimized ? 'h-0 overflow-hidden' : 'aspect-[4/3]'}`}>
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full -scale-x-100 object-cover opacity-72"
            />
            <canvas
              ref={overlayRef}
              width={240}
              height={180}
              className="pointer-events-none absolute inset-0 h-full w-full"
            />

            {activeBadge && mode !== 'loading' && mode !== 'error' && (
              <div className="font-mono-tabular pointer-events-none absolute bottom-2 left-2 bg-[#040914]/88 px-1.5 py-0.5 text-[9px] font-medium tracking-wider text-sky-200">
                {activeBadge}
              </div>
            )}

            {toast && (
              <div
                className={`pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 whitespace-nowrap border bg-[#040914]/95 px-2.5 py-0.5 text-[10px] font-semibold ${
                  toast.tone === 'gold'
                    ? 'border-amber-400/80 text-amber-200'
                    : toast.tone === 'sky'
                      ? 'border-sky-400/80 text-sky-200'
                      : 'border-emerald-400/80 text-emerald-200'
                }`}
              >
                {toast.text}
              </div>
            )}

            {mode === 'loading' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[#040914]/90 px-3 text-center text-[11px] text-sky-200">
                <Loader2 className="h-5 w-5 animate-spin text-amber-300" />
                <span>{gestureLabel}</span>
                <button
                  type="button"
                  onClick={() => setInputSource('pad')}
                  className="mt-1 border border-slate-700 bg-[#081224] px-2.5 py-1 text-[10px] text-amber-200 hover:border-amber-400/60"
                >
                  Use Virtual Pad Instead
                </button>
              </div>
            )}

            {/* Complete Camera Permission Recovery Hub */}
            {mode === 'error' && errorInfo && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#040914]/96 p-3 text-center">
                <CameraOff className="h-5 w-5 text-amber-300" />
                <p className="text-[11px] font-semibold text-white">{errorInfo.msg}</p>
                <p className="text-[10px] leading-snug text-slate-300">{errorInfo.tip}</p>
                <div className="mt-0.5 flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={triggerRetryCamera}
                    className="inline-flex items-center gap-1 bg-amber-400 px-2.5 py-1 text-[10px] font-semibold text-[#050811] hover:bg-amber-300"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Allow / Retry</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyUrl}
                    className="inline-flex items-center gap-1 border border-sky-400/60 bg-[#081224] px-2 py-1 text-[10px] font-medium text-sky-200 hover:border-sky-300"
                  >
                    {copiedUrl ? <Check className="h-3 w-3 text-emerald-300" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedUrl ? 'Copied!' : 'Copy Link'}</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setInputSource('pad')}
                  className="inline-flex items-center gap-1 border border-emerald-400/60 bg-emerald-500/15 px-3 py-1 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                >
                  <Move className="h-3 w-3" />
                  <span>Use Virtual Hand Pad</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Camera selector dropdown (shown if multiple cameras exist) */}
        {inputSource === 'camera' && devices.length > 1 && !minimized && mode !== 'error' && (
          <div className="flex items-center gap-1.5 border-t border-slate-800/80 px-2.5 py-1 text-[10px]">
            <Camera className="h-3 w-3 shrink-0 text-sky-300" />
            <select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              aria-label="Select camera device"
              className="min-w-0 flex-1 bg-[#081224] px-1.5 py-0.5 text-[10px] text-slate-200 focus:outline-none"
            >
              <option value="">Default Camera</option>
              {devices.map((d) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Categorized 52-Gesture Library */}
        {showGuide && !minimized && (
          <div className="border-t border-slate-800 bg-[#060f20] px-2.5 py-2 text-[10px] text-slate-300">
            <div className="holo-scroll mb-1.5 flex items-center gap-1 overflow-x-auto pb-0.5">
              {(['All', ...GESTURE_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGuideCat(cat)}
                  className={`shrink-0 whitespace-nowrap px-1.5 py-0.5 text-[9px] font-medium transition-colors ${
                    guideCat === cat
                      ? 'bg-amber-400/20 text-amber-200'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {cat === 'All' ? `All (${HAND_GESTURE_CATALOG.length})` : cat}
                </button>
              ))}
            </div>
            <div className="holo-scroll max-h-36 space-y-1 overflow-y-auto pr-1">
              {filteredGestures.map((g) => {
                const isLast = lastTriggeredId === g.id;
                return (
                  <div
                    key={g.id}
                    className={`flex items-baseline justify-between gap-2 border-b border-slate-800/70 pb-1 last:border-b-0 ${
                      isLast ? 'text-amber-200' : 'text-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="font-mono-tabular mr-1 text-[9px]" style={{ color: g.color }}>
                        {g.code}.
                      </span>
                      <span className="font-medium">{g.name}</span>
                      <span className="ml-1 text-[9px] text-slate-500">{g.pose}</span>
                    </div>
                    <span className="shrink-0 text-[9px] text-sky-300/90">{g.action}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer status + Sensitivity */}
        <div className="border-t border-slate-800/90 px-2.5 py-1.5 text-[10px] leading-tight text-slate-300">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-medium text-amber-200">
              {inputSource === 'pad' ? 'Smooth pad · No camera lag' : gestureLabel}
            </span>
            {!minimized && (
              <div className="flex shrink-0 items-center border border-slate-800">
                {(['low', 'med', 'high'] as SensitivityLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSensitivity(lvl)}
                    title={`${lvl} sensitivity`}
                    className={`px-1.5 py-0.5 text-[9px] uppercase transition-colors ${
                      sensitivity === lvl
                        ? 'bg-sky-500/30 font-semibold text-sky-100'
                        : 'text-slate-500 hover:text-slate-200'
                    }`}
                  >
                    {lvl[0]}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
