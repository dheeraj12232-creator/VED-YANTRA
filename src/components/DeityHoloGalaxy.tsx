import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { DEITY_GROUPS } from '../data/deities';
import type { DeityGroup, DeityNode, KotiCategory } from '../types/scripture';

interface DeityHoloGalaxyProps {
  deities: DeityNode[];
  groupFilter: DeityGroup | 'all';
  kotiFilter?: KotiCategory | 'all33' | null;
  onSelectDeity: (deity: DeityNode) => void;
  compact?: boolean;
}

interface LabelState {
  visible: boolean;
  x: number;
  y: number;
  name: string;
  sanskrit: string;
  universe: string;
  color: string;
}

const _v3Proj = new THREE.Vector3();
const _v3World = new THREE.Vector3();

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

function createDeityFloorTexture(maxAnisotropy: number, accentHex = '#e8b04b'): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  ctx.clearRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(c, c, 12, c, c, c);
  grad.addColorStop(0, `${accentHex}38`);
  grad.addColorStop(0.32, `${accentHex}14`);
  grad.addColorStop(0.7, 'rgba(122, 199, 232, 0.05)');
  grad.addColorStop(1, 'rgba(5, 8, 17, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const radii = [95, 175, 255, 340, 425, 488];
  radii.forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx % 2 === 0 ? 'rgba(232, 176, 75, 0.34)' : 'rgba(122, 199, 232, 0.2)';
    ctx.lineWidth = idx === 2 || idx === 5 ? 1.6 : 1;
    ctx.stroke();
  });

  // 8-point sacred lotus compass
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * 95, c + Math.sin(a) * 95);
    ctx.lineTo(c + Math.cos(a) * 425, c + Math.sin(a) * 425);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(244, 207, 130, 0.16)' : 'rgba(122, 199, 232, 0.09)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Fine outer tick marks
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    const isMajor = i % 10 === 0;
    const inner = isMajor ? 404 : 415;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * inner, c + Math.sin(a) * inner);
    ctx.lineTo(c + Math.cos(a) * 425, c + Math.sin(a) * 425);
    ctx.strokeStyle = isMajor ? 'rgba(244, 207, 130, 0.62)' : 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = isMajor ? 2 : 1;
    ctx.stroke();
  }

  // Subtle Devanagari cardinal labels
  const cardinals = ['देव', 'शक्ति', 'लोक', 'वेद'];
  ctx.font = '600 22px "Noto Serif Devanagari", serif';
  ctx.fillStyle = 'rgba(244, 207, 130, 0.65)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  cardinals.forEach((glyph, idx) => {
    const a = (idx / 4) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(c + Math.cos(a) * 145, c + Math.sin(a) * 145);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(glyph, 0, 0);
    ctx.restore();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

const GROUP_ORBIT_META: Record<
  DeityGroup,
  { radius: number; y: number; tiltX: number; tiltZ: number; color: number; speed: number }
> = {
  vedic: { radius: 2.95, y: 1.05, tiltX: 0.08, tiltZ: -0.05, color: 0xf59e0b, speed: 0.08 },
  trimurti: { radius: 4.35, y: 0.15, tiltX: -0.06, tiltZ: 0.06, color: 0x38bdf8, speed: -0.058 },
  devi: { radius: 5.6, y: -0.68, tiltX: 0.05, tiltZ: 0.04, color: 0xf472b6, speed: 0.046 },
  avatars: { radius: 6.75, y: -1.45, tiltX: -0.04, tiltZ: -0.05, color: 0x34d399, speed: -0.036 },
};

export function DeityHoloGalaxy({
  deities,
  groupFilter,
  kotiFilter = null,
  onSelectDeity,
  compact = false,
}: DeityHoloGalaxyProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<LabelState>({
    visible: false,
    x: 0,
    y: 0,
    name: '',
    sanskrit: '',
    universe: '',
    color: '#e8b04b',
  });
  const groupFilterRef = useRef<DeityGroup | 'all'>(groupFilter);
  const kotiFilterRef = useRef<KotiCategory | 'all33' | null>(kotiFilter);
  const onSelectRef = useRef(onSelectDeity);
  const deitiesRef = useRef<DeityNode[]>(deities);

  useEffect(() => {
    groupFilterRef.current = groupFilter;
  }, [groupFilter]);

  useEffect(() => {
    kotiFilterRef.current = kotiFilter;
  }, [kotiFilter]);

  useEffect(() => {
    onSelectRef.current = onSelectDeity;
  }, [onSelectDeity]);

  useEffect(() => {
    deitiesRef.current = deities;
  }, [deities]);

  const initialCompactRef = useRef(compact);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = mount.clientWidth || 800;
    const height = mount.clientHeight || 420;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x050811, 0);
    mount.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050811, 0.036);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const startCompact = initialCompactRef.current;
    camera.position.set(0, startCompact ? 5.6 : 6.2, startCompact ? 13.8 : 14.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 5.5;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.14;
    controls.target.set(0, -0.15, 0);
    controls.update();

    // Lighting rig
    scene.add(new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.95));
    const keyLight = new THREE.DirectionalLight(0xffe0a8, 2.1);
    keyLight.position.set(9, 12, 9);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rimLight.position.set(-10, 5, -9);
    scene.add(rimLight);
    const coreLight = new THREE.PointLight(0xe8b04b, 3.0, 18, 1.4);
    coreLight.position.set(0, 0.6, 0);
    scene.add(coreLight);

    // Floor hologram projection disc
    const floorTex = createDeityFloorTexture(maxAnisotropy);
    const floorGeo = new THREE.PlaneGeometry(20, 20);
    const floorMat = new THREE.MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      depthWrite: false,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -2.85;
    scene.add(floorMesh);

    // Subtle holographic vertical light cone rising from emitter
    const beamGeo = new THREE.CylinderGeometry(4.2, 1.2, 5.2, 32, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xe8b04b,
      transparent: true,
      opacity: 0.045,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.y = -0.3;
    scene.add(beamMesh);

    // Root galaxy assembly
    const root = new THREE.Group();
    scene.add(root);

    // Central Yantra core
    const coreGroup = new THREE.Group();
    coreGroup.position.y = 0.2;
    root.add(coreGroup);

    const coreOcta = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.MeshPhysicalMaterial({
        color: 0xfde68a,
        emissive: 0xd97706,
        emissiveIntensity: 0.9,
        metalness: 0.9,
        roughness: 0.14,
        clearcoat: 1,
      })
    );
    coreGroup.add(coreOcta);

    const coreCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.05, 0),
      new THREE.MeshStandardMaterial({
        color: 0xe8b04b,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      })
    );
    coreGroup.add(coreCage);

    const coreGyro1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.32, 0.02, 10, 64),
      new THREE.MeshStandardMaterial({
        color: 0xe8b04b,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    coreGyro1.rotation.x = Math.PI / 2.2;
    coreGroup.add(coreGyro1);

    const coreGyro2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.016, 10, 64),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        metalness: 0.85,
        roughness: 0.22,
        transparent: true,
        opacity: 0.72,
      })
    );
    coreGyro2.rotation.y = Math.PI / 3;
    coreGroup.add(coreGyro2);

    // Orbiting sparks on gyros
    const sparkGeo = new THREE.OctahedronGeometry(0.055, 0);
    const sparkGoldMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
    const sparkCyanMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
    for (let s = 0; s < 2; s++) {
      const a = s * Math.PI;
      const g1 = new THREE.Mesh(sparkGeo, sparkGoldMat);
      g1.position.set(Math.cos(a) * 1.32, Math.sin(a) * 1.32, 0);
      coreGyro1.add(g1);
      const g2 = new THREE.Mesh(sparkGeo, sparkCyanMat);
      g2.position.set(Math.cos(a + Math.PI / 2) * 1.52, Math.sin(a + Math.PI / 2) * 1.52, 0);
      coreGyro2.add(g2);
    }

    // Expanding pulse waves
    const pulseGeo = new THREE.TorusGeometry(1, 0.015, 8, 96);
    const pulseWaves: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = [];
    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xe8b04b : 0x38bdf8,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(pulseGeo, mat);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.y = -0.1;
      coreGroup.add(mesh);
      pulseWaves.push({ mesh, mat, phase: i / 3 });
    }

    // Ambient floating star particles
    const pCount = 220;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const r = 2.2 + Math.random() * 10.5;
      const t = Math.random() * Math.PI * 2;
      pPos[i * 3] = Math.cos(t) * r;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
      pPos[i * 3 + 2] = Math.sin(t) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xe8b04b,
      size: 0.055,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const stars = new THREE.Points(pGeo, pMat);
    scene.add(stars);

    // Build 4 concentric orbital rings for all 55 deities
    interface RingEntry {
      id: DeityGroup;
      group: THREE.Group;
      ringMat: THREE.MeshStandardMaterial;
      subMat: THREE.MeshBasicMaterial;
      baseY: number;
      speed: number;
      bobOffset: number;
    }

    interface NodeEntry {
      deity: DeityNode;
      group: THREE.Group;
      body: THREE.Mesh;
      halo: THREE.Mesh;
      bodyMat: THREE.MeshPhysicalMaterial;
      haloMat: THREE.MeshBasicMaterial;
      baseScale: number;
      currentScale: number;
      spinSpeed: number;
    }

    const ringEntries: RingEntry[] = [];
    const nodeEntries = new Map<string, NodeEntry>();
    const hitMeshes: THREE.Object3D[] = [];

    const geoVedic = new THREE.OctahedronGeometry(0.24, 0);
    const geoTrimurti = new THREE.DodecahedronGeometry(0.22, 0);
    const geoDevi = new THREE.OctahedronGeometry(0.21, 1);
    const geoAvatars = new THREE.TetrahedronGeometry(0.22, 0);
    const haloGeo = new THREE.TorusGeometry(0.32, 0.015, 8, 28);
    const hitGeo = new THREE.SphereGeometry(0.45, 8, 8);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    DEITY_GROUPS.forEach((gMeta, gIdx) => {
      const meta = GROUP_ORBIT_META[gMeta.id];
      const group = new THREE.Group();
      group.position.y = meta.y;
      group.rotation.x = meta.tiltX;
      group.rotation.z = meta.tiltZ;
      root.add(group);

      const ringMat = new THREE.MeshStandardMaterial({
        color: meta.color,
        metalness: 0.85,
        roughness: 0.25,
        transparent: true,
        opacity: 0.56,
      });
      const ringMesh = new THREE.Mesh(
        new THREE.TorusGeometry(meta.radius, 0.02, 10, 112),
        ringMat
      );
      ringMesh.rotation.x = Math.PI / 2;
      group.add(ringMesh);

      const subMat = new THREE.MeshBasicMaterial({
        color: meta.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      });
      const subMesh = new THREE.Mesh(
        new THREE.RingGeometry(meta.radius - 0.12, meta.radius - 0.1, 96),
        subMat
      );
      subMesh.rotation.x = Math.PI / 2;
      subMesh.position.y = -0.05;
      group.add(subMesh);

      ringEntries.push({
        id: gMeta.id,
        group,
        ringMat,
        subMat,
        baseY: meta.y,
        speed: meta.speed,
        bobOffset: gIdx * 1.3,
      });

      const members = deitiesRef.current.filter((d) => d.group === gMeta.id);
      members.forEach((deity, idx) => {
        const angle = (idx / Math.max(1, members.length)) * Math.PI * 2 + gIdx * 0.4;
        const nGroup = new THREE.Group();
        nGroup.position.set(Math.cos(angle) * meta.radius, 0, Math.sin(angle) * meta.radius);
        group.add(nGroup);

        const bodyGeo =
          gMeta.id === 'vedic'
            ? geoVedic
            : gMeta.id === 'trimurti'
              ? geoTrimurti
              : gMeta.id === 'devi'
                ? geoDevi
                : geoAvatars;

        const color = new THREE.Color(deity.accentHex);
        const bodyMat = new THREE.MeshPhysicalMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.42,
          metalness: 0.65,
          roughness: 0.2,
          clearcoat: 0.9,
          transparent: true,
          opacity: 0.96,
        });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        nGroup.add(body);

        const haloMat = new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.rotation.x = Math.PI / 2;
        nGroup.add(halo);

        const hit = new THREE.Mesh(hitGeo, hitMat);
        hit.userData.deityId = deity.id;
        hit.layers.set(1);
        nGroup.add(hit);
        hitMeshes.push(hit);

        nodeEntries.set(deity.id, {
          deity,
          group: nGroup,
          body,
          halo,
          bodyMat,
          haloMat,
          baseScale: gMeta.id === 'trimurti' ? 1.15 : 1,
          currentScale: gMeta.id === 'trimurti' ? 1.15 : 1,
          spinSpeed: 0.45 + (idx % 4) * 0.14,
        });
      });
    });

    // Raycasting
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2(-99, -99);
    let hoveredId: string | null = null;
    let downPos = { x: 0, y: 0 };
    let lastCheck = 0;

    const updatePointer = (cx: number, cy: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((cx - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((cy - rect.top) / rect.height) * 2 + 1;
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastCheck < 30) return;
      lastCheck = now;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const next = hits.length > 0 ? String(hits[0].object.userData.deityId || '') : null;
      if (next !== hoveredId) {
        hoveredId = next;
        renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
        if (!hoveredId) {
          setLabel((p) => (p.visible ? { ...p, visible: false } : p));
        }
      }
    };

    const onDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onUp = (e: PointerEvent) => {
      renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 12) return;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const id = String(hits[0].object.userData.deityId || '');
        const found = nodeEntries.get(id);
        if (found) onSelectRef.current(found.deity);
      }
    };

    const onLeave = () => {
      hoveredId = null;
      renderer.domElement.style.cursor = 'grab';
      setLabel((p) => (p.visible ? { ...p, visible: false } : p));
    };

    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointerleave', onLeave);
    renderer.domElement.style.cursor = 'grab';

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 800;
      const h = mount.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    let disposed = false;
    let rafId = 0;
    let timeoutId = 0;
    let prev = performance.now();
    let elapsed = 0;
    let labelTick = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 85);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) timeoutId = window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 85);
        }
      };
      timeoutId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;
      elapsed += dt;

      const curFilter = groupFilterRef.current;

      coreOcta.rotation.y += dt * (isSoftwareGl ? 0.15 : 0.72);
      coreOcta.rotation.x += dt * (isSoftwareGl ? 0.06 : 0.28);
      coreCage.rotation.y -= dt * (isSoftwareGl ? 0.06 : 0.34);
      coreGyro1.rotation.z += dt * (isSoftwareGl ? 0.1 : 0.52);
      coreGyro2.rotation.x -= dt * (isSoftwareGl ? 0.08 : 0.4);
      stars.rotation.y += dt * 0.025;

      if (!isSoftwareGl) {
        const breath = Math.sin(elapsed * 2.2);
        coreLight.intensity = 3.0 + breath * 0.5;
        for (let i = 0; i < pulseWaves.length; i++) {
          const w = pulseWaves[i];
          const p = (elapsed * 0.24 + w.phase) % 1;
          w.mesh.scale.setScalar(0.8 + p * 6.4);
          w.mat.opacity = Math.sin(p * Math.PI) * 0.32 * (1 - p * 0.55);
        }
      }

      const curKotiNow = kotiFilterRef.current;
      ringEntries.forEach((ring) => {
        const groupMatches = curFilter === 'all' || curFilter === ring.id;
        let kotiHasMembers = true;
        if (curKotiNow) {
          kotiHasMembers = false;
          nodeEntries.forEach((n) => {
            if (n.deity.group !== ring.id) return;
            if (
              curKotiNow === 'all33' ? Boolean(n.deity.kotiGroup) : n.deity.kotiGroup === curKotiNow
            ) {
              kotiHasMembers = true;
            }
          });
        }
        const active = groupMatches && kotiHasMembers;
        ring.ringMat.opacity = THREE.MathUtils.damp(ring.ringMat.opacity, active ? 0.62 : 0.1, 7, dt);
        ring.subMat.opacity = THREE.MathUtils.damp(ring.subMat.opacity, active ? 0.18 : 0.03, 7, dt);
        if (!isSoftwareGl) {
          ring.group.rotation.y += dt * ring.speed * (hoveredId ? 0.25 : 1);
          ring.group.position.y = ring.baseY + Math.sin(elapsed * 1.0 + ring.bobOffset) * 0.1;
        }
      });

      nodeEntries.forEach((entry, id) => {
        const isHover = id === hoveredId;
        const curKoti = kotiFilterRef.current;
        const matchesKoti =
          !curKoti ||
          (curKoti === 'all33' ? Boolean(entry.deity.kotiGroup) : entry.deity.kotiGroup === curKoti);
        const matchesGroup = curFilter === 'all' || entry.deity.group === curFilter;
        const active = matchesGroup && matchesKoti;
        if (!isSoftwareGl) {
          const boost = isHover ? 2.6 : 1;
          entry.body.rotation.y += dt * entry.spinSpeed * boost;
          entry.body.rotation.x += dt * entry.spinSpeed * 0.4 * boost;
          entry.halo.rotation.z -= dt * entry.spinSpeed * 0.85 * boost;
        }
        const targetS = isHover ? entry.baseScale * 1.72 : active ? entry.baseScale : entry.baseScale * 0.78;
        entry.currentScale = THREE.MathUtils.damp(entry.currentScale, targetS, 10, dt);
        entry.group.scale.setScalar(entry.currentScale);

        entry.bodyMat.emissiveIntensity = THREE.MathUtils.damp(
          entry.bodyMat.emissiveIntensity,
          isHover ? 1.4 : active ? 0.48 : 0.08,
          8,
          dt
        );
        entry.bodyMat.opacity = THREE.MathUtils.damp(
          entry.bodyMat.opacity,
          isHover || active ? 0.98 : 0.16,
          8,
          dt
        );
        entry.haloMat.opacity = THREE.MathUtils.damp(
          entry.haloMat.opacity,
          isHover ? 0.95 : active ? 0.5 : 0.06,
          8,
          dt
        );
      });

      controls.update();
      renderer.render(scene, camera);

      labelTick++;
      if (labelTick % (isSoftwareGl ? 1 : 2) === 0) {
        if (hoveredId && nodeEntries.has(hoveredId)) {
          const entry = nodeEntries.get(hoveredId)!;
          entry.group.getWorldPosition(_v3World);
          _v3Proj.copy(_v3World).project(camera);
          const rect = renderer.domElement.getBoundingClientRect();
          const rawX = ((_v3Proj.x + 1) / 2) * rect.width;
          const rawY = (-(_v3Proj.y - 1) / 2) * rect.height;
          const clampedX = Math.max(88, Math.min(Math.max(88, rect.width - 88), rawX));
          const clampedY = Math.max(66, Math.min(Math.max(66, rect.height - 20), rawY));
          setLabel({
            visible: _v3Proj.z >= -1 && _v3Proj.z <= 1,
            x: clampedX,
            y: clampedY,
            name: entry.deity.name,
            sanskrit: entry.deity.sanskrit,
            universe: entry.deity.universeName,
            color: entry.deity.accentHex,
          });
        } else {
          setLabel((p) => (p.visible ? { ...p, visible: false } : p));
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
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointerleave', onLeave);
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const m = (obj as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else if (m) m.dispose();
      });
      floorTex.dispose();
      envTex.dispose();
      controls.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div ref={containerRef} className="h-full w-full" />

      {label.visible && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-[140%] whitespace-nowrap border bg-[#080e1b]/95 px-3 py-1.5 shadow-xl"
          style={{
            left: `${label.x}px`,
            top: `${label.y}px`,
            borderColor: `${label.color}99`,
          }}
        >
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-white">{label.name}</span>
            <span className="font-sanskrit text-xs text-amber-200/90">{label.sanskrit}</span>
          </div>
          <div className="text-[11px]" style={{ color: label.color }}>
            {label.universe} · Click to open
          </div>
        </div>
      )}
    </div>
  );
}

interface DeityUniverseHoloProps {
  accentHex: string;
  universeName: string;
  universeSanskrit: string;
}

export function DeityUniverseHolo({
  accentHex,
  universeName,
  universeSanskrit,
}: DeityUniverseHoloProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = mount.clientWidth || 260;
    const height = mount.clientHeight || 220;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 2.2, 5.1);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.4;
    controls.target.set(0, 0, 0);
    controls.update();

    const accent = new THREE.Color(accentHex || '#e8b04b');

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.0));
    const pLight = new THREE.PointLight(accent, 3.6, 12, 1.3);
    pLight.position.set(0, 1.5, 2.2);
    scene.add(pLight);

    // Emitter projection floor
    const floorTex = createDeityFloorTexture(renderer.capabilities.getMaxAnisotropy(), accentHex);
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 5.8),
      new THREE.MeshBasicMaterial({ map: floorTex, transparent: true, depthWrite: false })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.35;
    scene.add(floor);

    // Light projection cone from floor up
    const cone = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 0.55, 2.5, 32, 1, true),
      new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    cone.position.y = -0.1;
    scene.add(cone);

    // Multi-layer holographic sacred core
    const holoGroup = new THREE.Group();
    scene.add(holoGroup);

    const innerGeo = new THREE.OctahedronGeometry(0.68, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: accent,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    holoGroup.add(inner);

    const outerCage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.18, 0),
      new THREE.MeshBasicMaterial({
        color: accent,
        wireframe: true,
        transparent: true,
        opacity: 0.3,
      })
    );
    holoGroup.add(outerCage);

    const gyro1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.42, 0.022, 10, 64),
      new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 0.5,
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    gyro1.rotation.x = Math.PI / 2.3;
    holoGroup.add(gyro1);

    const gyro2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.66, 0.016, 10, 64),
      new THREE.MeshBasicMaterial({
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.65,
      })
    );
    gyro2.rotation.y = Math.PI / 3.2;
    holoGroup.add(gyro2);

    // Stark-style segmented cyan HUD gimbal arcs
    const hudArcMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const hudArc1 = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.014, 8, 48, Math.PI * 0.55),
      hudArcMat
    );
    hudArc1.rotation.set(0.55, 0.3, 0);
    holoGroup.add(hudArc1);

    const hudArc2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.9, 0.014, 8, 48, Math.PI * 0.55),
      hudArcMat
    );
    hudArc2.rotation.set(0.55, Math.PI + 0.3, 0);
    holoGroup.add(hudArc2);

    // Gentle vertical holographic scan ring sweeping around the deity universe
    const scanRingMat = new THREE.MeshBasicMaterial({
      color: accent,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const scanRing = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.014, 8, 64), scanRingMat);
    scanRing.rotation.x = Math.PI / 2;
    scene.add(scanRing);

    // Orbiting energy sparks on gyros
    const spGeo = new THREE.OctahedronGeometry(0.065, 0);
    const spMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const sp = new THREE.Mesh(spGeo, spMat);
      sp.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0);
      gyro1.add(sp);
    }
    for (let i = 0; i < 2; i++) {
      const a = i * Math.PI;
      const sp = new THREE.Mesh(spGeo, new THREE.MeshBasicMaterial({ color: 0xbae6fd }));
      sp.position.set(Math.cos(a) * 1.66, Math.sin(a) * 1.66, 0);
      gyro2.add(sp);
    }

    // Expanding horizontal wave rings
    const waveGeo = new THREE.TorusGeometry(1, 0.018, 8, 64);
    const waves: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = [];
    for (let w = 0; w < 2; w++) {
      const wMat = new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const wMesh = new THREE.Mesh(waveGeo, wMat);
      wMesh.rotation.x = Math.PI / 2;
      wMesh.position.y = -1.2;
      scene.add(wMesh);
      waves.push({ mesh: wMesh, mat: wMat, phase: w * 0.5 });
    }

    // Orbiting dust particles
    const ptCount = 56;
    const ptPos = new Float32Array(ptCount * 3);
    for (let i = 0; i < ptCount; i++) {
      const r = 0.8 + Math.random() * 1.5;
      const a = Math.random() * Math.PI * 2;
      ptPos[i * 3] = Math.cos(a) * r;
      ptPos[i * 3 + 1] = -1.1 + Math.random() * 2.5;
      ptPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3));
    const pts = new THREE.Points(
      ptGeo,
      new THREE.PointsMaterial({ color: accent, size: 0.055, transparent: true, opacity: 0.65 })
    );
    scene.add(pts);

    const onResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 260;
      const h = mount.clientHeight || 220;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);

    let disposed = false;
    let raf = 0;
    let prev = performance.now();
    let elapsed = 0;

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - prev) / 1000, 0.08);
      prev = now;
      elapsed += dt;

      inner.rotation.y += dt * 0.85;
      inner.rotation.x += dt * 0.35;
      outerCage.rotation.y -= dt * 0.42;
      gyro1.rotation.z += dt * 0.72;
      gyro2.rotation.x -= dt * 0.56;
      hudArc1.rotation.y += dt * 0.45;
      hudArc2.rotation.y += dt * 0.45;
      pts.rotation.y += dt * 0.25;
      holoGroup.position.y = Math.sin(elapsed * 2.0) * 0.1;

      if (!isSoftwareGl) {
        const sp = (elapsed * 0.36) % 1;
        scanRing.position.y = THREE.MathUtils.lerp(-1.2, 1.35, sp);
        scanRingMat.opacity = Math.sin(sp * Math.PI) * 0.48;
        for (let i = 0; i < waves.length; i++) {
          const w = waves[i];
          const p = (elapsed * 0.42 + w.phase) % 1;
          w.mesh.scale.setScalar(0.55 + p * 2.1);
          w.mat.opacity = Math.sin(p * Math.PI) * 0.42 * (1 - p * 0.5);
        }
      }

      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) raf = window.setTimeout(tick, 90);
      else raf = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(raf);
      ro.disconnect();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
        const m = (obj as THREE.Mesh).material;
        if (Array.isArray(m)) m.forEach((x) => x.dispose());
        else if (m) m.dispose();
      });
      floorTex.dispose();
      controls.dispose();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, [accentHex]);

  return (
    <div
      className="relative flex flex-col items-center justify-center overflow-hidden"
      aria-label={`${universeName} (${universeSanskrit}) 3D hologram`}
    >
      <div ref={mountRef} className="h-52 w-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
