export type GestureCategory =
  | 'Cursor & Orbit'
  | 'Modes & Effects'
  | 'Layers'
  | 'Navigation'
  | 'Motion & Swipes'
  | 'Two-Hand';

export type GestureVfx =
  | 'mandala'
  | 'lotus'
  | 'lightning'
  | 'vortex'
  | 'burst'
  | 'scanline'
  | 'shockwave'
  | 'nova'
  | 'portal'
  | 'reticle';

export interface HandGestureSpec {
  id: string;
  code: number;
  name: string;
  category: GestureCategory;
  pose: string;
  action: string;
  vfx: GestureVfx;
  color: string;
}

export const GESTURE_CATEGORIES: GestureCategory[] = [
  'Cursor & Orbit',
  'Modes & Effects',
  'Layers',
  'Navigation',
  'Motion & Swipes',
  'Two-Hand',
];

/**
 * Full 52-gesture Stark-Tech catalog powering Hand Cam Pro.
 * Every entry maps to a live landmark/motion detector inside HandGestureController.
 */
export const HAND_GESTURE_CATALOG: HandGestureSpec[] = [
  // Cursor & Orbit (1-10)
  { id: 'point-cursor', code: 1, name: 'Air-Cursor', category: 'Cursor & Orbit', pose: '1F Index Point', action: 'Aim cursor at any orb', vfx: 'reticle', color: '#38bdf8' },
  { id: 'pinch-click', code: 2, name: 'Pinch Select', category: 'Cursor & Orbit', pose: 'Thumb + Index Pinch', action: 'Open hovered book/chapter', vfx: 'burst', color: '#fbbf24' },
  { id: 'open-palm-orbit', code: 3, name: 'Palm Orbit', category: 'Cursor & Orbit', pose: 'Open Palm (5F)', action: 'Glide orbit + height layers', vfx: 'reticle', color: '#38bdf8' },
  { id: 'fist-pause', code: 4, name: 'Freeze Lock', category: 'Cursor & Orbit', pose: 'Closed Fist', action: 'Pause auto-rotation', vfx: 'shockwave', color: '#f87171' },
  { id: 'four-spin', code: 5, name: 'Spin Toggle', category: 'Cursor & Orbit', pose: '4 Fingers (Thumb tucked)', action: 'Play / Pause spin', vfx: 'vortex', color: '#34d399' },
  { id: 'thumbs-up', code: 6, name: 'Orbit Reset', category: 'Cursor & Orbit', pose: 'Thumbs Up', action: 'Reset & center view', vfx: 'mandala', color: '#34d399' },
  { id: 'thumbs-down', code: 7, name: 'Step Back', category: 'Cursor & Orbit', pose: 'Thumbs Down', action: 'Back to All Books orbit', vfx: 'portal', color: '#fb7185' },
  { id: 'thumb-left-prev', code: 8, name: 'Rotate Left', category: 'Cursor & Orbit', pose: 'Thumb pointing left', action: 'Nudge orbit left', vfx: 'vortex', color: '#38bdf8' },
  { id: 'thumb-right-next', code: 9, name: 'Rotate Right', category: 'Cursor & Orbit', pose: 'Thumb pointing right', action: 'Nudge orbit right', vfx: 'vortex', color: '#38bdf8' },
  { id: 'tripod-top', code: 10, name: 'Top View', category: 'Cursor & Orbit', pose: 'Thumb + Index + Middle', action: 'Bird’s-eye top view', vfx: 'mandala', color: '#fbbf24' },

  // Modes & Effects (11-20)
  { id: 'peace-scan', code: 11, name: 'Laser Scan', category: 'Modes & Effects', pose: '2F Peace (V)', action: 'Sweep holographic scan', vfx: 'scanline', color: '#fbbf24' },
  { id: 'three-blueprint', code: 12, name: 'Blueprint Grid', category: 'Modes & Effects', pose: '3 Fingers (I+M+R)', action: 'Toggle wireframe mode', vfx: 'scanline', color: '#22d3ee' },
  { id: 'shaka-ambient', code: 13, name: 'Om Drone', category: 'Modes & Effects', pose: 'Shaka (Thumb+Pinky)', action: 'Toggle calm Om sound', vfx: 'lotus', color: '#f59e0b' },
  { id: 'pinky-sound', code: 14, name: 'Audio Chimes', category: 'Modes & Effects', pose: 'Pinky Only Up', action: 'Mute / Unmute sounds', vfx: 'shockwave', color: '#a78bfa' },
  { id: 'claw-expand', code: 15, name: 'Expand Core', category: 'Modes & Effects', pose: 'Spread Wide Palm High', action: 'Expand layers to 95%', vfx: 'nova', color: '#fbbf24' },
  { id: 'flat-chop-collapse', code: 16, name: 'Compact Core', category: 'Modes & Effects', pose: 'Tight Vertical Hand Low', action: 'Collapse layers to 5%', vfx: 'shockwave', color: '#38bdf8' },
  { id: 'double-wave-reset', code: 17, name: 'Quick Wave', category: 'Modes & Effects', pose: 'Wave side to side', action: 'Fresh sparkle reset', vfx: 'burst', color: '#fde047' },
  { id: 'sensitivity-up', code: 18, name: 'High Speed', category: 'Modes & Effects', pose: 'Ring + Middle + Pinky low', action: 'Step sensitivity', vfx: 'burst', color: '#22d3ee' },
  { id: 'cursor-pulse', code: 19, name: 'Target Lock', category: 'Modes & Effects', pose: 'Hold 1F on orb 0.6s', action: 'Dwell auto-select orb', vfx: 'mandala', color: '#fbbf24' },
  { id: 'ok-shloka', code: 20, name: 'Aaj ka Shloka', category: 'Modes & Effects', pose: 'OK Sign (O + 3F)', action: 'Open daily sacred verse', vfx: 'lotus', color: '#f59e0b' },

  // Layers (21-27)
  { id: 'rock-layer', code: 21, name: 'Next Layer', category: 'Layers', pose: 'Rock Sign (I+P)', action: 'Cycle scripture layers', vfx: 'portal', color: '#c084fc' },
  { id: 'pinch-middle-vedas', code: 22, name: 'Vedas Layer', category: 'Layers', pose: 'Thumb + Middle Pinch', action: 'Filter Vedas ring', vfx: 'mandala', color: '#f59e0b' },
  { id: 'pinch-ring-upanishads', code: 23, name: 'Upanishads', category: 'Layers', pose: 'Thumb + Ring Pinch', action: 'Filter Upanishads ring', vfx: 'lotus', color: '#38bdf8' },
  { id: 'pinch-pinky-puranas', code: 24, name: 'Puranas Layer', category: 'Layers', pose: 'Thumb + Pinky Pinch', action: 'Filter Puranas ring', vfx: 'portal', color: '#a78bfa' },
  { id: 'three-mid-itihasas', code: 25, name: 'Itihasas Layer', category: 'Layers', pose: 'Middle + Ring + Pinky', action: 'Filter Itihasas ring', vfx: 'burst', color: '#fb7185' },
  { id: 'ring-pinky-granthas', code: 26, name: 'Granthas Layer', category: 'Layers', pose: 'Ring + Pinky Up', action: 'Filter Granthas ring', vfx: 'shockwave', color: '#34d399' },
  { id: 'index-ring-all', code: 27, name: 'All Books', category: 'Layers', pose: 'Index + Ring Up', action: 'Show all rings', vfx: 'nova', color: '#fde68a' },

  // Navigation (28-33)
  { id: 'l-shape-search', code: 28, name: 'Quick Jump', category: 'Navigation', pose: 'L-Shape (Thumb+Index)', action: 'Open instant search', vfx: 'portal', color: '#38bdf8' },
  { id: 'finger-gun-story', code: 29, name: 'Story Video', category: 'Navigation', pose: 'Finger Gun (Thumb+I forward)', action: 'Play cartoon story', vfx: 'nova', color: '#fbbf24' },
  { id: 'ily-gods', code: 30, name: 'Gods Universe', category: 'Navigation', pose: 'ILY (Thumb+I+P)', action: 'Open Deities view', vfx: 'lotus', color: '#f472b6' },
  { id: 'middle-ring-library', code: 31, name: 'Library View', category: 'Navigation', pose: 'Middle + Ring Up', action: 'Open Scripture Library', vfx: 'portal', color: '#22d3ee' },
  { id: 'ring-only-saved', code: 32, name: 'Saved Shelf', category: 'Navigation', pose: 'Ring Finger Only', action: 'Open Saved notes', vfx: 'burst', color: '#34d399' },
  { id: 'index-mid-thumb-compare', code: 33, name: 'Compare View', category: 'Navigation', pose: 'Peace + Thumb Out', action: 'Open Compare view', vfx: 'lightning', color: '#60a5fa' },

  // Motion & Swipes (34-40)
  { id: 'flick-left', code: 34, name: 'Flick Left', category: 'Motion & Swipes', pose: 'Fast swipe left', action: 'Spin impulse left', vfx: 'vortex', color: '#38bdf8' },
  { id: 'flick-right', code: 35, name: 'Flick Right', category: 'Motion & Swipes', pose: 'Fast swipe right', action: 'Spin impulse right', vfx: 'vortex', color: '#38bdf8' },
  { id: 'flick-up', code: 36, name: 'Flick Up', category: 'Motion & Swipes', pose: 'Fast swipe up', action: 'Tilt orbit upward', vfx: 'burst', color: '#fbbf24' },
  { id: 'flick-down', code: 37, name: 'Flick Down', category: 'Motion & Swipes', pose: 'Fast swipe down', action: 'Tilt orbit downward', vfx: 'burst', color: '#fbbf24' },
  { id: 'push-zoom-in', code: 38, name: 'Palm Push In', category: 'Motion & Swipes', pose: 'Push hand closer', action: 'Fast zoom in', vfx: 'nova', color: '#fbbf24' },
  { id: 'pull-zoom-out', code: 39, name: 'Palm Pull Out', category: 'Motion & Swipes', pose: 'Pull hand farther', action: 'Fast zoom out', vfx: 'shockwave', color: '#38bdf8' },
  { id: 'swirl-cw', code: 40, name: 'Swirl CW / CCW', category: 'Motion & Swipes', pose: 'Circle hand CW or CCW', action: 'Vortex galaxy spin', vfx: 'vortex', color: '#c084fc' },

  // Two-Hand Stark-Tech Combos (41-52)
  { id: 'two-hand-zoom-in', code: 41, name: '2H Spread Zoom', category: 'Two-Hand', pose: 'Move hands apart', action: 'Smooth zoom in', vfx: 'lightning', color: '#fbbf24' },
  { id: 'two-hand-zoom-out', code: 42, name: '2H Pinch Zoom', category: 'Two-Hand', pose: 'Move hands together', action: 'Smooth zoom out', vfx: 'lightning', color: '#38bdf8' },
  { id: 'two-hand-tilt-left', code: 43, name: '2H Tilt Left', category: 'Two-Hand', pose: 'Left hand lower', action: 'Roll orbit left', vfx: 'vortex', color: '#38bdf8' },
  { id: 'two-hand-tilt-right', code: 44, name: '2H Tilt Right', category: 'Two-Hand', pose: 'Right hand lower', action: 'Roll orbit right', vfx: 'vortex', color: '#fbbf24' },
  { id: 'two-hand-pan-orbit', code: 45, name: '2H Dual Orbit', category: 'Two-Hand', pose: 'Move both together', action: 'Dual-hand precision orbit', vfx: 'reticle', color: '#38bdf8' },
  { id: 'two-hand-namaste', code: 46, name: 'Namaste Bloom', category: 'Two-Hand', pose: 'Hands joined in prayer', action: 'Center + Om Drone + Lotus', vfx: 'lotus', color: '#fde047' },
  { id: 'two-hand-double-fist', code: 47, name: 'Double Lock', category: 'Two-Hand', pose: 'Both hands closed fist', action: 'Full freeze + shield', vfx: 'shockwave', color: '#f87171' },
  { id: 'two-hand-double-peace', code: 48, name: 'Hyper Scan', category: 'Two-Hand', pose: 'Both hands Peace (V)', action: 'Scan + dual lightning', vfx: 'lightning', color: '#22d3ee' },
  { id: 'two-hand-double-palm-high', code: 49, name: 'Solar Nova', category: 'Two-Hand', pose: 'Both open palms high', action: 'Max explode layers 100%', vfx: 'nova', color: '#fbbf24' },
  { id: 'two-hand-double-palm-low', code: 50, name: 'Sphere Fold', category: 'Two-Hand', pose: 'Both open palms low', action: 'Collapse layers to 0%', vfx: 'mandala', color: '#38bdf8' },
  { id: 'two-hand-frame-story', code: 51, name: 'Cinema Frame', category: 'Two-Hand', pose: 'Both hands L-frame', action: 'Open Story Video theater', vfx: 'portal', color: '#fbbf24' },
  { id: 'two-hand-clap-pulse', code: 52, name: 'Clap Shockwave', category: 'Two-Hand', pose: 'Quick hand clap', action: 'Reset + scan pulse wave', vfx: 'nova', color: '#34d399' },
];
