import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { LAYER_MAP, LAYER_META, SCRIPTURE_CANON } from '../data/canon';
import type { BookChapter } from '../data/bookChapters';
import type { ScriptureLayerId, ScriptureNode } from '../types/scripture';

export interface HoloCursorHit {
  id: string;
  title: string;
  kind: 'scripture' | 'chapter';
}

export interface HoloChapterOrbitConfig {
  scripture: ScriptureNode;
  chapters: BookChapter[];
  activeIndex: number | null;
}

export interface HoloOrbitHandle {
  rotateBy: (deltaAzimuth: number, deltaPolar: number) => void;
  zoomBy: (scaleFactor: number) => void;
  nudgeView: (
    preset: 'left' | 'right' | 'up' | 'down' | 'in' | 'out' | 'top' | 'reset'
  ) => void;
  hoverAtScreen: (clientX: number, clientY: number) => HoloCursorHit | null;
  selectAtScreen: (clientX: number, clientY: number) => HoloCursorHit | null;
}

interface HoloObservatoryProps {
  selectedId: string | null;
  highlightedIds: string[];
  activeLayer: ScriptureLayerId | 'all';
  explodeAmount: number; // 0..1
  autoRotate: boolean;
  blueprintMode?: boolean;
  scanSignal?: number;
  resetSignal: number;
  chapterOrbit?: HoloChapterOrbitConfig | null;
  orbitHandleRef?: MutableRefObject<HoloOrbitHandle | null>;
  onSelectScripture: (node: ScriptureNode) => void;
  onSelectChapter?: (chapter: BookChapter, index: number) => void;
  onHoverScripture?: (node: ScriptureNode | null) => void;
}

interface LabelState {
  visible: boolean;
  x: number;
  y: number;
  title: string;
  sanskrit: string;
  categoryLabel: string;
}

// Reusable scratch math objects at module scope (zero GC inside animation loop)
const _v3A = new THREE.Vector3();
const _v3B = new THREE.Vector3();
const _v3Mid = new THREE.Vector3();
const _v3Proj = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createDialFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  // Soft radial golden emitter glow
  const grad = ctx.createRadialGradient(c, c, 20, c, c, c);
  grad.addColorStop(0, 'rgba(232, 176, 75, 0.22)');
  grad.addColorStop(0.28, 'rgba(232, 176, 75, 0.08)');
  grad.addColorStop(0.65, 'rgba(122, 199, 232, 0.045)');
  grad.addColorStop(1, 'rgba(5, 8, 17, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Concentric calibration rings
  const radii = [110, 190, 270, 355, 435, 490];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0 ? 'rgba(232, 176, 75, 0.30)' : 'rgba(122, 199, 232, 0.18)';
    ctx.lineWidth = idx === 3 || idx === 5 ? 1.6 : 1;
    ctx.stroke();
  });

  // Fine radial ticks around outer rings
  for (let i = 0; i < 144; i++) {
    const angle = (i / 144) * Math.PI * 2;
    const isMajor = i % 12 === 0;
    const isMed = i % 4 === 0;
    const inner = isMajor ? 412 : isMed ? 422 : 428;
    const outer = 435;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(angle) * inner, c + Math.sin(angle) * inner);
    ctx.lineTo(c + Math.cos(angle) * outer, c + Math.sin(angle) * outer);
    ctx.strokeStyle = isMajor ? 'rgba(244, 207, 130, 0.55)' : 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = isMajor ? 2 : 1;
    ctx.stroke();
  }

  // Subtle 12-petal sacred geometry star inside center
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    const rot = (k * Math.PI) / 4;
    for (let i = 0; i <= 4; i++) {
      const a = rot + (i * Math.PI) / 2;
      const x = c + Math.cos(a) * 185;
      const y = c + Math.sin(a) * 185;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = 'rgba(232, 176, 75, 0.18)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  // Cardinal crosshairs
  ctx.strokeStyle = 'rgba(122, 199, 232, 0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(c - 490, c);
  ctx.lineTo(c + 490, c);
  ctx.moveTo(c, c - 490);
  ctx.lineTo(c, c + 490);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createCoreGlyphTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(c, c, 215, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(232, 176, 75, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(c, c, 195, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(122, 199, 232, 0.30)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Four Vedas subtle cardinal glyphs on inner ring
  const labels = ['ऋक्', 'यजुः', 'साम', 'अथर्व'];
  ctx.font = '600 22px "Noto Serif Devanagari", serif';
  ctx.fillStyle = 'rgba(244, 207, 130, 0.85)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  labels.forEach((glyph, idx) => {
    const a = (idx / 4) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(c + Math.cos(a) * 165, c + Math.sin(a) * 165);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(glyph, 0, 0);
    ctx.restore();
  });

  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const r0 = i % 8 === 0 ? 198 : 207;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0);
    ctx.lineTo(c + Math.cos(a) * 214, c + Math.sin(a) * 214);
    ctx.strokeStyle = i % 8 === 0 ? 'rgba(244, 207, 130, 0.8)' : 'rgba(232, 176, 75, 0.25)';
    ctx.lineWidth = i % 8 === 0 ? 1.8 : 1;
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createPlanetTexture(layerId: ScriptureLayerId, maxAnisotropy: number): THREE.CanvasTexture {
  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const palettes: Record<ScriptureLayerId, [string, string, string, string]> = {
    vedas: ['#78350f', '#f59e0b', '#fde047', '#ffedd5'],
    upanishads: ['#0c4a6e', '#06b6d4', '#67e8f9', '#e0f2fe'],
    itihasas: ['#881337', '#f43f5e', '#fb923c', '#ffe4e6'],
    puranas: ['#4c1d95', '#9333ea', '#e879f9', '#f5d0fe'],
    granthas: ['#064e3b', '#10b981', '#5eead4', '#d1fae5'],
  };
  const [dark, mid, bright, highlight] = palettes[layerId];

  // Base latitude gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, dark);
  grad.addColorStop(0.25, mid);
  grad.addColorStop(0.5, bright);
  grad.addColorStop(0.75, mid);
  grad.addColorStop(1, dark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Swirling gas-giant bands & atmospheric clouds
  for (let i = 0; i < 18; i++) {
    const y = (i / 18) * height;
    const h = 3 + ((i * 7) % 8);
    ctx.fillStyle = i % 3 === 0 ? highlight : i % 2 === 0 ? bright : dark;
    ctx.globalAlpha = 0.22 + ((i * 13) % 20) / 100;
    ctx.fillRect(0, y, width, h);
  }

  // Soft storm ovals for realistic planetary depth
  for (let s = 0; s < 6; s++) {
    const cx = ((s * 53 + 20) % width);
    const cy = 22 + ((s * 31) % (height - 44));
    const rx = 14 + ((s * 9) % 18);
    const ry = 5 + ((s * 3) % 6);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = s % 2 === 0 ? highlight : dark;
    ctx.globalAlpha = 0.28;
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createGlowSpriteTexture(hexColor: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  const grad = ctx.createRadialGradient(c, c, 2, c, c, c);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.22, hexColor);
  grad.addColorStop(0.55, `${hexColor}44`);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export default function HoloObservatory({
  selectedId,
  highlightedIds,
  activeLayer,
  explodeAmount,
  autoRotate,
  blueprintMode = false,
  scanSignal = 0,
  resetSignal,
  chapterOrbit = null,
  orbitHandleRef,
  onSelectScripture,
  onSelectChapter,
  onHoverScripture,
}: HoloObservatoryProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [hoveredLabel, setHoveredLabel] = useState<LabelState>({
    visible: false,
    x: 0,
    y: 0,
    title: '',
    sanskrit: '',
    categoryLabel: '',
  });
  const [selectedLabel, setSelectedLabel] = useState<LabelState>({
    visible: false,
    x: 0,
    y: 0,
    title: '',
    sanskrit: '',
    categoryLabel: '',
  });

  // Live refs so React prop updates never rebuild the WebGL scene
  const selectedIdRef = useRef<string | null>(selectedId);
  const highlightedRef = useRef<Set<string>>(new Set(highlightedIds));
  const activeLayerRef = useRef<ScriptureLayerId | 'all'>(activeLayer);
  const explodeRef = useRef<number>(explodeAmount);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const blueprintRef = useRef<boolean>(blueprintMode);
  const scanActiveRef = useRef<{ active: boolean; startTime: number }>({ active: false, startTime: 0 });
  const onSelectRef = useRef(onSelectScripture);
  const onSelectChapterRef = useRef(onSelectChapter);
  const onHoverRef = useRef(onHoverScripture);
  const chapterOrbitRef = useRef<HoloChapterOrbitConfig | null>(chapterOrbit);
  const cameraGoalRef = useRef<{ active: boolean; pos: THREE.Vector3; target: THREE.Vector3 }>({
    active: false,
    pos: _targetCamPos,
    target: _targetLookAt,
  });

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    highlightedRef.current = new Set(highlightedIds);
  }, [highlightedIds]);

  useEffect(() => {
    activeLayerRef.current = activeLayer;
  }, [activeLayer]);

  useEffect(() => {
    explodeRef.current = explodeAmount;
  }, [explodeAmount]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    blueprintRef.current = blueprintMode;
  }, [blueprintMode]);

  useEffect(() => {
    chapterOrbitRef.current = chapterOrbit;
  }, [chapterOrbit]);

  useEffect(() => {
    if (scanSignal > 0) {
      scanActiveRef.current = { active: true, startTime: performance.now() };
    }
  }, [scanSignal]);

  useEffect(() => {
    onSelectRef.current = onSelectScripture;
  }, [onSelectScripture]);

  useEffect(() => {
    onSelectChapterRef.current = onSelectChapter;
  }, [onSelectChapter]);

  useEffect(() => {
    onHoverRef.current = onHoverScripture;
  }, [onHoverScripture]);

  // Reset camera goal when reset button triggered
  const resetHandlerRef = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (resetSignal > 0 && resetHandlerRef.current) {
      resetHandlerRef.current();
    }
  }, [resetSignal]);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = mount.clientWidth || window.innerWidth;
    const height = mount.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    mount.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060a1a);
    scene.fog = new THREE.FogExp2(0x060a1a, 0.026);

    // Studio environment map for metallic brushed gold & optical crystal reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    const defaultCamPos = new THREE.Vector3(0, 6.9, 15.8);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.12;
    controls.target.set(0, 0.1, 0);
    controls.update();

    // Stop scripted camera fly-to the instant the user interacts
    const cancelCameraGoal = () => {
      cameraGoalRef.current.active = false;
    };
    controls.addEventListener('start', cancelCameraGoal);

    // Balanced warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight(0x8ec5e8, 0x0d1322, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe0a8, 2.2);
    keyLight.position.set(10, 14, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x64b5f6, 1.35);
    rimLight.position.set(-12, 6, -10);
    scene.add(rimLight);

    const coreLight = new THREE.PointLight(0xe8b04b, 2.8, 16, 1.4);
    coreLight.position.set(0, 0.5, 0);
    scene.add(coreLight);

    // ── Procedural Optical Emitter Floor ──────────────────────────────
    const floorTex = createDialFloorTexture(maxAnisotropy);
    const floorGeo = new THREE.PlaneGeometry(24, 24);
    const floorMat = new THREE.MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -3.35;
    scene.add(floorMesh);

    // Subtle tiered metallic emitter pedestal beneath the floor projection
    const pedestalGeo = new THREE.TorusGeometry(6.2, 0.036, 10, 96);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.85,
      roughness: 0.28,
    });
    const pedestalMesh = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestalMesh.rotation.x = Math.PI / 2;
    pedestalMesh.position.y = -3.38;
    scene.add(pedestalMesh);

    const emitterInnerGeo = new THREE.TorusGeometry(1.9, 0.04, 12, 72);
    const emitterInnerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.75,
      metalness: 0.8,
      roughness: 0.2,
    });
    const emitterInner = new THREE.Mesh(emitterInnerGeo, emitterInnerMat);
    emitterInner.rotation.x = Math.PI / 2;
    emitterInner.position.y = -3.33;
    scene.add(emitterInner);

    // Volumetric Stark-Jet Hologram Projection Cone rising from emitter base
    const projConeGeo = new THREE.CylinderGeometry(6.4, 1.8, 6.2, 48, 1, true);
    const projConeMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.038,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const projCone = new THREE.Mesh(projConeGeo, projConeMat);
    projCone.position.y = -0.25;
    scene.add(projCone);

    // Interactive horizontal Holographic Laser Scan Plane & glowing ring
    const scanRingGeo = new THREE.TorusGeometry(7.2, 0.025, 10, 120);
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanRing = new THREE.Mesh(scanRingGeo, scanRingMat);
    scanRing.rotation.x = Math.PI / 2;
    scanRing.position.y = -3.1;
    scene.add(scanRing);

    const scanDiscGeo = new THREE.RingGeometry(0.6, 7.18, 96);
    const scanDiscMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanDisc = new THREE.Mesh(scanDiscGeo, scanDiscMat);
    scanDisc.rotation.x = -Math.PI / 2;
    scanDisc.position.y = -3.1;
    scene.add(scanDisc);

    // Delicate vertical light axis spine connecting emitter to Bindu core
    const spineGeo = new THREE.CylinderGeometry(0.014, 0.014, 8.2, 8);
    const spineMat = new THREE.MeshBasicMaterial({
      color: 0xe8b04b,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const spineMesh = new THREE.Mesh(spineGeo, spineMat);
    spineMesh.position.y = 0.3;
    scene.add(spineMesh);

    // ── Root Hologram Assembly ────────────────────────────────────────
    const holoRoot = new THREE.Group();
    holoRoot.position.y = 0.2;
    scene.add(holoRoot);

    // Counter-rotating Stark Spherical HUD Gimbal Segmented Arcs
    const gimbalGroup = new THREE.Group();
    holoRoot.add(gimbalGroup);

    const gimbalCyanMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const gimbalGoldMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.36,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const gimbalArcs: Array<{ mesh: THREE.Mesh; rx: number; ry: number; rz: number }> = [];
    const arcSpecs = [
      { r: 2.05, arc: Math.PI * 0.62, tiltX: 0.6, tiltY: 0.2, mat: gimbalCyanMat, rx: 0, ry: 0.34, rz: 0.14 },
      { r: 2.05, arc: Math.PI * 0.55, tiltX: 0.6, tiltY: Math.PI + 0.2, mat: gimbalCyanMat, rx: 0, ry: 0.34, rz: 0.14 },
      { r: 2.38, arc: Math.PI * 0.78, tiltX: -0.5, tiltY: 1.1, mat: gimbalGoldMat, rx: 0.12, ry: -0.26, rz: 0 },
      { r: 2.75, arc: Math.PI * 0.46, tiltX: 1.15, tiltY: 0.4, mat: gimbalCyanMat, rx: -0.1, ry: 0.22, rz: 0.16 },
      { r: 2.75, arc: Math.PI * 0.46, tiltX: 1.15, tiltY: Math.PI + 0.4, mat: gimbalGoldMat, rx: -0.1, ry: 0.22, rz: 0.16 },
    ];
    arcSpecs.forEach((spec) => {
      const mesh = new THREE.Mesh(
        new THREE.TorusGeometry(spec.r, 0.015, 8, 64, spec.arc),
        spec.mat
      );
      mesh.rotation.set(spec.tiltX, spec.tiltY, 0);
      gimbalGroup.add(mesh);
      gimbalArcs.push({ mesh, rx: spec.rx, ry: spec.ry, rz: spec.rz });
    });

    // Central Composite Bindu Core (multi-part sacred geometric centerpiece)
    const coreGroup = new THREE.Group();
    holoRoot.add(coreGroup);

    // Central radiant Sun-Bindu Core with warm golden corona glow
    const sunTex = createGlowSpriteTexture('#fbbf24');
    const sunCorona = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: sunTex,
        color: 0xffd166,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sunCorona.scale.set(4.1, 4.1, 1);
    coreGroup.add(sunCorona);

    const innerBinduGeo = new THREE.SphereGeometry(0.62, 28, 28);
    const innerBinduMat = new THREE.MeshPhysicalMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.05,
      metalness: 0.35,
      roughness: 0.16,
      clearcoat: 1.0,
    });
    const innerBindu = new THREE.Mesh(innerBinduGeo, innerBinduMat);
    coreGroup.add(innerBindu);

    const outerCageGeo = new THREE.IcosahedronGeometry(0.95, 0);
    const outerCageMat = new THREE.MeshStandardMaterial({
      color: 0xe8b04b,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
      metalness: 0.8,
      roughness: 0.2,
    });
    const outerCage = new THREE.Mesh(outerCageGeo, outerCageMat);
    coreGroup.add(outerCage);

    const gyro1Geo = new THREE.TorusGeometry(1.18, 0.022, 12, 64);
    const gyro1Mat = new THREE.MeshStandardMaterial({
      color: 0xe8b04b,
      metalness: 0.9,
      roughness: 0.18,
    });
    const gyro1 = new THREE.Mesh(gyro1Geo, gyro1Mat);
    gyro1.rotation.x = Math.PI / 2.2;
    coreGroup.add(gyro1);

    const gyro2Geo = new THREE.TorusGeometry(1.36, 0.016, 10, 64);
    const gyro2Mat = new THREE.MeshStandardMaterial({
      color: 0x7ac7e8,
      metalness: 0.85,
      roughness: 0.25,
      transparent: true,
      opacity: 0.72,
    });
    const gyro2 = new THREE.Mesh(gyro2Geo, gyro2Mat);
    gyro2.rotation.y = Math.PI / 3;
    coreGroup.add(gyro2);

    // Luminous orbiting spark markers attached directly to gyroscope rings
    const sparkGeo = new THREE.OctahedronGeometry(0.055, 0);
    const sparkGoldMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const sparkCyanMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
    for (let s = 0; s < 2; s++) {
      const angle = s * Math.PI;
      const sp1 = new THREE.Mesh(sparkGeo, sparkGoldMat);
      sp1.position.set(Math.cos(angle) * 1.18, Math.sin(angle) * 1.18, 0);
      gyro1.add(sp1);

      const sp2 = new THREE.Mesh(sparkGeo, sparkCyanMat);
      sp2.position.set(Math.cos(angle + Math.PI / 2) * 1.36, Math.sin(angle + Math.PI / 2) * 1.36, 0);
      gyro2.add(sp2);
    }

    // Expanding holographic pulse wave rings radiating from the Bindu core
    const pulseWaveGeo = new THREE.TorusGeometry(1, 0.014, 8, 96);
    const pulseWaves: Array<{
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      phase: number;
    }> = [];
    for (let w = 0; w < 3; w++) {
      const wMat = new THREE.MeshBasicMaterial({
        color: w % 2 === 0 ? 0xe8b04b : 0x7ac7e8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const wMesh = new THREE.Mesh(pulseWaveGeo, wMat);
      wMesh.rotation.x = Math.PI / 2;
      wMesh.position.y = -0.05;
      coreGroup.add(wMesh);
      pulseWaves.push({ mesh: wMesh, mat: wMat, phase: w / 3 });
    }

    // Engraved Sanskrit Vedas compass disc around core
    const glyphTex = createCoreGlyphTexture(maxAnisotropy);
    const glyphDiscGeo = new THREE.PlaneGeometry(3.4, 3.4);
    const glyphDiscMat = new THREE.MeshBasicMaterial({
      map: glyphTex,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      opacity: 0.78,
    });
    const glyphDisc = new THREE.Mesh(glyphDiscGeo, glyphDiscMat);
    glyphDisc.rotation.x = -Math.PI / 2;
    glyphDisc.position.y = -0.02;
    coreGroup.add(glyphDisc);

    // ── Orbital Layers & Clickable Scripture Nodes ────────────────────
    interface LayerGroupEntry {
      id: ScriptureLayerId;
      group: THREE.Group;
      ringMat: THREE.MeshStandardMaterial;
      subRingMat: THREE.MeshBasicMaterial;
      baseY: number;
      explodedY: number;
      baseTiltX: number;
      baseTiltZ: number;
      rotSpeed: number;
      bobOffset: number;
    }

    interface NodeEntry {
      data: ScriptureNode;
      group: THREE.Group;
      bodyMesh: THREE.Mesh;
      haloMesh: THREE.Mesh;
      glowSprite: THREE.Sprite;
      bodyMat: THREE.MeshPhysicalMaterial;
      haloMat: THREE.MeshStandardMaterial;
      hitMesh: THREE.Mesh;
      baseScale: number;
      layerId: ScriptureLayerId;
      currentScale: number;
      spinSpeed: number;
    }

    const layerEntries: LayerGroupEntry[] = [];
    const layerGroupMap = new Map<ScriptureLayerId, THREE.Group>();
    const nodeEntries = new Map<string, NodeEntry>();
    const clickableMeshes: THREE.Object3D[] = [];

    // Shared procedural planet textures & atmospheric glow sprites per layer
    const planetTextures = new Map<ScriptureLayerId, THREE.CanvasTexture>();
    const glowTextures = new Map<ScriptureLayerId, THREE.CanvasTexture>();
    LAYER_META.forEach((m) => {
      planetTextures.set(m.id, createPlanetTexture(m.id, maxAnisotropy));
      glowTextures.set(m.id, createGlowSpriteTexture(m.cssColor));
    });

    // Shared planetary sphere & Saturn-style ring geometries
    const planetGeoVeda = new THREE.SphereGeometry(0.32, 24, 24);
    const planetGeoUpanishad = new THREE.SphereGeometry(0.24, 22, 22);
    const planetGeoItihasa = new THREE.SphereGeometry(0.29, 24, 24);
    const planetGeoPurana = new THREE.SphereGeometry(0.23, 20, 20);
    const planetGeoGrantha = new THREE.SphereGeometry(0.21, 20, 20);
    const nodeRingGeo = new THREE.RingGeometry(0.36, 0.48, 36);
    const hitGeo = new THREE.SphereGeometry(0.52, 10, 10);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    LAYER_META.forEach((meta, layerIdx) => {
      const group = new THREE.Group();
      group.position.y = meta.baseY;
      group.rotation.x = meta.tiltX;
      group.rotation.z = meta.tiltZ;
      holoRoot.add(group);
      layerGroupMap.set(meta.id, group);

      // Vibrant luminous planetary orbit ring
      const ringGeo = new THREE.TorusGeometry(meta.orbitRadius, 0.028, 12, 112);
      const ringMat = new THREE.MeshStandardMaterial({
        color: meta.hexColor,
        emissive: meta.hexColor,
        emissiveIntensity: 0.35,
        metalness: 0.65,
        roughness: 0.25,
        transparent: true,
        opacity: 0.72,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      group.add(ringMesh);

      // Secondary offset orbital guide ribbon
      const subRingGeo = new THREE.RingGeometry(
        meta.orbitRadius - 0.16,
        meta.orbitRadius - 0.12,
        96
      );
      const subRingMat = new THREE.MeshBasicMaterial({
        color: meta.hexColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      });
      const subRingMesh = new THREE.Mesh(subRingGeo, subRingMat);
      subRingMesh.rotation.x = Math.PI / 2;
      subRingMesh.position.y = -0.06;
      group.add(subRingMesh);

      layerEntries.push({
        id: meta.id,
        group,
        ringMat,
        subRingMat,
        baseY: meta.baseY,
        explodedY: meta.explodedY,
        baseTiltX: meta.tiltX,
        baseTiltZ: meta.tiltZ,
        rotSpeed: (layerIdx % 2 === 0 ? 1 : -1) * (0.048 - layerIdx * 0.005),
        bobOffset: layerIdx * 1.15,
      });

      const items = SCRIPTURE_CANON.filter((item) => item.layer === meta.id);
      const pTex = planetTextures.get(meta.id)!;
      const gTex = glowTextures.get(meta.id)!;
      items.forEach((item, idx) => {
        const angle = (idx / items.length) * Math.PI * 2 + layerIdx * 0.4;
        const nGroup = new THREE.Group();
        nGroup.position.set(
          Math.cos(angle) * meta.orbitRadius,
          0,
          Math.sin(angle) * meta.orbitRadius
        );
        group.add(nGroup);

        const bodyGeo =
          meta.id === 'vedas'
            ? planetGeoVeda
            : meta.id === 'upanishads'
              ? planetGeoUpanishad
              : meta.id === 'itihasas'
                ? planetGeoItihasa
                : meta.id === 'puranas'
                  ? planetGeoPurana
                  : planetGeoGrantha;

        const bodyMat = new THREE.MeshPhysicalMaterial({
          map: pTex,
          color: 0xffffff,
          emissive: meta.hexColor,
          emissiveIntensity: 0.28,
          metalness: 0.18,
          roughness: 0.34,
          clearcoat: 0.72,
          transparent: true,
          opacity: 0.98,
        });
        const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
        // Subtle planetary axial tilt
        bodyMesh.rotation.z = ((idx % 5) - 2) * 0.14;
        nGroup.add(bodyMesh);

        // Soft glowing planetary atmosphere sprite
        const glowSprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: gTex,
            transparent: true,
            opacity: 0.56,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        const glowSize =
          meta.id === 'vedas' ? 1.5 : meta.id === 'itihasas' ? 1.38 : 1.15;
        glowSprite.scale.set(glowSize, glowSize, 1);
        nGroup.add(glowSprite);

        // Tilted Saturn-style glowing planetary ring
        const hasFullRing =
          meta.id === 'vedas' || meta.id === 'itihasas' || idx % 2 === 0;
        const haloMat = new THREE.MeshStandardMaterial({
          color: meta.hexColor,
          emissive: meta.hexColor,
          emissiveIntensity: 0.38,
          metalness: 0.4,
          roughness: 0.35,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: hasFullRing ? 0.68 : 0.28,
        });
        const haloMesh = new THREE.Mesh(nodeRingGeo, haloMat);
        haloMesh.rotation.x = Math.PI / 2 - 0.38;
        haloMesh.rotation.y = (idx % 3) * 0.32;
        if (meta.id !== 'vedas' && meta.id !== 'itihasas') {
          haloMesh.scale.setScalar(0.82);
        }
        nGroup.add(haloMesh);

        // Simplified invisible proxy sphere for effortless mouse/touch raycasting
        const hitMesh = new THREE.Mesh(hitGeo, hitMat);
        hitMesh.userData.scriptureId = item.id;
        hitMesh.layers.set(1);
        nGroup.add(hitMesh);
        clickableMeshes.push(hitMesh);

        const baseScale = meta.id === 'vedas' ? 1.14 : meta.id === 'itihasas' ? 1.1 : 1;
        nodeEntries.set(item.id, {
          data: item,
          group: nGroup,
          bodyMesh,
          haloMesh,
          glowSprite,
          bodyMat,
          haloMat,
          hitMesh,
          baseScale,
          layerId: meta.id,
          currentScale: baseScale,
          spinSpeed: 0.4 + (idx % 5) * 0.12,
        });
      });
    });

    // ── Dynamic Cross-Reference Arc Group ─────────────────────────────
    const arcGroup = new THREE.Group();
    scene.add(arcGroup);
    let lastArcKey = '';

    const rebuildArcs = (focusId: string | null) => {
      // Dispose old arc lines cleanly
      while (arcGroup.children.length > 0) {
        const child = arcGroup.children[0] as THREE.Line;
        arcGroup.remove(child);
        child.geometry.dispose();
        (child.material as THREE.Material).dispose();
      }
      if (!focusId) return;
      const focusNode = nodeEntries.get(focusId);
      if (!focusNode) return;

      focusNode.group.getWorldPosition(_v3A);
      const targets = new Set<string>(focusNode.data.linkedIds);

      // Also include reverse links so graph feels rich
      SCRIPTURE_CANON.forEach((other) => {
        if (other.linkedIds.includes(focusId)) targets.add(other.id);
      });

      targets.forEach((targetId) => {
        const targetNode = nodeEntries.get(targetId);
        if (!targetNode) return;
        targetNode.group.getWorldPosition(_v3B);

        _v3Mid.addVectors(_v3A, _v3B).multiplyScalar(0.5);
        _v3Mid.y += 1.45 + _v3A.distanceTo(_v3B) * 0.14;

        const curve = new THREE.QuadraticBezierCurve3(
          _v3A.clone(),
          _v3Mid.clone(),
          _v3B.clone()
        );
        const points = curve.getPoints(28);
        const geo = new THREE.BufferGeometry().setFromPoints(points);
        const mat = new THREE.LineBasicMaterial({
          color: LAYER_MAP[targetNode.layerId].hexColor,
          transparent: true,
          opacity: 0.72,
          depthWrite: false,
        });
        const line = new THREE.Line(geo, mat);
        arcGroup.add(line);
      });
    };

    // ── Dynamic Per-Book 3D Chapter Orbit Group ───────────────────────
    const chapterRoot = new THREE.Group();
    chapterRoot.position.set(0, 0.35, 0);
    scene.add(chapterRoot);

    interface ChapterNodeEntry {
      index: number;
      chapter: BookChapter;
      group: THREE.Group;
      bodyMesh: THREE.Mesh;
      haloMesh: THREE.Mesh;
      bodyMat: THREE.MeshPhysicalMaterial;
      haloMat: THREE.MeshStandardMaterial;
      spokeMat: THREE.LineBasicMaterial;
      currentScale: number;
    }

    let chapterEntries: ChapterNodeEntry[] = [];
    let chapterClickableMeshes: THREE.Mesh[] = [];
    let chapterCoreMesh: THREE.Mesh | null = null;
    let chapterRingMeshes: THREE.Mesh[] = [];
    let chapterBuiltKey = '';
    let hoveredChapterIdx: number | null = null;
    let chapterWasActive = false;

    const clearChapterOrbit = () => {
      chapterEntries = [];
      chapterClickableMeshes = [];
      chapterCoreMesh = null;
      chapterRingMeshes = [];
      hoveredChapterIdx = null;
      const disposedGeos = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      while (chapterRoot.children.length > 0) {
        const obj = chapterRoot.children[0];
        chapterRoot.remove(obj);
        obj.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
            disposedGeos.add(mesh.geometry);
            mesh.geometry.dispose();
          }
          const m = mesh.material;
          if (Array.isArray(m)) {
            m.forEach((mm) => {
              if (mm && !disposedMats.has(mm)) {
                disposedMats.add(mm);
                mm.dispose();
              }
            });
          } else if (m && !disposedMats.has(m)) {
            disposedMats.add(m);
            m.dispose();
          }
        });
      }
    };

    const rebuildChapterOrbit = (cfg: HoloChapterOrbitConfig | null) => {
      clearChapterOrbit();
      if (!cfg || cfg.chapters.length === 0) return;

      const accentHex = LAYER_MAP[cfg.scripture.layer]?.hexColor || 0xe8b04b;
      const accentColor = new THREE.Color(accentHex);

      // Luminous central Book Core
      const coreGeo = new THREE.OctahedronGeometry(0.68, 1);
      const coreMat = new THREE.MeshPhysicalMaterial({
        color: accentColor,
        emissive: accentColor,
        emissiveIntensity: 0.72,
        metalness: 0.25,
        roughness: 0.22,
        clearcoat: 0.8,
        transparent: true,
        opacity: 0.96,
      });
      chapterCoreMesh = new THREE.Mesh(coreGeo, coreMat);
      chapterRoot.add(chapterCoreMesh);

      // Inner tilted halo around Book Core
      const coreHaloGeo = new THREE.TorusGeometry(1.12, 0.025, 10, 72);
      const coreHaloMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.65,
      });
      const coreHalo = new THREE.Mesh(coreHaloGeo, coreHaloMat);
      coreHalo.rotation.x = Math.PI / 2 - 0.35;
      chapterRoot.add(coreHalo);
      chapterRingMeshes.push(coreHalo);

      const total = cfg.chapters.length;
      const twoRings = total > 10;
      const innerCount = twoRings ? Math.ceil(total * 0.45) : total;
      const outerCount = twoRings ? total - innerCount : 0;

      const createOrbitRing = (radius: number, tiltX: number, colorHex: number) => {
        const rg = new THREE.TorusGeometry(radius, 0.028, 10, 96);
        const rm = new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.58,
        });
        const ring = new THREE.Mesh(rg, rm);
        ring.rotation.x = Math.PI / 2 + tiltX;
        chapterRoot.add(ring);
        chapterRingMeshes.push(ring);
      };

      const innerRadius = twoRings ? 2.55 : 3.2;
      createOrbitRing(innerRadius, 0.08, accentHex);
      if (twoRings) {
        createOrbitRing(4.15, -0.1, 0x38bdf8);
      }

      const sharedHitGeo = new THREE.SphereGeometry(0.58, 10, 10);
      const sharedHitMat = new THREE.MeshBasicMaterial({ visible: false });

      cfg.chapters.forEach((chapter, idx) => {
        const isOuter = twoRings && idx >= innerCount;
        const ringIdx = isOuter ? idx - innerCount : idx;
        const ringTotal = isOuter ? Math.max(1, outerCount) : Math.max(1, innerCount);
        const radius = isOuter ? 4.15 : innerRadius;
        const tilt = isOuter ? -0.1 : 0.08;
        const angle = (ringIdx / ringTotal) * Math.PI * 2 - Math.PI / 2;

        const px = Math.cos(angle) * radius;
        const pz = Math.sin(angle) * radius;
        const py = Math.sin(angle) * Math.sin(tilt) * -radius * 0.6;

        const nodeGroup = new THREE.Group();
        nodeGroup.position.set(px, py, pz);
        chapterRoot.add(nodeGroup);

        const orbGeo = new THREE.SphereGeometry(isOuter ? 0.25 : 0.28, 22, 22);
        const orbColor = isOuter ? 0x38bdf8 : accentHex;
        const orbMat = new THREE.MeshPhysicalMaterial({
          color: orbColor,
          emissive: orbColor,
          emissiveIntensity: 0.42,
          metalness: 0.22,
          roughness: 0.24,
          clearcoat: 0.85,
          transparent: true,
          opacity: 0.96,
        });
        const orbMesh = new THREE.Mesh(orbGeo, orbMat);
        nodeGroup.add(orbMesh);

        const haloGeo = new THREE.RingGeometry(0.35, 0.44, 28);
        const haloMat = new THREE.MeshStandardMaterial({
          color: orbColor,
          emissive: orbColor,
          emissiveIntensity: 0.45,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.62,
        });
        const haloMesh = new THREE.Mesh(haloGeo, haloMat);
        haloMesh.rotation.x = Math.PI / 2 - 0.35;
        nodeGroup.add(haloMesh);

        // Energy spoke line from central book core to chapter orb
        const spokeGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(px, py, pz),
        ]);
        const spokeMat = new THREE.LineBasicMaterial({
          color: orbColor,
          transparent: true,
          opacity: 0.2,
          depthWrite: false,
        });
        chapterRoot.add(new THREE.Line(spokeGeo, spokeMat));

        const hitMesh = new THREE.Mesh(sharedHitGeo, sharedHitMat);
        hitMesh.userData.chapterIndex = idx;
        hitMesh.layers.set(1);
        nodeGroup.add(hitMesh);
        chapterClickableMeshes.push(hitMesh);

        chapterEntries.push({
          index: idx,
          chapter,
          group: nodeGroup,
          bodyMesh: orbMesh,
          haloMesh,
          bodyMat: orbMat,
          haloMat,
          spokeMat,
          currentScale: 1,
        });
      });

      chapterRoot.scale.setScalar(0.2);
    };

    // ── Rich Multi-Color Cosmic Nebula Starfield ──────────────────────
    const particleCount = 460;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const starPalette = [
      new THREE.Color(0xfde047), // Solar gold
      new THREE.Color(0x22d3ee), // Cyan
      new THREE.Color(0xfb7185), // Rose
      new THREE.Color(0xc084fc), // Violet
      new THREE.Color(0x34d399), // Emerald
      new THREE.Color(0xf8fafc), // Crisp white
    ];
    for (let i = 0; i < particleCount; i++) {
      const r = 2.8 + Math.random() * 14.5;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 11.5;
      pPositions[i * 3] = Math.cos(theta) * r;
      pPositions[i * 3 + 1] = y;
      pPositions[i * 3 + 2] = Math.sin(theta) * r;
      const c = starPalette[i % starPalette.length];
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ── Raycasting & Interaction ──────────────────────────────────────
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2(-99, -99);
    let hoveredId: string | null = null;
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const projectWorldToScreen = (worldPos: THREE.Vector3) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _v3Proj.copy(worldPos).project(camera);
      const rawX = ((_v3Proj.x + 1) / 2) * rect.width;
      const rawY = (-(_v3Proj.y - 1) / 2) * rect.height;
      return {
        visible: _v3Proj.z >= -1 && _v3Proj.z <= 1,
        x: Math.max(96, Math.min(Math.max(96, rect.width - 96), rawX)),
        y: Math.max(76, Math.min(Math.max(76, rect.height - 96), rawY)),
      };
    };

    const performHoverAtScreen = (clientX: number, clientY: number): HoloCursorHit | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        if (hoveredId !== null || hoveredChapterIdx !== null) {
          hoveredId = null;
          hoveredChapterIdx = null;
          renderer.domElement.style.cursor = 'grab';
          onHoverRef.current?.(null);
          setHoveredLabel((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        }
        return null;
      }

      updatePointer(clientX, clientY);
      raycaster.setFromCamera(pointer, camera);

      const inChapterMode = Boolean(chapterOrbitRef.current && chapterEntries.length > 0);
      if (inChapterMode) {
        const hits = raycaster.intersectObjects(chapterClickableMeshes, false);
        const nextIdx =
          hits.length > 0 && typeof hits[0].object.userData.chapterIndex === 'number'
            ? (hits[0].object.userData.chapterIndex as number)
            : null;
        if (nextIdx !== hoveredChapterIdx) {
          hoveredChapterIdx = nextIdx;
          hoveredId = null;
          renderer.domElement.style.cursor = hoveredChapterIdx !== null ? 'pointer' : 'grab';
          if (hoveredChapterIdx === null) {
            setHoveredLabel((prev) => (prev.visible ? { ...prev, visible: false } : prev));
          }
        }
        if (hoveredChapterIdx !== null && chapterEntries[hoveredChapterIdx]) {
          const ch = chapterEntries[hoveredChapterIdx].chapter;
          return {
            id: `chapter-${hoveredChapterIdx}`,
            title: `${ch.label} · ${ch.title}`,
            kind: 'chapter',
          };
        }
        return null;
      }

      const hits = raycaster.intersectObjects(clickableMeshes, false);
      const nextId = hits.length > 0 ? String(hits[0].object.userData.scriptureId || '') : null;
      if (nextId !== hoveredId) {
        hoveredId = nextId;
        hoveredChapterIdx = null;
        renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
        const node = hoveredId ? nodeEntries.get(hoveredId)?.data ?? null : null;
        onHoverRef.current?.(node);
        if (!hoveredId) {
          setHoveredLabel((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        }
      }
      if (hoveredId && nodeEntries.has(hoveredId)) {
        const d = nodeEntries.get(hoveredId)!.data;
        return { id: d.id, title: d.title, kind: 'scripture' };
      }
      return null;
    };

    const performSelectAtScreen = (clientX: number, clientY: number): HoloCursorHit | null => {
      updatePointer(clientX, clientY);
      raycaster.setFromCamera(pointer, camera);

      const inChapterMode = Boolean(chapterOrbitRef.current && chapterEntries.length > 0);
      if (inChapterMode) {
        const hits = raycaster.intersectObjects(chapterClickableMeshes, false);
        if (hits.length > 0 && typeof hits[0].object.userData.chapterIndex === 'number') {
          const idx = hits[0].object.userData.chapterIndex as number;
          const entry = chapterEntries[idx];
          if (entry) {
            scanActiveRef.current = { active: true, startTime: performance.now() };
            onSelectChapterRef.current?.(entry.chapter, idx);
            return {
              id: `chapter-${idx}`,
              title: `${entry.chapter.label} · ${entry.chapter.title}`,
              kind: 'chapter',
            };
          }
        }
        return null;
      }

      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const id = String(hits[0].object.userData.scriptureId || '');
        const entry = nodeEntries.get(id);
        if (entry) {
          onSelectRef.current(entry.data);
          return { id: entry.data.id, title: entry.data.title, kind: 'scripture' };
        }
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 35) return;
      lastHoverCheck = now;
      performHoverAtScreen(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerUp = (e: PointerEvent) => {
      renderer.domElement.style.cursor =
        hoveredId || hoveredChapterIdx !== null ? 'pointer' : 'grab';
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 12) return; // Was an orbit drag, not a click/tap
      performSelectAtScreen(e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      hoveredId = null;
      hoveredChapterIdx = null;
      renderer.domElement.style.cursor = 'grab';
      onHoverRef.current?.(null);
      setHoveredLabel((prev) => (prev.visible ? { ...prev, visible: false } : prev));
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.style.cursor = 'grab';

    resetHandlerRef.current = () => {
      const inChapterMode = Boolean(chapterOrbitRef.current && chapterEntries.length > 0);
      if (inChapterMode) {
        const isWide = window.innerWidth >= 1280;
        const targetX = isWide ? 2.1 : 0;
        cameraGoalRef.current.target.set(targetX, 0.35, 0);
        cameraGoalRef.current.pos.set(targetX, 5.2, 10.6);
      } else {
        cameraGoalRef.current.pos.copy(defaultCamPos);
        cameraGoalRef.current.target.set(0, 0.1, 0);
      }
      cameraGoalRef.current.active = true;
    };

    const _sph = new THREE.Spherical();
    const applySphericalStep = (dAzimuth: number, dPolar: number, zoomFactor = 1) => {
      cameraGoalRef.current.active = false;
      _v3A.copy(camera.position).sub(controls.target);
      _sph.setFromVector3(_v3A);
      _sph.theta += dAzimuth;
      _sph.phi = THREE.MathUtils.clamp(
        _sph.phi + dPolar,
        controls.minPolarAngle,
        controls.maxPolarAngle
      );
      _sph.radius = THREE.MathUtils.clamp(
        _sph.radius * zoomFactor,
        controls.minDistance,
        controls.maxDistance
      );
      _v3A.setFromSpherical(_sph);
      camera.position.copy(controls.target).add(_v3A);
      controls.update();
    };

    const animateSphericalGoal = (dAzimuth: number, dPolar: number, zoomFactor = 1) => {
      _v3A.copy(camera.position).sub(controls.target);
      _sph.setFromVector3(_v3A);
      _sph.theta += dAzimuth;
      _sph.phi = THREE.MathUtils.clamp(
        _sph.phi + dPolar,
        controls.minPolarAngle,
        controls.maxPolarAngle
      );
      _sph.radius = THREE.MathUtils.clamp(
        _sph.radius * zoomFactor,
        controls.minDistance,
        controls.maxDistance
      );
      _v3A.setFromSpherical(_sph);
      cameraGoalRef.current.pos.copy(controls.target).add(_v3A);
      cameraGoalRef.current.target.copy(controls.target);
      cameraGoalRef.current.active = true;
    };

    if (orbitHandleRef) {
      orbitHandleRef.current = {
        rotateBy: (dAz, dPol) => applySphericalStep(dAz, dPol, 1),
        zoomBy: (scale) => applySphericalStep(0, 0, scale),
        hoverAtScreen: (cx, cy) => performHoverAtScreen(cx, cy),
        selectAtScreen: (cx, cy) => performSelectAtScreen(cx, cy),
        nudgeView: (preset) => {
          switch (preset) {
            case 'left':
              animateSphericalGoal(0.85, 0, 1);
              break;
            case 'right':
              animateSphericalGoal(-0.85, 0, 1);
              break;
            case 'up':
              animateSphericalGoal(0, -0.32, 1);
              break;
            case 'down':
              animateSphericalGoal(0, 0.28, 1);
              break;
            case 'in':
              animateSphericalGoal(0, 0, 0.72);
              break;
            case 'out':
              animateSphericalGoal(0, 0, 1.35);
              break;
            case 'top':
              cameraGoalRef.current.pos.set(0, 17.5, 2.2);
              cameraGoalRef.current.target.set(0, 0.1, 0);
              cameraGoalRef.current.active = true;
              break;
            case 'reset':
              resetHandlerRef.current?.();
              break;
          }
        },
      };
    }

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ── Main Animation Loop ───────────────────────────────────────────
    let rafId = 0;
    let timeoutId = 0;
    let disposed = false;
    let prevTime = performance.now();
    let elapsed = 0;
    let labelTick = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - prevTime) / 1000, 0.08);
      prevTime = now;
      elapsed += dt;

      const curSelected = selectedIdRef.current;
      const curHighlighted = highlightedRef.current;
      const curLayer = activeLayerRef.current;
      const curExplode = explodeRef.current;
      const shouldRotate = autoRotateRef.current && !isSoftwareGl;
      const isBlueprint = blueprintRef.current;

      // Central core rotation & gentle energy breathing
      innerBindu.rotation.y += dt * (shouldRotate ? 0.62 : 0.14);
      innerBindu.rotation.x += dt * (shouldRotate ? 0.25 : 0.05);
      outerCage.rotation.y -= dt * (shouldRotate ? 0.28 : 0.06);
      gyro1.rotation.z += dt * (shouldRotate ? 0.42 : 0.08);
      gyro2.rotation.x -= dt * (shouldRotate ? 0.34 : 0.06);
      glyphDisc.rotation.z += dt * (shouldRotate ? 0.11 : 0.02);

      // Stark HUD gimbal segmented arcs counter-rotation
      const bpBoost = isBlueprint ? 1.55 : 1;
      gimbalArcs.forEach((arc) => {
        arc.mesh.rotation.x += dt * arc.rx * bpBoost;
        arc.mesh.rotation.y += dt * arc.ry * bpBoost;
        arc.mesh.rotation.z += dt * arc.rz * bpBoost;
      });
      gimbalCyanMat.opacity = THREE.MathUtils.damp(gimbalCyanMat.opacity, isBlueprint ? 0.78 : 0.42, 6, dt);
      gimbalGoldMat.opacity = THREE.MathUtils.damp(gimbalGoldMat.opacity, isBlueprint ? 0.22 : 0.36, 6, dt);
      projConeMat.opacity = THREE.MathUtils.damp(projConeMat.opacity, isBlueprint ? 0.072 : 0.036, 6, dt);
      projConeMat.color.setHex(isBlueprint ? 0x22d3ee : 0x38bdf8);
      innerBinduMat.wireframe = isBlueprint;
      emitterInnerMat.emissiveIntensity = THREE.MathUtils.damp(
        emitterInnerMat.emissiveIntensity,
        isBlueprint ? 1.3 : 0.72,
        6,
        dt
      );

      // Holographic Laser Scan Plane animation (on-demand sweep or subtle idle pulse)
      let scanY = -999;
      if (scanActiveRef.current.active) {
        const p = (now - scanActiveRef.current.startTime) / 2200;
        if (p >= 1) {
          scanActiveRef.current.active = false;
          scanRingMat.opacity = 0;
          scanDiscMat.opacity = 0;
        } else {
          const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          scanY = THREE.MathUtils.lerp(-3.2, 3.6, eased);
          scanRing.position.y = scanY;
          scanDisc.position.y = scanY;
          const waveFade = Math.sin(p * Math.PI);
          scanRingMat.opacity = waveFade * 0.92;
          scanDiscMat.opacity = waveFade * 0.16;
          scanRingMat.color.setHex(isBlueprint ? 0xfbbf24 : 0x22d3ee);
          scanDiscMat.color.setHex(isBlueprint ? 0xfbbf24 : 0x38bdf8);
        }
      } else {
        scanRingMat.opacity = THREE.MathUtils.damp(scanRingMat.opacity, 0, 8, dt);
        scanDiscMat.opacity = THREE.MathUtils.damp(scanDiscMat.opacity, 0, 8, dt);
      }

      if (!isSoftwareGl) {
        const pulse = Math.sin(elapsed * 2.1);
        coreLight.intensity = 2.8 + pulse * 0.45;
        innerBinduMat.emissiveIntensity = 0.85 + pulse * 0.18;

        // Expanding holographic pulse wave rings
        for (let w = 0; w < pulseWaves.length; w++) {
          const wave = pulseWaves[w];
          const progress = (elapsed * 0.22 + wave.phase) % 1;
          const scale = 0.75 + progress * 6.2;
          wave.mesh.scale.setScalar(scale);
          wave.mat.opacity = Math.sin(progress * Math.PI) * 0.28 * (1 - progress * 0.55);
        }
      } else {
        for (let w = 0; w < pulseWaves.length; w++) {
          pulseWaves[w].mat.opacity = 0;
        }
      }

      particles.rotation.y += dt * (shouldRotate ? 0.026 : 0.012);

      // Check for per-book Chapter Orbit rebuild & camera framing
      const curChapterOrbit = chapterOrbitRef.current;
      const inChapterMode = Boolean(curChapterOrbit && curChapterOrbit.chapters.length > 0);
      const nextChapterKey = curChapterOrbit
        ? `${curChapterOrbit.scripture.id}:${curChapterOrbit.chapters.map((c) => c.title).join('|')}`
        : '';
      if (nextChapterKey !== chapterBuiltKey) {
        chapterBuiltKey = nextChapterKey;
        rebuildChapterOrbit(curChapterOrbit);
        if (inChapterMode) {
          const isWide = window.innerWidth >= 1280;
          const targetX = isWide ? 2.1 : 0;
          cameraGoalRef.current.target.set(targetX, 0.35, 0);
          cameraGoalRef.current.pos.set(targetX, 5.2, 10.6);
          cameraGoalRef.current.active = true;
          scanActiveRef.current = { active: true, startTime: performance.now() };
          chapterWasActive = true;
        } else if (chapterWasActive) {
          chapterWasActive = false;
          cameraGoalRef.current.pos.copy(defaultCamPos);
          cameraGoalRef.current.target.set(0, 0.1, 0);
          cameraGoalRef.current.active = true;
        }
      }

      // Layer explode interpolation, harmonic float & rotation
      layerEntries.forEach((layer) => {
        const bobY = shouldRotate ? Math.sin(elapsed * 0.9 + layer.bobOffset) * 0.09 : 0;
        const targetY = THREE.MathUtils.lerp(layer.baseY, layer.explodedY, curExplode) + bobY;
        layer.group.position.y = THREE.MathUtils.damp(layer.group.position.y, targetY, 6, dt);

        // Flatten tilt slightly when fully exploded for clean architectural stack view
        const targetTiltX = THREE.MathUtils.lerp(layer.baseTiltX, 0.02, curExplode * 0.85);
        const targetTiltZ = THREE.MathUtils.lerp(layer.baseTiltZ, 0.0, curExplode * 0.85);
        layer.group.rotation.x = THREE.MathUtils.damp(layer.group.rotation.x, targetTiltX, 5, dt);
        layer.group.rotation.z = THREE.MathUtils.damp(layer.group.rotation.z, targetTiltZ, 5, dt);

        if (shouldRotate && !curSelected && !inChapterMode) {
          layer.group.rotation.y += dt * layer.rotSpeed;
        }

        const isLayerActive = curLayer === 'all' || curLayer === layer.id;
        const ringOpacityTarget = inChapterMode
          ? 0.07
          : isLayerActive
            ? isBlueprint
              ? 0.86
              : 0.68
            : 0.14;
        const subOpacityTarget = inChapterMode
          ? 0.02
          : isLayerActive
            ? isBlueprint
              ? 0.42
              : 0.24
            : 0.04;
        layer.ringMat.opacity = THREE.MathUtils.damp(layer.ringMat.opacity, ringOpacityTarget, 7, dt);
        layer.subRingMat.opacity = THREE.MathUtils.damp(
          layer.subRingMat.opacity,
          subOpacityTarget,
          7,
          dt
        );
      });

      // Animate Per-Book Chapter Orbit when active
      if (inChapterMode && chapterEntries.length > 0) {
        const s = THREE.MathUtils.damp(chapterRoot.scale.x, 1, 7, dt);
        chapterRoot.scale.setScalar(s);
        if (shouldRotate && hoveredChapterIdx === null) {
          chapterRoot.rotation.y += dt * 0.11;
        }
        if (chapterCoreMesh) {
          chapterCoreMesh.rotation.y += dt * 0.55;
          chapterCoreMesh.rotation.x -= dt * 0.22;
        }
        if (chapterRingMeshes[0]) {
          chapterRingMeshes[0].rotation.z += dt * 0.35;
        }
        const activeChIdx = curChapterOrbit?.activeIndex ?? null;
        for (let i = 0; i < chapterEntries.length; i++) {
          const ch = chapterEntries[i];
          const isHov = hoveredChapterIdx === i;
          const isAct = activeChIdx === i;
          const targetScale = isAct ? 1.55 : isHov ? 1.42 : 1;
          ch.currentScale = THREE.MathUtils.damp(ch.currentScale, targetScale, 10, dt);
          ch.group.scale.setScalar(ch.currentScale);
          ch.bodyMat.emissiveIntensity = THREE.MathUtils.damp(
            ch.bodyMat.emissiveIntensity,
            isAct ? 1.35 : isHov ? 1.15 : 0.45,
            8,
            dt
          );
          ch.haloMat.opacity = THREE.MathUtils.damp(
            ch.haloMat.opacity,
            isAct || isHov ? 0.98 : 0.52,
            8,
            dt
          );
          ch.spokeMat.opacity = THREE.MathUtils.damp(
            ch.spokeMat.opacity,
            isAct ? 0.85 : isHov ? 0.65 : 0.18,
            8,
            dt
          );
          ch.haloMesh.rotation.z -= dt * (isAct || isHov ? 1.4 : 0.45);
        }
      }

      // Individual node visual states & subtle crystal self-rotation
      const activeFocusId = hoveredId || curSelected;
      const focusNodeData = activeFocusId ? nodeEntries.get(activeFocusId)?.data : null;

      nodeEntries.forEach((entry, id) => {
        const isSelected = id === curSelected;
        const isHovered = id === hoveredId;
        const isHighlighted = curHighlighted.has(id);
        const isLinked =
          focusNodeData &&
          (focusNodeData.linkedIds.includes(id) || entry.data.linkedIds.includes(focusNodeData.id));
        const inLayerFilter = curLayer === 'all' || entry.layerId === curLayer;

        // Check if active laser scan ring is passing through this planet's height
        const nodeWorldY = entry.group.parent ? entry.group.parent.position.y + 0.2 : 0;
        const hitByScan = scanY > -100 && Math.abs(nodeWorldY - scanY) < 0.72;

        entry.bodyMat.wireframe = isBlueprint;

        if (!isSoftwareGl) {
          const boost = isSelected || isHovered || hitByScan ? 2.6 : 1;
          entry.bodyMesh.rotation.y += dt * entry.spinSpeed * boost;
          entry.bodyMesh.rotation.x += dt * entry.spinSpeed * 0.35 * boost;
          entry.haloMesh.rotation.z -= dt * entry.spinSpeed * 0.8 * boost;
        }

        const targetScale = isSelected
          ? entry.baseScale * 1.65
          : isHovered
            ? entry.baseScale * 1.48
            : hitByScan
              ? entry.baseScale * 1.42
              : isHighlighted
                ? entry.baseScale * 1.38
                : isLinked
                  ? entry.baseScale * 1.24
                  : entry.baseScale;

        entry.currentScale = THREE.MathUtils.damp(entry.currentScale, targetScale, 10, dt);
        entry.group.scale.setScalar(entry.currentScale);

        const emissiveTarget = isSelected
          ? 1.25
          : isHovered || hitByScan
            ? 1.15
            : isHighlighted
              ? 0.85
              : isLinked
                ? 0.62
                : inLayerFilter
                  ? isBlueprint
                    ? 0.75
                    : 0.26
                  : 0.06;

        const opacityTarget = inChapterMode
          ? 0.08
          : isSelected || isHovered || isHighlighted || isLinked || inLayerFilter || hitByScan
            ? 0.98
            : 0.2;

        entry.bodyMat.emissiveIntensity = THREE.MathUtils.damp(
          entry.bodyMat.emissiveIntensity,
          inChapterMode ? 0.04 : emissiveTarget,
          8,
          dt
        );
        entry.bodyMat.opacity = THREE.MathUtils.damp(entry.bodyMat.opacity, opacityTarget, 8, dt);
        (entry.glowSprite.material as THREE.SpriteMaterial).opacity = THREE.MathUtils.damp(
          (entry.glowSprite.material as THREE.SpriteMaterial).opacity,
          inChapterMode
            ? 0.04
            : isSelected || isHovered || hitByScan
              ? 0.98
              : isHighlighted || isLinked
                ? 0.78
                : inLayerFilter
                  ? isBlueprint
                    ? 0.32
                    : 0.52
                  : 0.1,
          8,
          dt
        );
        entry.haloMat.opacity = THREE.MathUtils.damp(
          entry.haloMat.opacity,
          inChapterMode
            ? 0.04
            : isSelected || isHovered || isHighlighted || hitByScan
              ? 0.98
              : isLinked
                ? 0.78
                : inLayerFilter
                  ? 0.58
                  : 0.08,
          8,
          dt
        );
      });

      // Keep cross-reference arcs synced when focus changes or rings move
      const arcKey = inChapterMode
        ? 'chapter-mode'
        : `${activeFocusId || ''}|${curExplode.toFixed(2)}|${shouldRotate ? Math.floor(now / 120) : 0}`;
      if (arcKey !== lastArcKey) {
        lastArcKey = arcKey;
        rebuildArcs(inChapterMode ? null : activeFocusId);
      }

      // Smooth camera transition if active
      if (cameraGoalRef.current.active) {
        camera.position.lerp(cameraGoalRef.current.pos, 1 - Math.exp(-5.5 * dt));
        controls.target.lerp(cameraGoalRef.current.target, 1 - Math.exp(-5.5 * dt));
        if (
          camera.position.distanceTo(cameraGoalRef.current.pos) < 0.08 &&
          controls.target.distanceTo(cameraGoalRef.current.target) < 0.08
        ) {
          cameraGoalRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      // Update projected DOM labels periodically (crisp typography, no canvas blur)
      labelTick++;
      if (labelTick % (isSoftwareGl ? 1 : 2) === 0) {
        if (inChapterMode && hoveredChapterIdx !== null && chapterEntries[hoveredChapterIdx]) {
          const entry = chapterEntries[hoveredChapterIdx];
          entry.group.getWorldPosition(_v3A);
          const screen = projectWorldToScreen(_v3A);
          setHoveredLabel({
            visible: screen.visible,
            x: screen.x,
            y: screen.y,
            title: `${entry.chapter.label} · ${entry.chapter.title}`,
            sanskrit: curChapterOrbit?.scripture.sanskrit || '',
            categoryLabel: 'Tap or Pinch to open chapter',
          });
        } else if (!inChapterMode && hoveredId && nodeEntries.has(hoveredId)) {
          const entry = nodeEntries.get(hoveredId)!;
          entry.group.getWorldPosition(_v3A);
          const screen = projectWorldToScreen(_v3A);
          setHoveredLabel({
            visible: screen.visible,
            x: screen.x,
            y: screen.y,
            title: entry.data.title,
            sanskrit: entry.data.sanskrit,
            categoryLabel: entry.data.categoryLabel,
          });
        } else {
          setHoveredLabel((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        }

        if (
          inChapterMode &&
          curChapterOrbit?.activeIndex !== null &&
          curChapterOrbit?.activeIndex !== undefined &&
          curChapterOrbit.activeIndex !== hoveredChapterIdx &&
          chapterEntries[curChapterOrbit.activeIndex]
        ) {
          const entry = chapterEntries[curChapterOrbit.activeIndex];
          entry.group.getWorldPosition(_v3A);
          const screen = projectWorldToScreen(_v3A);
          setSelectedLabel({
            visible: screen.visible,
            x: screen.x,
            y: screen.y,
            title: `${entry.chapter.label} · ${entry.chapter.title}`,
            sanskrit: '',
            categoryLabel: 'Active Chapter',
          });
        } else if (!inChapterMode && curSelected && nodeEntries.has(curSelected) && curSelected !== hoveredId) {
          const entry = nodeEntries.get(curSelected)!;
          entry.group.getWorldPosition(_v3A);
          const screen = projectWorldToScreen(_v3A);
          setSelectedLabel({
            visible: screen.visible,
            x: screen.x,
            y: screen.y,
            title: entry.data.title,
            sanskrit: entry.data.sanskrit,
            categoryLabel: entry.data.categoryLabel,
          });
        } else {
          setSelectedLabel((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        }
      }

      if (isSoftwareGl) afterDraw(tick);
      else rafId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', cancelCameraGoal);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      rebuildArcs(null);
      clearChapterOrbit();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        const mat = (obj as THREE.Mesh).material;
        if (Array.isArray(mat)) {
          mat.forEach((m) => m.dispose());
        } else if (mat) {
          mat.dispose();
        }
      });
      floorTex.dispose();
      glyphTex.dispose();
      sunTex.dispose();
      planetTextures.forEach((t) => t.dispose());
      glowTextures.forEach((t) => t.dispose());
      envTex.dispose();
      controls.dispose();
      renderer.dispose();
      if (orbitHandleRef) {
        orbitHandleRef.current = null;
      }
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [orbitHandleRef]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050811]">
      {/* Dedicated empty container for WebGL canvas */}
      <div ref={containerRef} className="h-full w-full" />

      {/* Fallback when WebGL context is lost */}
      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#050811]/95 p-6 text-center">
          <div className="max-w-md border border-slate-700/60 bg-[#0a1120] p-6">
            <h2 className="text-lg font-semibold text-amber-300">Display context paused</h2>
            <p className="mt-2 text-sm text-slate-300">
              Your device temporarily paused 3D graphics. You can still browse every scripture in the Canon view or reload this page to restore the observatory.
            </p>
          </div>
        </div>
      )}

      {/* Projected crisp DOM label for hovered 3D node */}
      {hoveredLabel.visible && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[135%] whitespace-nowrap border border-amber-400/50 bg-[#080e1b]/95 px-3 py-1.5 shadow-lg"
          style={{
            left: `${hoveredLabel.x}px`,
            top: `${hoveredLabel.y}px`,
          }}
        >
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-amber-200">{hoveredLabel.title}</span>
            <span className="font-sanskrit text-xs text-slate-300">{hoveredLabel.sanskrit}</span>
          </div>
          <div className="text-[11px] text-slate-400">{hoveredLabel.categoryLabel}</div>
        </div>
      )}

      {/* Projected crisp DOM marker for selected 3D node */}
      {selectedLabel.visible && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[135%] whitespace-nowrap border border-sky-400/50 bg-[#080e1b]/95 px-2.5 py-1"
          style={{
            left: `${selectedLabel.x}px`,
            top: `${selectedLabel.y}px`,
          }}
        >
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-semibold text-sky-200">{selectedLabel.title}</span>
            <span className="font-sanskrit text-[11px] text-slate-300">{selectedLabel.sanskrit}</span>
          </div>
        </div>
      )}
    </div>
  );
}
