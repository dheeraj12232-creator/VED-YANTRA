import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CameraOff,
  ChevronDown,
  Crosshair,
  Hand,
  HelpCircle,
  Loader2,
  Maximize2,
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

interface AirCursorState {
  visible: boolean;
  x: number;
  y: number;
  hoveredTitle: string | null;
  dwellProgress: number;
  flash: boolean;
  pinching: boolean;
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

const HOLD_MS = 380;
const ACTION_COOLDOWN_MS = 1200;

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
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.88;
  for (let i = 0; i < 3; i++) {
    const start = (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, start + Math.PI * 0.42);
    ctx.stroke();
  }
  ctx.rotate(-angle * 2.1);
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.58;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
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
  const segs = 8;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawPass = (width: number, passAlpha: number, stroke: string) => {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.globalAlpha = passAlpha * alpha;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const jitter = (Math.random() - 0.5) * 14;
      const nx = x1 + (x2 - x1) * t + jitter;
      const ny = y1 + (y2 - y1) * t + (Math.random() - 0.5) * 14;
      ctx.lineTo(nx, ny);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  drawPass(5, 0.25, color);
  drawPass(1.8, 0.95, '#ffffff');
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
      ctx.rotate(t * Math.PI * 0.9);
      ctx.globalAlpha = inv * 0.92;
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 1.6;
      const r = 12 + t * 52;
      for (let k = 0; k < 2; k++) {
        ctx.save();
        ctx.rotate((k * Math.PI) / 4);
        ctx.strokeRect(-r * 0.6, -r * 0.6, r * 1.2, r * 1.2);
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'lotus': {
      ctx.translate(ef.x, ef.y);
      ctx.rotate(t * 0.8);
      ctx.globalAlpha = inv * 0.9;
      ctx.strokeStyle = ef.color;
      ctx.fillStyle = ef.color;
      const petals = 8;
      const rad = 10 + t * 44;
      for (let i = 0; i < petals; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / petals);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(rad * 0.38, -rad * 0.48, 0, -rad);
        ctx.quadraticCurveTo(-rad * 0.38, -rad * 0.48, 0, 0);
        ctx.globalAlpha = inv * 0.2;
        ctx.fill();
        ctx.globalAlpha = inv * 0.92;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
      break;
    }
    case 'vortex': {
      ctx.translate(ef.x, ef.y);
      ctx.rotate(t * Math.PI * 2.8);
      ctx.globalAlpha = inv * 0.9;
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 2;
      for (let arm = 0; arm < 3; arm++) {
        ctx.save();
        ctx.rotate((arm * Math.PI * 2) / 3);
        ctx.beginPath();
        for (let s = 0; s <= 18; s++) {
          const a = s * 0.24;
          const sr = 4 + s * 2.2 * (0.45 + t * 0.7);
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
      const grad = ctx.createLinearGradient(0, sy - 16, 0, sy + 16);
      grad.addColorStop(0, 'transparent');
      grad.addColorStop(0.5, ef.color);
      grad.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.75 * Math.sin(t * Math.PI);
      ctx.fillStyle = grad;
      ctx.fillRect(0, sy - 16, w, 32);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(w, sy);
      ctx.stroke();
      break;
    }
    case 'nova': {
      ctx.translate(ef.x, ef.y);
      ctx.globalAlpha = inv * 0.95;
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 2;
      const rays = 12;
      for (let i = 0; i < rays; i++) {
        const a = (i * Math.PI * 2) / rays + t * 0.6;
        const r0 = 8 + t * 20;
        const r1 = 22 + t * 56;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 10 + t * 48, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'portal': {
      ctx.translate(ef.x, ef.y);
      ctx.globalAlpha = inv * 0.92;
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([7, 5]);
      ctx.rotate(t * Math.PI * 2);
      ctx.beginPath();
      ctx.arc(0, 0, 14 + t * 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(-t * Math.PI * 4);
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, 10 + t * 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'lightning': {
      if (ef.x2 !== undefined && ef.y2 !== undefined) {
        drawLightningBolt(ctx, ef.x, ef.y, ef.x2, ef.y2, ef.color, inv);
      } else {
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + t * 3;
          drawLightningBolt(
            ctx,
            ef.x,
            ef.y,
            ef.x + Math.cos(a) * (24 + t * 36),
            ef.y + Math.sin(a) * (24 + t * 36),
            ef.color,
            inv
          );
        }
      }
      break;
    }
    case 'shockwave':
    case 'burst':
    case 'reticle':
    default: {
      ctx.strokeStyle = ef.color;
      ctx.globalAlpha = inv * 0.92;
      ctx.lineWidth = 2.6 * (1 - t * 0.55);
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, 10 + t * 48, 0, Math.PI * 2);
      ctx.stroke();
      if (ef.kind === 'shockwave') {
        ctx.globalAlpha = inv * 0.5;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ef.x, ef.y, 4 + t * 32, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
  }

  // Rising floating gesture name burst
  if (ef.label) {
    ctx.setLineDash([]);
    ctx.globalAlpha = inv;
    ctx.font = '600 10px Outfit, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#040914';
    ctx.fillText(ef.label, ef.x + 1, ef.y - 18 - t * 24 + 1);
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(ef.label, ef.x, ef.y - 18 - t * 24);
  }
  ctx.restore();
  return true;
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

  // Always keep latest callbacks without restarting camera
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

  const [mode, setMode] = useState<TrackingMode>('loading');
  const [gestureLabel, setGestureLabel] = useState<string>('Starting camera...');
  const [activeBadge, setActiveBadge] = useState<string>('');
  const [handCount, setHandCount] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [minimized, setMinimized] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [guideCat, setGuideCat] = useState<GestureCategory | 'All'>('All');
  const [lastTriggeredId, setLastTriggeredId] = useState<string | null>(null);
  const [sensitivity, setSensitivity] = useState<SensitivityLevel>('med');
  const [cursorEnabled, setCursorEnabled] = useState(true);
  const [toast, setToast] = useState<{ text: string; tone: 'gold' | 'sky' | 'emerald' } | null>(null);
  const sensitivityRef = useRef<SensitivityLevel>('med');
  const cursorEnabledRef = useRef(true);
  const [airCursor, setAirCursor] = useState<AirCursorState>({
    visible: false,
    x: 0,
    y: 0,
    hoveredTitle: null,
    dwellProgress: 0,
    flash: false,
    pinching: false,
  });

  useEffect(() => { sensitivityRef.current = sensitivity; }, [sensitivity]);
  useEffect(() => { cursorEnabledRef.current = cursorEnabled; }, [cursorEnabled]);

  const filteredGestures = useMemo(() => {
    if (guideCat === 'All') return HAND_GESTURE_CATALOG;
    return HAND_GESTURE_CATALOG.filter((g) => g.category === guideCat);
  }, [guideCat]);

  useEffect(() => {
    if (!active) return;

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
    setErrorMsg(null);
    setGestureLabel('Starting camera...');
    setActiveBadge('');
    setHandCount(0);

    // Physics inertia & tracking state
    let lastHandX: number | null = null;
    let lastHandY: number | null = null;
    let lastPalmSize: number | null = null;
    let lastPinchDist: number | null = null;
    let lastVideoTime = -1;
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
    let lastCursorEmit = 0;
    let cursorVisibleNow = false;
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

    // Swirl circular orbit detection buffer
    const swirlHistory: Array<{ x: number; y: number; t: number }> = [];
    // Wave side-to-side reversal detector
    let lastWaveDir = 0;
    let waveFlips = 0;
    let lastWaveFlipTime = 0;

    // Velocity inertia (silky Iron-Man hologram glide)
    let velAz = 0;
    let velPol = 0;
    let velZoom = 0;
    let reticleAngle = 0;

    // VFX buffers (zero DOM churn — pure 60fps canvas!)
    const tipTrails: TrailPoint[][] = [[], [], [], [], []];
    const motionTrail: TrailPoint[] = [];
    const particles: Particle[] = [];
    const vfxList: VfxEffect[] = [];

    const spawnParticles = (x: number, y: number, color: string, count = 16) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 1.1 + Math.random() * 2.8;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          life: 0,
          maxLife: 24 + Math.random() * 20,
          color: i % 3 === 0 ? '#ffffff' : color,
          size: 1.5 + Math.random() * 2.1,
        });
      }
      if (particles.length > 140) particles.splice(0, particles.length - 140);
    };

    const spawnVfx = (
      kind: GestureVfx,
      x: number,
      y: number,
      color: string,
      opts?: { label?: string; duration?: number; x2?: number; y2?: number; burst?: boolean }
    ) => {
      vfxList.push({
        kind,
        x,
        y,
        start: performance.now(),
        duration: opts?.duration ?? 760,
        color,
        x2: opts?.x2,
        y2: opts?.y2,
        label: opts?.label,
      });
      if (vfxList.length > 12) vfxList.shift();
      if (opts?.burst !== false && kind !== 'scanline') {
        spawnParticles(x, y, color, kind === 'nova' || kind === 'lotus' ? 24 : 14);
      }
    };

    const stepAndDrawVfx = (ctx: CanvasRenderingContext2D, now: number, w: number, h: number) => {
      for (let i = vfxList.length - 1; i >= 0; i--) {
        if (!renderVfxEffect(ctx, vfxList[i], now, w, h)) {
          vfxList.splice(i, 1);
        }
      }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.life++;
        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }
        const a = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = a * 0.9;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a + 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const drawTrail = (ctx: CanvasRenderingContext2D, pts: TrailPoint[], now: number, color: string, maxAge = 260) => {
      while (pts.length > 0 && now - pts[0].t > maxAge) pts.shift();
      if (pts.length < 2) return;
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const life = Math.max(0, 1 - (now - p1.t) / maxAge);
        ctx.strokeStyle = color;
        ctx.globalAlpha = life * 0.65;
        ctx.lineWidth = 0.8 + life * 2.5;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    };

    const showToast = (text: string, tone: 'gold' | 'sky' | 'emerald' = 'emerald') => {
      setToast({ text, tone });
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => setToast(null), 1350);
    };

    const emitCursor = (next: AirCursorState, force = false) => {
      const now = performance.now();
      if (!force && now - lastCursorEmit < 22) return;
      lastCursorEmit = now;
      cursorVisibleNow = next.visible;
      setAirCursor(next);
    };

    const setStatus = (label: string, badge = '') => {
      const now = performance.now();
      if ((label !== lastLabel || badge !== lastBadge) && now - lastLabelTime > 120) {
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
      const color = spec?.color ?? '#38bdf8';
      const vfx = spec?.vfx ?? 'shockwave';
      const label = spec ? `#${spec.code} ${spec.name}` : toastText;
      spawnVfx(vfx, px, py, color, { label, x2, y2 });
      setLastTriggeredId(id);
      if (toastText) showToast(toastText, tone);
    };

    const stepInertia = () => {
      if (Math.abs(velAz) > 0.0004 || Math.abs(velPol) > 0.0004) {
        orbitHandleRef.current?.rotateBy(velAz, velPol);
        velAz *= 0.87;
        velPol *= 0.85;
      } else {
        velAz = 0;
        velPol = 0;
      }
      if (Math.abs(velZoom) > 0.0004) {
        orbitHandleRef.current?.zoomBy(Math.max(0.92, Math.min(1.08, 1 + velZoom)));
        velZoom *= 0.82;
      } else {
        velZoom = 0;
      }
    };

    // Offline motion-glide fallback (works 100% offline with zero downloads)
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 64;
    sampleCanvas.height = 48;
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
      h: number
    ) => {
      if (!sampleCtx) return;
      const now = performance.now();
      const sens = SENSITIVITY_MULT[sensitivityRef.current];
      reticleAngle += 0.045;

      sampleCtx.save();
      sampleCtx.scale(-1, 1);
      sampleCtx.drawImage(video, -64, 0, 64, 48);
      sampleCtx.restore();

      const data = sampleCtx.getImageData(0, 0, 64, 48).data;
      const curLuma = new Uint8Array(64 * 48);
      let sumX = 0;
      let sumY = 0;
      let count = 0;

      for (let y = 0; y < 48; y++) {
        for (let x = 0; x < 64; x++) {
          const idx = y * 64 + x;
          const p = idx * 4;
          const l = (data[p] * 3 + data[p + 1] * 4 + data[p + 2]) >> 3;
          curLuma[idx] = l;
          if (prevLuma && Math.abs(l - prevLuma[idx]) > 26) {
            sumX += x;
            sumY += y;
            count++;
          }
        }
      }
      prevLuma = curLuma;

      ctx.clearRect(0, 0, w, h);
      if (count > 18) {
        const nx = sumX / count / 64;
        const ny = sumY / count / 48;
        smoothMx += (nx - smoothMx) * 0.38;
        smoothMy += (ny - smoothMy) * 0.38;

        const rx = smoothMx * w;
        const ry = smoothMy * h;

        if (lastMotionX !== null && lastMotionY !== null) {
          const dx = smoothMx - lastMotionX;
          const dy = smoothMy - lastMotionY;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.005 && dist < 0.24) {
            velAz = velAz * 0.45 + (-dx * 5.4 * sens) * 0.55;
            velPol = velPol * 0.45 + (-dy * 3.0 * sens) * 0.55;
            if (Math.abs(dx) > 0.075 && now - lastFlickTime > 900) {
              lastFlickTime = now;
              fireInstantGesture(dx > 0 ? 'flick-left' : 'flick-right', rx, ry, dx > 0 ? 'Spin Left' : 'Spin Right');
            }
          }
        }
        lastMotionX = smoothMx;
        lastMotionY = smoothMy;

        motionTrail.push({ x: rx, y: ry, t: now });
        drawTrail(ctx, motionTrail, now, '#38bdf8', 320);
        drawArcReticle(ctx, rx, ry, 20, '#38bdf8', reticleAngle);
        setStatus('Motion glide active', 'MOTION');
      } else {
        lastMotionX = null;
        lastMotionY = null;
        drawTrail(ctx, motionTrail, now, '#38bdf8', 320);
        setStatus('Wave hand to spin orbit', 'READY');
      }
      stepAndDrawVfx(ctx, now, w, h);
      stepInertia();
    };

    const startCameraAndTracker = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera is not supported in this browser.');
        }

        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 320 },
            height: { ideal: 240 },
          },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        setGestureLabel('Loading 52-gesture tracker...');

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
            numHands: 2,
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
          setStatus('52 gestures ready · Show hand', '52 PRO');
        } else {
          setMode('motion-fallback');
          setStatus('Offline motion glide ready', 'MOTION');
        }

        const loop = () => {
          if (cancelled) return;
          rafId = window.requestAnimationFrame(loop);

          const v = videoRef.current;
          const ov = overlayRef.current;
          if (!v || !ov || v.readyState < 2) return;
          const ctx = ov.getContext('2d');
          if (!ctx) return;

          const w = ov.width;
          const h = ov.height;

          if (!handLandmarker || fallbackForced) {
            drawMotionFallback(v, ctx, w, h);
            return;
          }

          // Smooth physics glide every single frame
          stepInertia();

          if (v.currentTime === lastVideoTime) return;
          lastVideoTime = v.currentTime;

          const now = performance.now();
          reticleAngle += 0.048;

          let results: { landmarks?: LandmarkPoint[][] } | null = null;
          try {
            results = handLandmarker.detectForVideo(v, now);
          } catch {
            fallbackForced = true;
            try { handLandmarker.close(); } catch { /* ignore */ }
            handLandmarker = null;
            setMode('motion-fallback');
            setStatus('Switched to motion glide', 'MOTION');
            drawMotionFallback(v, ctx, w, h);
            return;
          }

          ctx.clearRect(0, 0, w, h);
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
            holdGestureId = null;
            wasPinching = false;
            wasHandsFarApart = false;
            if (cursorVisibleNow) {
              emitCursor({ visible: false, x: smoothCx, y: smoothCy, hoveredTitle: null, dwellProgress: 0, flash: false, pinching: false }, true);
            }
            tipTrails.forEach((tr, i) => drawTrail(ctx, tr, now, TIP_COLORS[i], 220));
            stepAndDrawVfx(ctx, now, w, h);
            setStatus('Show 1 or 2 hands', 'STANDBY');
            return;
          }

          const drawGlowingHand = (hPoints: LandmarkPoint[], strokeColor: string, tipOverride?: string) => {
            ctx.save();
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = 4.5;
            ctx.globalAlpha = 0.22;
            ctx.lineCap = 'round';
            ctx.beginPath();
            for (const [a, b] of HAND_CONNECTIONS) {
              const pa = hPoints[a];
              const pb = hPoints[b];
              ctx.moveTo((1 - pa.x) * w, pa.y * h);
              ctx.lineTo((1 - pb.x) * w, pb.y * h);
            }
            ctx.stroke();

            ctx.lineWidth = 1.6;
            ctx.globalAlpha = 0.94;
            ctx.stroke();
            ctx.restore();

            for (let i = 0; i < hPoints.length; i++) {
              const p = hPoints[i];
              const tipIdx = FINGERTIP_INDICES.indexOf(i);
              const isTip = tipIdx !== -1;
              const px = (1 - p.x) * w;
              const py = p.y * h;
              const dotColor = isTip ? (tipOverride || TIP_COLORS[tipIdx]) : strokeColor;
              ctx.fillStyle = dotColor;
              ctx.beginPath();
              ctx.arc(px, py, isTip ? 3.4 : 1.6, 0, Math.PI * 2);
              ctx.fill();
              if (isTip) {
                ctx.save();
                ctx.strokeStyle = dotColor;
                ctx.globalAlpha = 0.45;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.arc(px, py, 6, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }
            }
          };

          const sens = SENSITIVITY_MULT[sensitivityRef.current];
          const hideCursorIfVisible = () => {
            if (cursorVisibleNow) {
              emitCursor({ visible: false, x: smoothCx, y: smoothCy, hoveredTitle: null, dwellProgress: 0, flash: false, pinching: false }, true);
            }
          };

          const triggerHold = (
            id: string,
            px: number,
            py: number,
            run: () => string | void
          ) => {
            const spec = GESTURE_BY_ID[id];
            if (!spec) return false;
            if (holdGestureId !== id) {
              holdGestureId = id;
              holdGestureStart = now;
            }
            const progress = Math.min(1, (now - holdGestureStart) / HOLD_MS);

            // Animated radial palm charge ring
            ctx.save();
            ctx.strokeStyle = spec.color;
            ctx.lineWidth = 3.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(px, py, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
            ctx.stroke();
            ctx.restore();

            if (now - holdGestureStart >= HOLD_MS && now - lastActionFire > ACTION_COOLDOWN_MS) {
              lastActionFire = now;
              holdGestureId = null;
              const customMsg = run();
              const msg = typeof customMsg === 'string' && customMsg ? customMsg : spec.name;
              actionsRef.current.onGestureChime?.(spec.category === 'Layers' ? 'layer' : 'open');
              fireInstantGesture(id, px, py, msg, spec.category === 'Navigation' ? 'sky' : 'emerald');
              setStatus(msg, `#${spec.code}`);
            } else {
              setStatus(`${spec.name}`, `${Math.round(progress * 100)}%`);
            }
            return true;
          };

          // Helper to analyze a hand's finger pose cleanly (scale-invariant)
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
            const thumbToIdxMcp = Math.hypot(thumbTip.x - hPoints[5].x, thumbTip.y - hPoints[5].y);
            const thumbToMidMcp = Math.hypot(thumbTip.x - hPoints[9].x, thumbTip.y - hPoints[9].y);
            const thumbOut = Math.min(thumbToIdxMcp, thumbToMidMcp) > palmSize * 0.56;

            const dTI = Math.hypot(thumbTip.x - hPoints[8].x, thumbTip.y - hPoints[8].y) / palmSize;
            const dTM = Math.hypot(thumbTip.x - hPoints[12].x, thumbTip.y - hPoints[12].y) / palmSize;
            const dTR = Math.hypot(thumbTip.x - hPoints[16].x, thumbTip.y - hPoints[16].y) / palmSize;
            const dTP = Math.hypot(thumbTip.x - hPoints[20].x, thumbTip.y - hPoints[20].y) / palmSize;

            const dyThumb = thumbTip.y - thumbMcp.y;
            const dxThumb = (1 - thumbTip.x) - (1 - thumbMcp.x); // mirrored X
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

          // ── TWO-HAND COOPERATIVE GESTURES (#41–#52) ──────────────────────
          if (hands.length >= 2 && hands[1]?.length >= 21) {
            const hA = analyzeHand(hands[0]);
            const hB = analyzeHand(hands[1]);
            drawGlowingHand(hands[0], '#38bdf8', '#fde047');
            drawGlowingHand(hands[1], '#fbbf24', '#34d399');

            const c0 = getPalmCenter(hands[0]);
            const c1 = getPalmCenter(hands[1]);
            const p0x = 1 - c0.x;
            const p0y = c0.y;
            const p1x = 1 - c1.x;
            const p1y = c1.y;

            const span = Math.hypot(p1x - p0x, p1y - p0y);
            const midX = (p0x + p1x) * 0.5;
            const midY = (p0y + p1y) * 0.5;
            const midPx = midX * w;
            const midPy = midY * h;
            const angle = Math.atan2(p1y - p0y, p1x - p0x);

            // Live animated electric plasma beam linking both hands!
            drawLightningBolt(ctx, p0x * w, p0y * h, p1x * w, p1y * h, '#fbbf24', 0.85);
            drawArcReticle(ctx, p0x * w, p0y * h, 14, '#38bdf8', reticleAngle);
            drawArcReticle(ctx, p1x * w, p1y * h, 14, '#fbbf24', -reticleAngle);
            drawArcReticle(ctx, midPx, midPy, 9 + Math.min(18, span * 26), '#fde68a', reticleAngle * 1.6);

            hideCursorIfVisible();

            // #52 Clap Shockwave (hands suddenly meet)
            if (wasHandsFarApart && span < 0.14 && now - lastActionFire > ACTION_COOLDOWN_MS) {
              wasHandsFarApart = false;
              lastActionFire = now;
              actionsRef.current.onResetView?.();
              actionsRef.current.onTriggerScan?.();
              actionsRef.current.onGestureChime?.('open');
              fireInstantGesture('two-hand-clap-pulse', midPx, midPy, 'Clap Shockwave!', 'emerald');
              setStatus('Clap · Reset + Scan', '#52');
            }
            if (span > 0.34) wasHandsFarApart = true;

            // #46 Namaste / Prayer Bloom (close palms upright)
            if (span < 0.17 && hA.extCount >= 3 && hB.extCount >= 3 && midY > 0.2 && midY < 0.82) {
              if (triggerHold('two-hand-namaste', midPx, midPy, () => {
                actionsRef.current.onResetView?.();
                actionsRef.current.onToggleAmbient?.(true);
                return 'Namaste · Om & Center';
              })) {
                stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }
            // #47 Double Fist Power Lock
            if (hA.isFist && hB.isFist) {
              if (triggerHold('two-hand-double-fist', midPx, midPy, () => {
                actionsRef.current.onSetAutoRotate(false);
                velAz = 0; velPol = 0;
                return 'Double Fist · Locked';
              })) {
                stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }
            // #48 Double Peace Hyper Scan
            if (hA.isPeace && hB.isPeace) {
              if (triggerHold('two-hand-double-peace', midPx, midPy, () => {
                actionsRef.current.onTriggerScan?.();
                spawnVfx('lightning', p0x * w, p0y * h, '#22d3ee', { x2: p1x * w, y2: p1y * h });
                return 'Hyper Scan Active!';
              })) {
                stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }
            // #51 Double L Cinema Frame → Story Video
            if (hA.isL && hB.isL) {
              if (triggerHold('two-hand-frame-story', midPx, midPy, () => {
                actionsRef.current.onOpenStoryVideo?.();
                return 'Cinema Story Video';
              })) {
                stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }
            // #49 Solar Nova (both open palms high)
            if (hA.isOpenPalm && hB.isOpenPalm && midY < 0.28) {
              if (triggerHold('two-hand-double-palm-high', midPx, midPy, () => {
                actionsRef.current.onExplodeChange(1);
                return 'Solar Nova · 100%';
              })) {
                stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }
            // #50 Sphere Fold (both open palms low)
            if (hA.isOpenPalm && hB.isOpenPalm && midY > 0.74) {
              if (triggerHold('two-hand-double-palm-low', midPx, midPy, () => {
                actionsRef.current.onExplodeChange(0.02);
                return 'Sphere Fold · 0%';
              })) {
                stepAndDrawVfx(ctx, now, w, h);
                return;
              }
            }

            // Continuous Two-Hand Zoom (#41/#42), Tilt (#43/#44), Dual Orbit (#45)
            if (lastTwoHandDist !== null) {
              const dSpan = span - lastTwoHandDist;
              if (Math.abs(dSpan) > 0.004) {
                velZoom = velZoom * 0.35 + (-dSpan * 2.5 * sens) * 0.65;
                setLastTriggeredId(dSpan > 0 ? 'two-hand-zoom-in' : 'two-hand-zoom-out');
              }
            }
            if (lastTwoHandMidX !== null && lastTwoHandMidY !== null) {
              const dmx = midX - lastTwoHandMidX;
              const dmy = midY - lastTwoHandMidY;
              if (Math.hypot(dmx, dmy) > 0.004 && Math.hypot(dmx, dmy) < 0.22) {
                velAz = velAz * 0.4 + (-dmx * 4.5 * sens) * 0.6;
                velPol = velPol * 0.4 + (-dmy * 2.6 * sens) * 0.6;
              }
            }
            if (lastTwoHandAngle !== null) {
              let dAng = angle - lastTwoHandAngle;
              if (dAng > Math.PI) dAng -= Math.PI * 2;
              if (dAng < -Math.PI) dAng += Math.PI * 2;
              if (Math.abs(dAng) > 0.015 && Math.abs(dAng) < 0.5) {
                velAz += dAng * 0.55 * sens;
                setLastTriggeredId(dAng > 0 ? 'two-hand-tilt-right' : 'two-hand-tilt-left');
              }
            }

            lastTwoHandDist = span;
            lastTwoHandAngle = angle;
            lastTwoHandMidX = midX;
            lastTwoHandMidY = midY;
            hoverTargetId = null;
            stepAndDrawVfx(ctx, now, w, h);
            setStatus('2H Zoom · Tilt · Namaste · Frame', '2 HANDS');
            return;
          }

          lastTwoHandDist = null;
          lastTwoHandAngle = null;
          lastTwoHandMidX = null;
          lastTwoHandMidY = null;
          wasHandsFarApart = false;

          // ── SINGLE-HAND 40-GESTURE ENGINE (#1–#40) ────────────────────────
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

          // Specific single-hand pose classification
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

          drawGlowingHand(hand, accentColor);
          drawArcReticle(ctx, palmPx, palmPy, a.isOpenPalm ? 22 : 16, accentColor, reticleAngle);

          // 5-Fingertip Neon Comet Ribbons!
          FINGERTIP_INDICES.forEach((lmIdx, k) => {
            const pt = hand[lmIdx];
            const tx = (1 - pt.x) * w;
            const ty = pt.y * h;
            tipTrails[k].push({ x: tx, y: ty, t: now });
            drawTrail(ctx, tipTrails[k], now, TIP_COLORS[k], k === 1 ? 300 : 190);
          });

          const tipPx = (1 - indexTip.x) * w;
          const tipPy = indexTip.y * h;

          // Hold-gesture dispatcher (covering all distinct poses cleanly!)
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
            [isClawHigh, 'claw-expand', () => { actionsRef.current.onExplodeChange(0.95); return 'Layers Expanded 95%'; }],
            [isChopLow, 'flat-chop-collapse', () => { actionsRef.current.onExplodeChange(0.05); return 'Layers Compact 5%'; }],
            [a.isFour, 'four-spin', () => { actionsRef.current.onToggleAutoRotate?.(); return 'Spin Toggled'; }],
            [a.thumbUp, 'thumbs-up', () => { actionsRef.current.onResetView?.(); return 'Orbit Reset'; }],
            [a.thumbDown, 'thumbs-down', () => (actionsRef.current.onGoBack?.() ? 'All Books Orbit' : (actionsRef.current.onResetView?.(), 'View Centered'))],
            [a.thumbLeft, 'thumb-left-prev', () => { orbitHandleRef.current?.nudgeView('left'); return 'Orbit Left'; }],
            [a.thumbRight, 'thumb-right-next', () => { orbitHandleRef.current?.nudgeView('right'); return 'Orbit Right'; }],
          ];

          for (const [cond, id, fn] of poseChecks) {
            if (cond && triggerHold(id, palmPx, palmPy, fn)) {
              hideCursorIfVisible();
              stepAndDrawVfx(ctx, now, w, h);
              wasPinching = isPinch;
              lastHandX = palmX;
              lastHandY = palmY;
              lastPalmSize = a.palmSize;
              return;
            }
          }
          holdGestureId = null;

          // ── PRECISION SPEED-ADAPTIVE AIR-CURSOR (#1, #2, #19) ─────────────
          const rawCx = Math.max(0, Math.min(window.innerWidth, (1 - indexTip.x) * window.innerWidth));
          const rawCy = Math.max(0, Math.min(window.innerHeight, indexTip.y * window.innerHeight));
          const cursorMoveDist = Math.hypot(rawCx - smoothCx, rawCy - smoothCy);
          const adaptiveAlpha = cursorMoveDist < 12 ? 0.18 : cursorMoveDist < 48 ? 0.38 : 0.65;
          smoothCx += (rawCx - smoothCx) * adaptiveAlpha;
          smoothCy += (rawCy - smoothCy) * adaptiveAlpha;

          const allowCursor = cursorEnabledRef.current && !a.isFist && !a.isOpenPalm;
          const hit = allowCursor
            ? orbitHandleRef.current?.hoverAtScreen(smoothCx, smoothCy) ?? null
            : null;

          if (hit) {
            if (hit.id !== hoverTargetId) {
              hoverTargetId = hit.id;
              hoverStartTime = now;
            }
            const dwellMs = 600;
            const progress = Math.min(1, Math.max(0, (now - hoverStartTime) / dwellMs));
            const canSelect = now - lastSelectTime > 850;

            if ((isPinchEdge || progress >= 1) && canSelect) {
              const selected = orbitHandleRef.current?.selectAtScreen(smoothCx, smoothCy);
              if (selected) {
                lastSelectTime = now;
                hoverStartTime = now;
                flashUntil = now + 420;
                actionsRef.current.onNodeSelected?.();
                fireInstantGesture(isPinchEdge ? 'pinch-click' : 'cursor-pulse', tipPx, tipPy, `Opened ${selected.title}`, 'gold');
                setStatus(selected.title, 'OPENED');
              }
            } else {
              setStatus(hit.title, 'LOCKED');
            }

            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(tipPx, tipPy, 11, 0, Math.PI * 2);
            ctx.stroke();

            emitCursor({
              visible: true,
              x: smoothCx,
              y: smoothCy,
              hoveredTitle: hit.title,
              dwellProgress: progress,
              flash: now < flashUntil,
              pinching: isPinch,
            });
          } else if (isPointing && cursorEnabledRef.current) {
            hoverTargetId = null;
            emitCursor({
              visible: true,
              x: smoothCx,
              y: smoothCy,
              hoveredTitle: null,
              dwellProgress: 0,
              flash: now < flashUntil,
              pinching: isPinch,
            });
            setStatus('Aim at orb · Pinch/Hold', 'CURSOR');
          } else {
            hoverTargetId = null;
            hideCursorIfVisible();

            if (isPinch) {
              const px = (1 - (thumbTip.x + indexTip.x) * 0.5) * w;
              const py = ((thumbTip.y + indexTip.y) * 0.5) * h;
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.arc(px, py, 12, 0, Math.PI * 2);
              ctx.stroke();

              if (lastHandY !== null) {
                const dy = palmY - lastHandY;
                if (Math.abs(dy) > 0.003) {
                  velZoom = velZoom * 0.35 + (dy * 2.5 * sens) * 0.65;
                }
              }
              if (lastPinchDist !== null) {
                const delta = pinchRatio - lastPinchDist;
                if (Math.abs(delta) > 0.025) {
                  velZoom += -delta * 0.45 * sens;
                }
              }
              lastPinchDist = pinchRatio;
              setStatus('Pinch drag up/down to zoom', 'ZOOM');
            } else if (a.isFist) {
              if (!pausedByFist) {
                pausedByFist = true;
                actionsRef.current.onSetAutoRotate(false);
                velAz = 0; velPol = 0;
                fireInstantGesture('fist-pause', palmPx, palmPy, 'Orbit Frozen', 'sky');
              }
              lastPinchDist = null;
              setStatus('Holding still', 'LOCK');
            } else {
              pausedByFist = false;
              lastPinchDist = null;

              // Motion & Depth Gestures (#34–#40, #17)
              if (lastHandX !== null && lastHandY !== null) {
                const dx = palmX - lastHandX;
                const dy = palmY - lastHandY;
                const speed = Math.hypot(dx, dy);

                if (speed > 0.0025 && speed < 0.28) {
                  velAz = velAz * 0.35 + (-dx * 5.2 * sens) * 0.65;
                  velPol = velPol * 0.35 + (-dy * 3.0 * sens) * 0.65;

                  // Directional Flicks (#34–#37)
                  if (now - lastFlickTime > 650) {
                    if (Math.abs(dx) > 0.07 && Math.abs(dy) < 0.045) {
                      lastFlickTime = now;
                      velAz = (dx > 0 ? -1 : 1) * 0.27 * sens;
                      actionsRef.current.onGestureChime?.('layer');
                      fireInstantGesture(dx > 0 ? 'flick-left' : 'flick-right', palmPx, palmPy, dx > 0 ? 'Flick Left' : 'Flick Right', 'sky');
                    } else if (Math.abs(dy) > 0.072 && Math.abs(dx) < 0.045) {
                      lastFlickTime = now;
                      velPol = (dy > 0 ? -1 : 1) * 0.16 * sens;
                      actionsRef.current.onGestureChime?.('layer');
                      fireInstantGesture(dy < 0 ? 'flick-up' : 'flick-down', palmPx, palmPy, dy < 0 ? 'Flick Up' : 'Flick Down', 'gold');
                    }
                  }

                  // Side-to-side quick wave reset (#17)
                  if (Math.abs(dx) > 0.032) {
                    const dir = dx > 0 ? 1 : -1;
                    if (lastWaveDir !== 0 && dir !== lastWaveDir) {
                      if (now - lastWaveFlipTime < 450) {
                        waveFlips++;
                      } else {
                        waveFlips = 1;
                      }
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

              // Palm Push / Pull Z-Depth Zoom (#38/#39)
              if (lastPalmSize !== null && now - lastDepthFire > 420 && a.isOpenPalm) {
                const dSize = a.palmSize - lastPalmSize;
                if (dSize > 0.028) {
                  lastDepthFire = now;
                  velZoom -= 0.12 * sens;
                  fireInstantGesture('push-zoom-in', palmPx, palmPy, 'Push Zoom In', 'gold');
                } else if (dSize < -0.028) {
                  lastDepthFire = now;
                  velZoom += 0.12 * sens;
                  fireInstantGesture('pull-zoom-out', palmPx, palmPy, 'Pull Zoom Out', 'sky');
                }
              }

              // Swirl CW / CCW Vortex Detection (#40)
              swirlHistory.push({ x: palmX, y: palmY, t: now });
              while (swirlHistory.length > 0 && now - swirlHistory[0].t > 750) swirlHistory.shift();
              if (swirlHistory.length >= 12 && now - lastActionFire > 1500 && a.isOpenPalm) {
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
                  velAz = (accum > 0 ? 1 : -1) * 0.3 * sens;
                  actionsRef.current.onGestureChime?.('open');
                  fireInstantGesture('swirl-cw', palmPx, palmPy, accum > 0 ? 'Vortex CW!' : 'Vortex CCW!', 'gold');
                }
              }

              if (a.isOpenPalm) {
                const mappedExplode = Math.max(0, Math.min(1, 1 - (palmY - 0.18) / 0.62));
                if (Math.abs(mappedExplode - lastExplodeVal) > 0.022) {
                  lastExplodeVal = mappedExplode;
                  actionsRef.current.onExplodeChange(Number(mappedExplode.toFixed(2)));
                }
                setStatus('Orbit · Flick · Swirl · Push', 'ORBIT');
              } else {
                setStatus('52 gestures active · Try ? guide', 'READY');
              }
            }
          }

          stepAndDrawVfx(ctx, now, w, h);
          wasPinching = isPinch;
          lastHandX = palmX;
          lastHandY = palmY;
          lastPalmSize = a.palmSize;
        };

        rafId = window.requestAnimationFrame(loop);
      } catch (err) {
        if (cancelled) return;
        const msg =
          err instanceof Error && /denied|permission/i.test(err.message)
            ? 'Camera permission denied. Allow camera access in browser settings to use hand control.'
            : 'Camera could not start on this device.';
        setErrorMsg(msg);
        setMode('error');
        setStatus('Camera unavailable', 'ERROR');
      }
    };

    void startCameraAndTracker();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(toastTimer);
      try {
        handLandmarker?.close();
      } catch {
        // Ignore cleanup errors
      }
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      setToast(null);
      setAirCursor({
        visible: false,
        x: 0,
        y: 0,
        hoveredTitle: null,
        dwellProgress: 0,
        flash: false,
        pinching: false,
      });
    };
  }, [active, orbitHandleRef]);

  if (!active) return null;

  const ringRadius = 21;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - airCursor.dwellProgress);

  return (
    <>
      {/* Full-screen Stark-Tech Air-Cursor driven by index fingertip */}
      {airCursor.visible && mode === 'hand-landmarks' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${airCursor.x}px`,
            top: `${airCursor.y}px`,
          }}
        >
          <div className="relative flex h-16 w-16 items-center justify-center">
            <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
              <circle
                cx="32"
                cy="32"
                r={ringRadius + 5}
                stroke={airCursor.hoveredTitle ? '#fbbf24' : '#38bdf8'}
                strokeWidth="1"
                strokeDasharray="6 6"
                strokeOpacity={airCursor.hoveredTitle ? '0.68' : '0.32'}
                fill="none"
                className="holo-orbit-cw"
              />
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                stroke={airCursor.flash ? '#34d399' : airCursor.hoveredTitle ? '#fbbf24' : '#38bdf8'}
                strokeWidth={airCursor.hoveredTitle ? '1.8' : '1.1'}
                strokeOpacity="0.55"
                fill="none"
              />
              {airCursor.dwellProgress > 0 && (
                <circle
                  cx="32"
                  cy="32"
                  r={ringRadius}
                  stroke={airCursor.flash ? '#34d399' : '#fbbf24'}
                  strokeWidth="3.5"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </svg>
            <span
              className={`absolute h-2.5 w-2.5 rounded-full transition-transform duration-150 ${
                airCursor.flash
                  ? 'scale-150 bg-emerald-300 shadow-[0_0_16px_#34d399]'
                  : airCursor.pinching
                    ? 'scale-125 bg-white shadow-[0_0_14px_#fbbf24]'
                    : airCursor.hoveredTitle
                      ? 'scale-125 bg-amber-300 shadow-[0_0_14px_#fbbf24]'
                      : 'bg-sky-300 shadow-[0_0_12px_#38bdf8]'
              }`}
            />
          </div>
          {airCursor.hoveredTitle && (
            <div className="holo-panel-surface mt-0.5 whitespace-nowrap border border-amber-400/75 px-3 py-1 text-center text-[11px] font-medium text-amber-100">
              {airCursor.hoveredTitle}
              <span className="ml-1.5 text-[10px] text-sky-300">Pinch / Hold</span>
            </div>
          )}
        </div>
      )}

      <div
        className={`holo-fade-up holo-panel-surface fixed z-30 overflow-hidden border border-sky-400/45 transition-[left,right,bottom,width] duration-300 ${
          minimized ? 'w-52' : showGuide ? 'w-72 sm:w-80' : 'w-60 sm:w-72'
        } ${
          shiftLeft
            ? 'bottom-44 left-3 sm:bottom-24 sm:left-5'
            : 'bottom-28 right-3 sm:bottom-6 sm:right-5'
        }`}
      >
        <span className="pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t-2 border-l-2 border-sky-300" />
        <span className="pointer-events-none absolute top-0 right-0 h-2.5 w-2.5 border-t-2 border-r-2 border-sky-300" />
        <span className="pointer-events-none absolute bottom-0 left-0 h-2.5 w-2.5 border-b-2 border-l-2 border-amber-300" />
        <span className="pointer-events-none absolute right-0 bottom-0 h-2.5 w-2.5 border-r-2 border-b-2 border-amber-300" />

        {/* Header toolbar */}
        <div className="flex items-center justify-between border-b border-slate-800/90 px-2.5 py-1.5">
          <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-sky-100">
            <Hand className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <span className="truncate">Hand Cam · 52</span>
            {mode === 'hand-landmarks' && handCount > 0 && (
              <span className="font-mono-tabular text-[10px] font-normal text-emerald-300">
                {handCount}H
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            {mode === 'hand-landmarks' && (
              <button
                type="button"
                onClick={() => setCursorEnabled((v) => !v)}
                aria-label="Toggle air cursor"
                title={cursorEnabled ? 'Air-Cursor ON' : 'Air-Cursor OFF'}
                className={`flex h-6 w-6 items-center justify-center transition-colors ${
                  cursorEnabled ? 'text-amber-300 hover:text-amber-200' : 'text-slate-500 hover:text-slate-200'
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
                title="View all 52 gestures"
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
              aria-label={minimized ? 'Expand hand camera' : 'Minimize hand camera'}
              title={minimized ? 'Show video preview' : 'Minimize (keep gestures active)'}
              className="flex h-6 w-6 items-center justify-center text-slate-400 hover:text-sky-200"
            >
              {minimized ? <Maximize2 className="h-3 w-3" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close hand gesture camera"
              className="flex h-6 w-6 items-center justify-center text-slate-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Keep video & canvas mounted when minimized so tracking stays active! */}
        <div className={`relative w-full bg-[#02050c] ${minimized ? 'h-0 overflow-hidden' : 'aspect-[4/3]'}`}>
          <video
            ref={videoRef}
            playsInline
            muted
            className="h-full w-full -scale-x-100 object-cover opacity-72"
          />
          <canvas
            ref={overlayRef}
            width={288}
            height={216}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          {activeBadge && mode !== 'loading' && mode !== 'error' && (
            <div className="font-mono-tabular pointer-events-none absolute bottom-2 left-2 bg-[#040914]/88 px-1.5 py-0.5 text-[9px] font-medium tracking-wider text-sky-200">
              {activeBadge}
            </div>
          )}

          {toast && (
            <div
              className={`holo-fade-up pointer-events-none absolute top-2 left-1/2 -translate-x-1/2 whitespace-nowrap border bg-[#040914]/95 px-2.5 py-0.5 text-[10px] font-semibold shadow-lg ${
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
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[#040914]/88 text-[11px] text-sky-200">
              <Loader2 className="h-5 w-5 animate-spin text-amber-300" />
              <span>{gestureLabel}</span>
            </div>
          )}

          {mode === 'error' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-[#040914]/95 p-3 text-center">
              <CameraOff className="h-5 w-5 text-amber-300" />
              <p className="text-[11px] leading-snug text-slate-300">{errorMsg}</p>
            </div>
          )}
        </div>

        {/* Full searchable/categorized 52-Gesture Library */}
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
            <div className="holo-scroll max-h-40 space-y-1 overflow-y-auto pr-1">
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

        {/* Bottom status & sensitivity bar */}
        <div className="border-t border-slate-800/90 px-2.5 py-1.5 text-[10px] leading-tight text-slate-300">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-medium text-amber-200">{gestureLabel}</span>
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
          {!minimized && mode === 'hand-landmarks' && !showGuide && (
            <div className="mt-0.5 truncate text-[10px] text-slate-400">
              52 Gestures + VFX · Tap ? for full list
            </div>
          )}
          {!minimized && mode === 'motion-fallback' && (
            <div className="mt-0.5 text-[10px] text-slate-400">
              Offline motion glide · Wave hand to spin
            </div>
          )}
        </div>
      </div>
    </>
  );
}
