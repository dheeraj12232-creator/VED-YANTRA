import type {
  StoryAction,
  StoryCharacterArchetype,
  StoryScene,
  StorySetting,
} from '../types/scripture';

export interface CartoonParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  kind: 'spark' | 'petal' | 'cloud' | 'lantern';
}

export function createCartoonParticles(count = 42): CartoonParticle[] {
  const arr: CartoonParticle[] = [];
  for (let i = 0; i < count; i++) {
    arr.push({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.03,
      vy: -0.015 - Math.random() * 0.04,
      size: 2 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
      kind: i % 4 === 0 ? 'petal' : i % 7 === 0 ? 'lantern' : 'spark',
    });
  }
  return arr;
}

interface PaletteLook {
  skyTop: string;
  skyMid: string;
  skyLow: string;
  hillFar: string;
  hillNear: string;
  groundTop: string;
  groundLow: string;
  celestial: 'sun' | 'moon' | 'none';
}

const SETTING_LOOKS: Record<StorySetting, PaletteLook> = {
  kurukshetra: {
    skyTop: '#241438',
    skyMid: '#7c2d3b',
    skyLow: '#f59e42',
    hillFar: '#4c2640',
    hillNear: '#3d2224',
    groundTop: '#8f522a',
    groundLow: '#3d2010',
    celestial: 'sun',
  },
  ayodhya: {
    skyTop: '#16284d',
    skyMid: '#3a5d8f',
    skyLow: '#fcd38d',
    hillFar: '#2e4a6f',
    hillNear: '#274f48',
    groundTop: '#3e6e48',
    groundLow: '#1c3b24',
    celestial: 'sun',
  },
  kailash: {
    skyTop: '#0d1b38',
    skyMid: '#244775',
    skyLow: '#9ad0f5',
    hillFar: '#3d638f',
    hillNear: '#c7e2f5',
    groundTop: '#d7ecfa',
    groundLow: '#648db3',
    celestial: 'moon',
  },
  vaikuntha: {
    skyTop: '#121b47',
    skyMid: '#3a4194',
    skyLow: '#f4b860',
    hillFar: '#2c3b7a',
    hillNear: '#266185',
    groundTop: '#2877a3',
    groundLow: '#0e365c',
    celestial: 'sun',
  },
  forest: {
    skyTop: '#0f2936',
    skyMid: '#24585c',
    skyLow: '#9be0b5',
    hillFar: '#1d4f49',
    hillNear: '#1d6139',
    groundTop: '#3d7d3f',
    groundLow: '#183d1f',
    celestial: 'moon',
  },
  ocean: {
    skyTop: '#0b1e40',
    skyMid: '#1f5a8a',
    skyLow: '#f7c57c',
    hillFar: '#1a4a73',
    hillNear: '#1c6a99',
    groundTop: '#1477ab',
    groundLow: '#083a5c',
    celestial: 'sun',
  },
  sky: {
    skyTop: '#1b1d54',
    skyMid: '#59429c',
    skyLow: '#f7b267',
    hillFar: '#543c87',
    hillNear: '#7d5aa8',
    groundTop: '#e3cdf7',
    groundLow: '#7d62a8',
    celestial: 'sun',
  },
  palace: {
    skyTop: '#221536',
    skyMid: '#592954',
    skyLow: '#e8a858',
    hillFar: '#40223e',
    hillNear: '#5e2c3e',
    groundTop: '#7a3f34',
    groundLow: '#361a1b',
    celestial: 'moon',
  },
  temple: {
    skyTop: '#1a1c3d',
    skyMid: '#5e3c6b',
    skyLow: '#f6bc6e',
    hillFar: '#3d2a4d',
    hillNear: '#3b3240',
    groundTop: '#735338',
    groundLow: '#302116',
    celestial: 'sun',
  },
  hermitage: {
    skyTop: '#182b47',
    skyMid: '#4f6d82',
    skyLow: '#f2ca8f',
    hillFar: '#375866',
    hillNear: '#2c5c43',
    groundTop: '#5c8241',
    groundLow: '#2b4720',
    celestial: 'sun',
  },
};

function inferSetting(scene?: StoryScene): StorySetting {
  if (scene?.setting) return scene.setting;
  const mood = scene?.mood;
  if (mood === 'battle') return 'kurukshetra';
  if (mood === 'ocean') return 'ocean';
  if (mood === 'forest') return 'forest';
  if (mood === 'palace') return 'palace';
  if (mood === 'cosmic') return 'sky';
  if (mood === 'storm') return 'kailash';
  if (mood === 'devotion') return 'temple';
  if (mood === 'wisdom') return 'hermitage';
  return 'ayodhya';
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, alpha = 0.28) {
  ctx.save();
  ctx.fillStyle = `rgba(255, 245, 230, ${alpha})`;
  ctx.beginPath();
  ctx.arc(x, y, s * 0.72, 0, Math.PI * 2);
  ctx.arc(x + s * 0.65, y - s * 0.18, s * 0.85, 0, Math.PI * 2);
  ctx.arc(x + s * 1.4, y + s * 0.04, s * 0.65, 0, Math.PI * 2);
  ctx.arc(x - s * 0.52, y + s * 0.14, s * 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPalaceDome(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  w: number,
  h: number,
  color: string,
  gold: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x - w * 0.5, baseY - h * 0.55, w, h * 0.55);
  // Dome curve
  ctx.beginPath();
  ctx.moveTo(x - w * 0.44, baseY - h * 0.55);
  ctx.quadraticCurveTo(x - w * 0.44, baseY - h * 0.96, x, baseY - h * 1.12);
  ctx.quadraticCurveTo(x + w * 0.44, baseY - h * 0.96, x + w * 0.44, baseY - h * 0.55);
  ctx.closePath();
  ctx.fill();
  // Kalash spire
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, baseY - h * 1.12);
  ctx.lineTo(x, baseY - h * 1.32);
  ctx.stroke();
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.arc(x, baseY - h * 1.24, 3.2, 0, Math.PI * 2);
  ctx.fill();
  // Glowing arch window
  ctx.fillStyle = 'rgba(255, 212, 128, 0.55)';
  ctx.beginPath();
  ctx.arc(x, baseY - h * 0.25, w * 0.16, Math.PI, 0);
  ctx.lineTo(x + w * 0.16, baseY);
  ctx.lineTo(x - w * 0.16, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  h: number,
  sway: number,
  leafColor: string
) {
  ctx.save();
  ctx.fillStyle = '#3b2416';
  ctx.beginPath();
  ctx.moveTo(x - h * 0.08, baseY);
  ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.45, x + sway, baseY - h * 0.72);
  ctx.lineTo(x + h * 0.06 + sway, baseY - h * 0.72);
  ctx.quadraticCurveTo(x + h * 0.05, baseY - h * 0.4, x + h * 0.08, baseY);
  ctx.closePath();
  ctx.fill();

  // Puffy cartoon canopy
  ctx.fillStyle = leafColor;
  ctx.beginPath();
  ctx.arc(x + sway, baseY - h * 0.78, h * 0.28, 0, Math.PI * 2);
  ctx.arc(x - h * 0.22 + sway, baseY - h * 0.66, h * 0.22, 0, Math.PI * 2);
  ctx.arc(x + h * 0.24 + sway, baseY - h * 0.68, h * 0.21, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawChariotWheel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = '#d49a3a';
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = Math.max(1.2, r * 0.06);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGoldenChariot(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  scale: number,
  time: number
) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  // Subtle bounce
  const bounce = Math.sin(time * 5.2) * 2;
  ctx.translate(0, bounce);

  // Sacred banner flag waving above chariot
  ctx.strokeStyle = '#fcd34d';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-26, -42);
  ctx.lineTo(-26, -128);
  ctx.stroke();
  const wave = Math.sin(time * 6.5) * 6;
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-25, -128);
  ctx.quadraticCurveTo(4, -124 + wave, 22, -114 - wave * 0.5);
  ctx.quadraticCurveTo(2, -104 + wave, -25, -100);
  ctx.closePath();
  ctx.fill();

  // Golden chariot body silhouette behind characters
  ctx.fillStyle = 'rgba(217, 138, 38, 0.72)';
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-64, -46, 128, 34, 8);
  ctx.fill();
  ctx.stroke();
  // Carved front arch
  ctx.beginPath();
  ctx.arc(48, -32, 22, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();

  // Rotating ornate wheels
  drawChariotWheel(ctx, -40, -10, 22, time * 1.1);
  drawChariotWheel(ctx, 42, -10, 22, time * 1.1);

  // Two stylized white horse silhouettes ahead of chariot
  ctx.fillStyle = 'rgba(248, 250, 252, 0.34)';
  for (let i = 0; i < 2; i++) {
    const hx = 92 + i * 26;
    const hy = -22 + Math.sin(time * 7 + i * 1.6) * 3;
    ctx.beginPath();
    ctx.ellipse(hx, hy, 18, 9, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(hx + 16, hy - 14, 9, 5, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawGangaWaterfall(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  ctx.save();
  const topX = w * 0.5;
  const topY = h * 0.28;
  const grad = ctx.createLinearGradient(topX, topY, topX, h * 0.9);
  grad.addColorStop(0, 'rgba(224, 242, 254, 0.85)');
  grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.55)');
  grad.addColorStop(1, 'rgba(14, 165, 233, 0.15)');

  // Flowing ribbon river
  ctx.strokeStyle = grad;
  ctx.lineWidth = Math.max(12, w * 0.036);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(topX, topY);
  const sw1 = Math.sin(time * 3.1) * 18;
  const sw2 = Math.cos(time * 2.4) * 22;
  ctx.bezierCurveTo(topX + sw1, h * 0.45, topX - sw2, h * 0.65, topX + sw1 * 0.4, h * 0.92);
  ctx.stroke();

  // Animated water sparkles falling down the stream
  ctx.fillStyle = 'rgba(240, 249, 255, 0.85)';
  for (let i = 0; i < 10; i++) {
    const p = (time * 0.55 + i * 0.1) % 1;
    const ry = topY + p * (h * 0.64);
    const rx = topX + Math.sin(p * Math.PI * 2 + time * 2.8) * 14;
    ctx.beginPath();
    ctx.arc(rx, ry, 2.2 + (1 - p) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSamudraManthan(ctx: CanvasRenderingContext2D, w: number, h: number, time: number) {
  ctx.save();
  const cx = w * 0.5;
  const cy = h * 0.72;

  // Swirling cosmic ocean vortex rings
  for (let r = 0; r < 4; r++) {
    const radX = w * (0.14 + r * 0.075);
    const radY = h * (0.04 + r * 0.022);
    const a = time * (1.2 - r * 0.18) * (r % 2 === 0 ? 1 : -1);
    ctx.strokeStyle = r % 2 === 0 ? 'rgba(125, 211, 252, 0.55)' : 'rgba(253, 224, 71, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12, radX, radY, 0, a, a + Math.PI * 1.45);
    ctx.stroke();
  }

  // Mount Mandara churning pillar
  ctx.fillStyle = 'rgba(51, 65, 85, 0.72)';
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy + 8);
  ctx.lineTo(cx - 18, h * 0.34);
  ctx.lineTo(cx, h * 0.25);
  ctx.lineTo(cx + 18, h * 0.34);
  ctx.lineTo(cx + 34, cy + 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stylized coiled Vasuki serpent ribbon twisting around mountain
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let band = 0; band < 3; band++) {
    const by = h * (0.44 + band * 0.09);
    const shift = Math.sin(time * 4.5 + band * 1.8) * 14;
    ctx.beginPath();
    ctx.moveTo(cx - 48 + shift, by);
    ctx.quadraticCurveTo(cx, by + 16, cx + 48 + shift, by - 4);
    ctx.stroke();
  }

  // Rising golden nectar glow behind mountain peak
  const glow = ctx.createRadialGradient(cx, h * 0.28, 4, cx, h * 0.28, 62);
  glow.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
  glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, h * 0.28, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSanjeevaniMountain(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, time: number) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 3.4) * 5);
  ctx.scale(scale, scale);

  // Soft healing green aura
  const aura = ctx.createRadialGradient(0, -14, 6, 0, -14, 52);
  aura.addColorStop(0, 'rgba(134, 239, 172, 0.75)');
  aura.addColorStop(1, 'rgba(134, 239, 172, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -14, 52, 0, Math.PI * 2);
  ctx.fill();

  // Mountain silhouette
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(-22, -26);
  ctx.lineTo(-4, -44);
  ctx.lineTo(18, -24);
  ctx.lineTo(42, 0);
  ctx.closePath();
  ctx.fill();

  // Glowing Sanjeevani herbs
  ctx.fillStyle = '#4ade80';
  [-12, 0, 14].forEach((hx, i) => {
    const hy = -28 - (i === 1 ? 14 : 2);
    ctx.beginPath();
    ctx.arc(hx, hy, 5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  setting: StorySetting,
  time: number,
  isJourney: boolean
) {
  const look = SETTING_LOOKS[setting];
  const scroll = isJourney ? time * 48 : time * 8;
  const horizonY = h * 0.7;

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, look.skyTop);
  sky.addColorStop(0.56, look.skyMid);
  sky.addColorStop(1, look.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Subtle stars in upper sky
  ctx.fillStyle = 'rgba(255, 250, 232, 0.55)';
  for (let i = 0; i < 26; i++) {
    const sx = ((i * 97.3) % 100) * 0.01 * w;
    const sy = ((i * 43.7) % 42) * 0.01 * h;
    const tw = 0.7 + 0.6 * Math.sin(time * 2.2 + i);
    ctx.beginPath();
    ctx.arc(sx, sy, tw * 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sun / Moon
  if (look.celestial === 'sun') {
    const sx = w * 0.5;
    const sy = h * 0.42 + Math.sin(time * 0.3) * 4;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, w * 0.28);
    glow.addColorStop(0, 'rgba(255, 240, 175, 0.85)');
    glow.addColorStop(0.28, 'rgba(250, 190, 95, 0.35)');
    glow.addColorStop(1, 'rgba(250, 190, 95, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sx, sy, w * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(sx, sy, Math.min(w, h) * 0.085, 0, Math.PI * 2);
    ctx.fill();
  } else if (look.celestial === 'moon') {
    const mx = w * 0.76;
    const my = h * 0.22;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 68);
    mg.addColorStop(0, 'rgba(220, 240, 255, 0.65)');
    mg.addColorStop(1, 'rgba(180, 220, 255, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#eef7ff';
    ctx.beginPath();
    ctx.arc(mx, my, Math.min(w, h) * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }

  // Drifting clouds
  for (let i = 0; i < 4; i++) {
    const cx = ((i * w * 0.33 + scroll * (0.35 + i * 0.08)) % (w + 180)) - 90;
    const cy = h * (0.14 + (i % 2) * 0.12);
    drawCloud(ctx, cx, cy, 22 + (i % 3) * 8, setting === 'ocean' ? 0.35 : 0.22);
  }

  // Tiny flying cartoon birds silhouette
  ctx.strokeStyle = 'rgba(25, 20, 35, 0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const bx = ((i * 120 + time * 26) % (w + 80)) - 40;
    const by = h * 0.2 + Math.sin(time * 2 + i * 1.4) * 6 + i * 8;
    const flap = Math.sin(time * 7 + i * 2) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - 7, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + flap);
    ctx.stroke();
  }

  // Distant mountain ridge
  ctx.fillStyle = look.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 12);
  if (setting === 'kailash') {
    const peaks = [0.05, 0.24, 0.5, 0.78, 0.96];
    peaks.forEach((p, idx) => {
      const px = p * w;
      const py = idx === 2 ? h * 0.26 : h * (0.38 + (idx % 2) * 0.08);
      ctx.lineTo(px, py);
    });
  } else {
    for (let x = 0; x <= w + 40; x += 40) {
      const y = horizonY - 26 - Math.abs(Math.sin((x + scroll * 0.2) * 0.008)) * 52;
      ctx.lineTo(x, y);
    }
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Snow highlight for Kailash
  if (setting === 'kailash') {
    ctx.fillStyle = 'rgba(240, 249, 255, 0.78)';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.26);
    ctx.lineTo(w * 0.43, h * 0.39);
    ctx.lineTo(w * 0.49, h * 0.36);
    ctx.lineTo(w * 0.52, h * 0.4);
    ctx.lineTo(w * 0.57, h * 0.38);
    ctx.closePath();
    ctx.fill();
  }

  // Architecture / Landmark layer
  if (setting === 'ayodhya' || setting === 'palace' || setting === 'temple') {
    drawPalaceDome(ctx, w * 0.5, horizonY + 8, w * 0.16, h * 0.24, look.hillNear, '#f4c55b');
    drawPalaceDome(ctx, w * 0.33, horizonY + 12, w * 0.09, h * 0.15, look.hillNear, '#f4c55b');
    drawPalaceDome(ctx, w * 0.67, horizonY + 12, w * 0.09, h * 0.15, look.hillNear, '#f4c55b');
  }

  // Ground or Ocean
  const gr = ctx.createLinearGradient(0, horizonY, 0, h);
  gr.addColorStop(0, look.groundTop);
  gr.addColorStop(1, look.groundLow);
  ctx.fillStyle = gr;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  if (setting === 'ocean' || setting === 'vaikuntha') {
    for (let row = 0; row < 4; row++) {
      const wy = horizonY + row * ((h - horizonY) * 0.26);
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w + 28; x += 28) {
        const y = wy + Math.sin(x * 0.02 + time * (1.8 + row * 0.4) + row) * (5 + row * 2);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = row % 2 === 0 ? 'rgba(135, 215, 250, 0.22)' : 'rgba(20, 75, 120, 0.35)';
      ctx.fill();
    }
  }

  // Trees & hermitage details
  if (setting === 'forest' || setting === 'hermitage' || setting === 'ayodhya') {
    const sway = Math.sin(time * 1.4) * 3.5;
    drawTree(ctx, w * 0.09, horizonY + 10, h * 0.25, sway, '#256b43');
    drawTree(ctx, w * 0.91, horizonY + 12, h * 0.27, -sway, '#1e5c3a');
  }

  if (setting === 'kurukshetra') {
    drawChariotWheel(ctx, w * 0.17, h * 0.78, Math.min(w, h) * 0.09, time * 0.5);
    drawChariotWheel(ctx, w * 0.83, h * 0.79, Math.min(w, h) * 0.08, -time * 0.4);
  }
}

interface CharStyle {
  skin: string;
  robe: string;
  accent: string;
  hair: string;
  halo?: string;
  crown?: boolean;
  peacock?: boolean;
  trishul?: boolean;
  bow?: boolean;
  mace?: boolean;
  flute?: boolean;
  chakra?: boolean;
  modak?: boolean;
  elephant?: boolean;
  beard?: boolean;
  horns?: boolean;
  crescent?: boolean;
  sunRays?: boolean;
  flameAura?: boolean;
  saree?: boolean;
  vajra?: boolean;
  scroll?: boolean;
}

const CHAR_STYLES: Record<Exclude<StoryCharacterArchetype, 'none'>, CharStyle> = {
  krishna: {
    skin: '#5596e6',
    robe: '#f4b942',
    accent: '#e0533c',
    hair: '#191d2b',
    halo: '#fde68a',
    crown: true,
    peacock: true,
    flute: true,
  },
  arjuna: {
    skin: '#e0a97c',
    robe: '#d97736',
    accent: '#f4c55b',
    hair: '#1e1917',
    crown: true,
    bow: true,
  },
  rama: {
    skin: '#4f8fd6',
    robe: '#f59e0b',
    accent: '#fde68a',
    hair: '#181c28',
    halo: '#fde68a',
    crown: true,
    bow: true,
  },
  sita: {
    skin: '#efc097',
    robe: '#dc4f5e',
    accent: '#f8d06b',
    hair: '#1b141a',
    halo: '#fde68a',
    crown: true,
    saree: true,
  },
  hanuman: {
    skin: '#eb8338',
    robe: '#d9481f',
    accent: '#fcd34d',
    hair: '#692a14',
    halo: '#fdba74',
    crown: true,
    mace: true,
  },
  shiva: {
    skin: '#95b6d4',
    robe: '#c27b38',
    accent: '#e0f2fe',
    hair: '#1a2030',
    halo: '#7dd3fc',
    crescent: true,
    trishul: true,
  },
  vishnu: {
    skin: '#4a85d4',
    robe: '#f5c242',
    accent: '#f472b6',
    hair: '#191d2c',
    halo: '#fde68a',
    crown: true,
    chakra: true,
  },
  ganesha: {
    skin: '#f09a6e',
    robe: '#f59e0b',
    accent: '#dc2626',
    hair: '#3d1c10',
    halo: '#fde68a',
    crown: true,
    elephant: true,
    modak: true,
  },
  devi: {
    skin: '#f4c58e',
    robe: '#c92a3d',
    accent: '#fcd34d',
    hair: '#1a121b',
    halo: '#fca5a5',
    crown: true,
    saree: true,
    trishul: true,
  },
  brahma: {
    skin: '#eab689',
    robe: '#f5e1c8',
    accent: '#e8b04b',
    hair: '#f1f5f9',
    halo: '#fde68a',
    crown: true,
    beard: true,
    scroll: true,
  },
  surya: {
    skin: '#f5b262',
    robe: '#ea580c',
    accent: '#fde047',
    hair: '#451a03',
    halo: '#fef08a',
    crown: true,
    sunRays: true,
  },
  indra: {
    skin: '#e0b088',
    robe: '#7c3aed',
    accent: '#7dd3fc',
    hair: '#1c1917',
    halo: '#bae6fd',
    crown: true,
    vajra: true,
  },
  agni: {
    skin: '#f08846',
    robe: '#b91c1c',
    accent: '#fde047',
    hair: '#7c2d12',
    halo: '#fb923c',
    crown: true,
    flameAura: true,
  },
  rishi: {
    skin: '#d9a47a',
    robe: '#e07a34',
    accent: '#f5e1c8',
    hair: '#e2e8f0',
    beard: true,
    scroll: true,
  },
  devotee: {
    skin: '#dfa980',
    robe: '#3b82a6',
    accent: '#fcd34d',
    hair: '#1f1b18',
  },
  demon: {
    skin: '#6e588a',
    robe: '#3b1c36',
    accent: '#ef4444',
    hair: '#17101f',
    horns: true,
    mace: true,
  },
};

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  kind: StoryCharacterArchetype,
  label: string | undefined,
  x: number,
  groundY: number,
  scale: number,
  facing: 1 | -1,
  time: number,
  action: StoryAction,
  isTalking: boolean
) {
  if (kind === 'none') return;
  const st = CHAR_STYLES[kind];
  const breathe = Math.sin(time * 2.8 + (facing > 0 ? 0 : 1.4)) * 2.4;
  const bob =
    action === 'journey'
      ? Math.abs(Math.sin(time * 6.5)) * 7
      : action === 'celebration'
        ? Math.abs(Math.sin(time * 5.2)) * 8
        : action === 'meditation'
          ? Math.sin(time * 1.9) * 6 - 10
          : breathe * 0.6;

  ctx.save();
  ctx.translate(x, groundY - bob * scale);
  ctx.scale(scale, scale);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.beginPath();
  ctx.ellipse(0, bob + 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Divine glowing halo behind head
  if (st.halo) {
    const hGlow = ctx.createRadialGradient(0, -84, 6, 0, -84, 46);
    hGlow.addColorStop(0, `${st.halo}cc`);
    hGlow.addColorStop(0.5, `${st.halo}35`);
    hGlow.addColorStop(1, `${st.halo}00`);
    ctx.fillStyle = hGlow;
    ctx.beginPath();
    ctx.arc(0, -84, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = st.halo;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -84, 30, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Sun-ray aura behind Surya
  if (st.sunRays) {
    ctx.save();
    ctx.translate(0, -84);
    ctx.rotate(time * 0.5);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 32, Math.sin(a) * 32);
      ctx.lineTo(Math.cos(a) * 46, Math.sin(a) * 46);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Flame aura behind Agni
  if (st.flameAura) {
    ctx.fillStyle = 'rgba(251, 146, 60, 0.55)';
    for (let i = -2; i <= 2; i++) {
      const sway = Math.sin(time * 8 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(i * 12, -52);
      ctx.quadraticCurveTo(i * 15 + sway, -95, i * 10 + sway, -124 + Math.abs(i) * 8);
      ctx.quadraticCurveTo(i * 6, -92, i * 12 + 8, -52);
      ctx.fill();
    }
  }

  // Mirror facing for body & props
  ctx.save();
  ctx.scale(facing, 1);

  // Flowing scarf / angavastram
  const scarfWave = Math.sin(time * 4.2) * 8;
  ctx.strokeStyle = st.accent;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.quadraticCurveTo(-28, -44 + scarfWave * 0.5, -38, -22 + scarfWave);
  ctx.stroke();

  // Legs (walking cycle during journey, cross-legged lotus in meditation)
  if (action === 'meditation') {
    ctx.fillStyle = st.robe;
    ctx.strokeStyle = '#1b1420';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, -10, 28, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    const stride = action === 'journey' ? Math.sin(time * 6.5) * 10 : 0;
    ctx.fillStyle = st.skin;
    ctx.strokeStyle = '#1b1420';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14 - stride * 0.6, -24, 11, 24, 5);
    ctx.roundRect(3 + stride * 0.6, -24, 11, 24, 5);
    ctx.fill();
    ctx.stroke();
  }

  // Dhoti / Saree / Robe torso
  ctx.fillStyle = st.robe;
  ctx.strokeStyle = '#1b1420';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (st.saree) {
    ctx.moveTo(-18, -60);
    ctx.lineTo(18, -60);
    ctx.lineTo(26, -8);
    ctx.lineTo(-26, -8);
    ctx.closePath();
  } else {
    ctx.roundRect(-18, -60, 36, 46, 12);
  }
  ctx.fill();
  ctx.stroke();

  // Sash across chest
  ctx.strokeStyle = st.accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-13, -58);
  ctx.lineTo(15, -24);
  ctx.stroke();

  // Bare upper chest accent for male deities
  if (!st.saree) {
    ctx.fillStyle = st.skin;
    ctx.beginPath();
    ctx.arc(0, -56, 13, 0, Math.PI, false);
    ctx.fill();
  }

  // Arms based on action
  const armWave = Math.sin(time * 4.5) * 0.14;
  ctx.strokeStyle = st.skin;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  // Back arm
  ctx.beginPath();
  ctx.moveTo(-15, -52);
  if (action === 'celebration') {
    ctx.lineTo(-30, -84 + Math.sin(time * 6) * 6);
  } else if (action === 'meditation') {
    ctx.lineTo(-22, -26);
  } else {
    ctx.lineTo(-26, -34);
  }
  ctx.stroke();

  // Front arm (expressive)
  ctx.beginPath();
  ctx.moveTo(15, -52);
  let handX = 28;
  let handY = -36;
  if (action === 'blessing' || action === 'miracle') {
    handX = 32;
    handY = -72 + armWave * 20;
  } else if (action === 'battle') {
    handX = 36;
    handY = -58;
  } else if (action === 'celebration') {
    handX = 30;
    handY = -88 + Math.cos(time * 6) * 6;
  } else if (action === 'teaching' || action === 'dialogue') {
    handX = 30;
    handY = -56 + Math.sin(time * 5.4) * 6;
  } else if (action === 'meditation') {
    handX = 22;
    handY = -26;
  }
  ctx.lineTo(handX, handY);
  ctx.stroke();

  // Props held in hand
  if (st.trishul) {
    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(handX + 6, -6);
    ctx.lineTo(handX + 6, -110);
    ctx.moveTo(handX - 5, -90);
    ctx.quadraticCurveTo(handX + 6, -80, handX + 17, -90);
    ctx.lineTo(handX + 17, -102);
    ctx.moveTo(handX - 5, -90);
    ctx.lineTo(handX - 5, -102);
    ctx.stroke();
  }
  if (st.bow) {
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(handX - 10, -56, 32, -1.15, 1.15);
    ctx.stroke();
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(handX + 3, -86);
    ctx.lineTo(handX + 3, -26);
    ctx.stroke();
  }
  if (st.mace) {
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.lineTo(handX + 16, handY - 26);
    ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(handX + 19, handY - 30, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  if (st.chakra) {
    ctx.save();
    ctx.translate(handX + 8, handY - 12);
    ctx.rotate(time * 6);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (st.flute && action !== 'battle') {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, -74);
    ctx.lineTo(28, -68);
    ctx.stroke();
  }
  if (st.vajra) {
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(handX, handY + 12);
    ctx.lineTo(handX + 12, handY - 16);
    ctx.stroke();
  }
  if (st.modak) {
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.moveTo(handX - 6, handY + 2);
    ctx.quadraticCurveTo(handX, handY - 12, handX + 6, handY + 2);
    ctx.closePath();
    ctx.fill();
  }
  if (st.scroll) {
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.fillRect(handX - 6, handY - 12, 16, 20);
    ctx.strokeRect(handX - 6, handY - 12, 16, 20);
  }

  // Head
  const headY = -84 + breathe * 0.5;
  // Hair back
  if (st.saree || kind === 'shiva' || kind === 'rishi') {
    ctx.fillStyle = st.hair;
    ctx.beginPath();
    ctx.arc(-4, headY - 2, 23, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ganesha ears
  if (st.elephant) {
    ctx.fillStyle = st.skin;
    ctx.strokeStyle = '#1b1420';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-22, headY + 2, 13, 18, -0.2, 0, Math.PI * 2);
    ctx.ellipse(18, headY + 2, 11, 16, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = st.skin;
  ctx.strokeStyle = '#1b1420';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, headY, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horns (demon cartoon archetype)
  if (st.horns) {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(-12, headY - 14);
    ctx.lineTo(-22, headY - 32);
    ctx.lineTo(-5, headY - 18);
    ctx.moveTo(12, headY - 14);
    ctx.lineTo(22, headY - 32);
    ctx.lineTo(5, headY - 18);
    ctx.fill();
  }

  // Shiva's Jata bun + Crescent Moon
  if (st.crescent) {
    ctx.fillStyle = st.hair;
    ctx.beginPath();
    ctx.arc(0, headY - 22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(10, headY - 24, 6.5, 0.6, Math.PI * 1.6);
    ctx.stroke();
  }

  // Golden Crown / Mukut
  if (st.crown) {
    ctx.fillStyle = '#f5b82e';
    ctx.strokeStyle = '#1b1420';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, headY - 12);
    ctx.lineTo(-10, headY - 30);
    ctx.lineTo(0, headY - 40);
    ctx.lineTo(10, headY - 30);
    ctx.lineTo(16, headY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, headY - 22, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Peacock feather on Krishna's crown
  if (st.peacock) {
    ctx.strokeStyle = '#16a34a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, headY - 36);
    ctx.quadraticCurveTo(10, headY - 54, 18, headY - 48);
    ctx.stroke();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(19, headY - 48, 5, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(19, headY - 48, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute curved elephant trunk for Ganesha
  if (st.elephant) {
    const trunkSway = Math.sin(time * 2.4) * 4;
    ctx.fillStyle = st.skin;
    ctx.strokeStyle = '#1b1420';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, headY + 2);
    ctx.quadraticCurveTo(22, headY + 8, 18 + trunkSway, headY + 26);
    ctx.quadraticCurveTo(14 + trunkSway, headY + 30, 10 + trunkSway, headY + 24);
    ctx.quadraticCurveTo(11, headY + 12, -2, headY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Tilak on forehead
  ctx.fillStyle = kind === 'shiva' ? '#e0f2fe' : '#dc2626';
  ctx.beginPath();
  ctx.arc(4, headY - 7, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Blinking cartoon eyes
  const isBlinking = Math.sin(time * 1.9 + (facing > 0 ? 0 : 2.1)) > 0.965;
  ctx.fillStyle = '#1b1420';
  if (isBlinking || action === 'meditation') {
    ctx.strokeStyle = '#1b1420';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, headY - 1);
    ctx.lineTo(2, headY - 1);
    ctx.moveTo(7, headY - 1);
    ctx.lineTo(13, headY - 1);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(0, headY - 1, 2.5, 0, Math.PI * 2);
    ctx.arc(10, headY - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0.8, headY - 2, 0.9, 0, Math.PI * 2);
    ctx.arc(10.8, headY - 2, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Expressive eyebrows based on scene action
  ctx.strokeStyle = '#1b1420';
  ctx.lineWidth = 1.6;
  if (action === 'battle') {
    ctx.beginPath();
    ctx.moveTo(-4, headY - 7);
    ctx.lineTo(2, headY - 5);
    ctx.moveTo(14, headY - 7);
    ctx.lineTo(8, headY - 5);
    ctx.stroke();
  } else if (action === 'miracle' || action === 'creation') {
    ctx.beginPath();
    ctx.moveTo(-4, headY - 8);
    ctx.quadraticCurveTo(0, headY - 11, 3, headY - 8);
    ctx.moveTo(7, headY - 8);
    ctx.quadraticCurveTo(10, headY - 11, 14, headY - 8);
    ctx.stroke();
  }

  // Warm happy blush cheeks on celebration / devotion / blessing
  if (action === 'celebration' || action === 'blessing') {
    ctx.fillStyle = 'rgba(244, 114, 182, 0.34)';
    ctx.beginPath();
    ctx.ellipse(-4, headY + 5, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(14, headY + 5, 3.6, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Wise beard for Brahma / Rishi
  if (st.beard) {
    ctx.fillStyle = '#f1f5f9';
    ctx.beginPath();
    ctx.moveTo(-12, headY + 8);
    ctx.quadraticCurveTo(4, headY + 32, 16, headY + 8);
    ctx.closePath();
    ctx.fill();
  }

  // Animated talking mouth / calm smile
  if (!st.elephant && !st.beard) {
    if (isTalking) {
      const openH = 2.5 + Math.abs(Math.sin(time * 13)) * 4;
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(5, headY + 9, 4.5, openH, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#5b221e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(5, headY + 7, 4.5, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }

  ctx.restore(); // undo facing flip

  // Character Name Tag (subtle clean caption below feet)
  if (label) {
    ctx.font = '600 11px Outfit, system-ui, sans-serif';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(5, 8, 17, 0.72)';
    ctx.fillRect(-tw * 0.5 - 6, bob + 9, tw + 12, 17);
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(label, 0, bob + 21);
  }

  ctx.restore();
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  anchorX: number,
  anchorY: number,
  w: number,
  time: number
) {
  const clean = text.trim();
  if (!clean) return;
  const maxW = Math.min(250, w * 0.44);
  ctx.save();
  ctx.font = '600 12px Outfit, system-ui, sans-serif';

  // Simple word wrap (max 2 lines)
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxW - 22 && current) {
      lines.push(current);
      current = word;
      if (lines.length === 2) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < 2) lines.push(current);

  const boxW = Math.max(
    110,
    Math.min(maxW, Math.max(...lines.map((l) => ctx.measureText(l).width)) + 24)
  );
  const boxH = lines.length * 16 + 16;
  const floatY = Math.sin(time * 2.4) * 3;
  const bx = Math.max(14, Math.min(w - boxW - 14, anchorX - boxW * 0.5));
  const by = Math.max(46, anchorY - boxH - 14 + floatY);

  ctx.fillStyle = 'rgba(255, 251, 235, 0.94)';
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 10);
  ctx.fill();
  ctx.stroke();

  // Tail triangle
  const tx = Math.max(bx + 18, Math.min(bx + boxW - 18, anchorX));
  ctx.beginPath();
  ctx.moveTo(tx - 7, by + boxH - 1);
  ctx.lineTo(tx, by + boxH + 10);
  ctx.lineTo(tx + 7, by + boxH - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1e1b24';
  ctx.textAlign = 'center';
  lines.forEach((line, idx) => {
    ctx.fillText(line, bx + boxW * 0.5, by + 20 + idx * 16);
  });
  ctx.restore();
}

function drawActionEffects(
  ctx: CanvasRenderingContext2D,
  action: StoryAction,
  w: number,
  h: number,
  leftX: number,
  rightX: number,
  groundY: number,
  time: number,
  primary: string
) {
  const midX = (leftX + rightX) * 0.5;
  const midY = groundY - Math.min(w, h) * 0.24;

  if (action === 'battle') {
    // Arcing glowing arrows across screen
    for (let i = 0; i < 3; i++) {
      const p = (time * 0.95 + i * 0.34) % 1;
      const fromRight = i % 2 === 1;
      const sx = fromRight ? rightX - 20 : leftX + 20;
      const ex = fromRight ? leftX + 20 : rightX - 20;
      const x = sx + (ex - sx) * p;
      const y = midY - Math.sin(p * Math.PI) * 58 + (i - 1) * 14;
      ctx.strokeStyle = i % 2 === 0 ? '#fde047' : '#7dd3fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - (fromRight ? -24 : 24), y + 4);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    // Comic impact starburst in center
    const pulse = 0.65 + 0.35 * Math.sin(time * 9);
    ctx.save();
    ctx.translate(midX, midY);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = i % 2 === 0 ? 28 : 12;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else if (action === 'blessing' || action === 'miracle') {
    // Warm golden blessing beam from upper left or sky center
    const beamX = action === 'miracle' ? w * 0.5 : leftX + 20;
    const beam = ctx.createLinearGradient(beamX, 0, midX, groundY);
    beam.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
    beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(beamX - 24, 0);
    ctx.lineTo(beamX + 24, 0);
    ctx.lineTo(rightX + 50, groundY);
    ctx.lineTo(leftX - 30, groundY);
    ctx.closePath();
    ctx.fill();
  } else if (action === 'teaching') {
    // Floating glowing palm-leaf scripture tablet between guru & listener
    const ty = midY - 14 + Math.sin(time * 2.5) * 6;
    ctx.save();
    ctx.fillStyle = 'rgba(254, 243, 199, 0.92)';
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(midX - 22, ty - 14, 44, 28, 4);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(midX - 13, ty - 5);
    ctx.lineTo(midX + 13, ty - 5);
    ctx.moveTo(midX - 13, ty + 2);
    ctx.lineTo(midX + 10, ty + 2);
    ctx.moveTo(midX - 13, ty + 8);
    ctx.lineTo(midX + 6, ty + 8);
    ctx.stroke();
    ctx.restore();
  } else if (action === 'creation') {
    // Expanding golden lotus mandala rings in sky
    for (let i = 0; i < 3; i++) {
      const r = ((time * 38 + i * 44) % 130) + 20;
      const alpha = (1 - r / 150) * 0.48;
      ctx.strokeStyle = `rgba(253, 224, 71, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.42, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export interface CartoonBurst {
  x: number;
  y: number;
  age: number;
  color: string;
}

export interface CartoonInteractionState {
  parallaxX: number;
  parallaxY: number;
  hoverSide: 'left' | 'right' | null;
  leftJump: number;
  rightJump: number;
  overrideSpeech: { side: 'left' | 'right'; text: string } | null;
  overrideAction: StoryAction | null;
  bursts: CartoonBurst[];
}

export function getCharacterHitboxes(
  w: number,
  h: number,
  hasRight: boolean
): {
  left: { cx: number; topY: number; bottomY: number; halfW: number };
  right: { cx: number; topY: number; bottomY: number; halfW: number } | null;
} {
  const groundY = h * 0.82;
  const charScale = Math.max(0.62, Math.min(1.22, h / 335));
  const halfW = 46 * charScale;
  const topY = groundY - 126 * charScale;
  const bottomY = groundY + 18 * charScale;
  return {
    left: { cx: hasRight ? w * 0.3 : w * 0.5, topY, bottomY, halfW },
    right: hasRight ? { cx: w * 0.7, topY, bottomY, halfW } : null,
  };
}

export function renderCartoonFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: StoryScene | undefined,
  time: number,
  isTalking: boolean,
  particles: CartoonParticle[],
  dt: number,
  transitionAlpha: number,
  interaction?: CartoonInteractionState
) {
  const setting = inferSetting(scene);
  const action: StoryAction = interaction?.overrideAction || scene?.action || 'dialogue';
  const primary = scene?.palette?.primary || '#E8B04B';
  const groundY = h * 0.82;
  const charScale = Math.max(0.62, Math.min(1.22, h / 335));
  const px = (interaction?.parallaxX ?? 0) * 14;
  const py = (interaction?.parallaxY ?? 0) * 6;

  // 1. Illustrated painted cartoon backdrop with subtle parallax camera shift
  ctx.save();
  ctx.translate(-px * 0.45, -py * 0.35);
  drawBackdrop(ctx, w + 16, h + 10, setting, time, action === 'journey');
  ctx.restore();

  // 2. Ambient particles (petals / sparkles / sky lanterns)
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += (p.vx + Math.sin(time + p.phase) * 0.01) * dt;
    p.y += p.vy * (action === 'celebration' ? 1.45 : 0.85) * dt;
    if (p.y < -0.05) {
      p.y = 1.04;
      p.x = Math.random();
    }
    if (p.x < -0.04) p.x = 1.04;
    if (p.x > 1.04) p.x = -0.04;
    const drawX = p.x * w - px * 0.65;
    const drawY = p.y * h - py * 0.45;
    if (action === 'celebration' && p.kind === 'lantern') {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.78)';
      ctx.beginPath();
      ctx.roundRect(drawX - 4, drawY - 6, 8, 11, 2);
      ctx.fill();
    } else if ((action === 'blessing' || action === 'celebration') && p.kind === 'petal') {
      ctx.fillStyle = 'rgba(251, 146, 170, 0.82)';
      ctx.beginPath();
      ctx.ellipse(drawX, drawY, p.size * 1.15, p.size * 0.58, time + p.phase, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255, 244, 196, 0.72)';
      ctx.beginPath();
      ctx.arc(drawX, drawY, p.size * 0.58, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Determine character cast & special scene landmarks
  const leftChar: StoryCharacterArchetype = scene?.leftChar || 'krishna';
  const rightChar: StoryCharacterArchetype = scene?.rightChar || 'none';
  const hasTwo = rightChar !== 'none';
  const leftX = (hasTwo ? w * 0.3 : w * 0.5) + px * 0.55;
  const rightX = w * 0.7 + px * 0.55;
  const sceneBlob = `${scene?.chapterLabel || ''} ${scene?.title || ''} ${scene?.subtitle || ''}`.toLowerCase();

  // Iconic animated set-pieces tailored to sacred stories
  if (setting === 'kailash' && (/ganga|गंगा|river/.test(sceneBlob) || scene?.visualMotif === 'waves')) {
    drawGangaWaterfall(ctx, w, h, time);
  }
  if (setting === 'ocean' && (/samudra|manthan|churn|मंथन|poison|विष/.test(sceneBlob) || action === 'miracle')) {
    drawSamudraManthan(ctx, w, h, time);
  }
  if (setting === 'kurukshetra' && (leftChar === 'krishna' || rightChar === 'krishna' || /chariot|rath|रथ/.test(sceneBlob))) {
    drawGoldenChariot(ctx, w * 0.5 + px * 0.35, groundY + 4, charScale * 0.95, time);
  }
  if (leftChar === 'hanuman' && /sanjeevani|mountain|parvat|पर्वत|पहाड़|pahad/.test(sceneBlob)) {
    drawSanjeevaniMountain(ctx, leftX + 18 * charScale, groundY - 128 * charScale, charScale * 0.85, time);
  }

  // 4. Story action effects behind/between characters
  drawActionEffects(ctx, action, w, h, leftX, rightX, groundY, time, primary);

  // Subtle hover glow ring beneath interactive characters
  const drawHoverRing = (cx: number, active: boolean) => {
    if (!active) return;
    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 3, 38 * charScale, 10 * charScale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };

  drawHoverRing(leftX, interaction?.hoverSide === 'left');
  if (hasTwo) drawHoverRing(rightX, interaction?.hoverSide === 'right');

  // 5. Animated Cartoon Characters (with bouncy tap jump)
  const leftBounce = Math.sin((interaction?.leftJump ?? 0) * Math.PI) * 34 * charScale;
  const rightBounce = Math.sin((interaction?.rightJump ?? 0) * Math.PI) * 34 * charScale;

  drawCharacter(
    ctx,
    leftChar,
    scene?.leftLabel,
    leftX,
    groundY - leftBounce,
    charScale,
    1,
    time,
    (interaction?.leftJump ?? 0) > 0.08 ? 'celebration' : action,
    isTalking || interaction?.overrideSpeech?.side === 'left'
  );
  if (hasTwo) {
    const rightAction: StoryAction =
      (interaction?.rightJump ?? 0) > 0.08
        ? 'celebration'
        : action === 'blessing' || action === 'teaching'
          ? 'dialogue'
          : action;
    drawCharacter(
      ctx,
      rightChar,
      scene?.rightLabel,
      rightX,
      groundY - rightBounce,
      charScale,
      -1,
      time + 0.7,
      rightAction,
      interaction?.overrideSpeech?.side === 'right'
    );
  }

  // 6. Floating comic speech bubble (override line when tapped, or scene line)
  if (interaction?.overrideSpeech) {
    const isRight = interaction.overrideSpeech.side === 'right' && hasTwo;
    drawSpeechBubble(
      ctx,
      interaction.overrideSpeech.text,
      isRight ? rightX : leftX,
      groundY - (isRight ? rightBounce : leftBounce) - 134 * charScale,
      w,
      time
    );
  } else if (scene?.speechLine) {
    drawSpeechBubble(
      ctx,
      scene.speechLine,
      leftX + (hasTwo ? w * 0.08 : 0),
      groundY - leftBounce - 134 * charScale,
      w,
      time
    );
  }

  // 7. Interactive tap sparkle bursts & expanding golden rings
  if (interaction?.bursts?.length) {
    for (const b of interaction.bursts) {
      const p = Math.min(1, b.age / 0.85);
      const alpha = 1 - p;
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 2.5 * (1 - p * 0.5);
      ctx.beginPath();
      ctx.arc(b.x, b.y, 12 + p * 56, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + p * 0.9;
        const r = 10 + p * 48;
        ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#7dd3fc';
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, 3.2 * alpha + 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 8. Gentle transition bloom between scenes
  if (transitionAlpha > 0) {
    ctx.fillStyle = `rgba(255, 244, 210, ${transitionAlpha * 0.35})`;
    ctx.fillRect(0, 0, w, h);
  }
}
