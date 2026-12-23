# Ved Yantra — Holographic Scripture Observatory

**Ved Yantra** is an interactive, offline-ready 3D holographic observatory for exploring the **Vedas, Upanishads, Itihasas, Puranas, Granthas, and 33 Koti Devtas** — combining a WebGL sacred universe, **52+ animated Hand Cam gestures**, a live web-connected **Yantra AI** voice assistant (**"Hey Yantra"**), multilingual animated story videos, and full PWA offline support.

---

## Key Features

### 1. 3D Holographic Scripture Observatory & Chapter Orbits
- Interactive Three.js galaxy organized into sacred rings: **Vedas, Upanishads, Itihasas, Puranas, and Granthas**.
- Tap or pinch any glowing book to spawn its own **dedicated 3D Chapter Orbit** (e.g. Bhagavad Gita 18 chapters, Ramayana 7 kandas, Rigveda 10 mandalas, Mahabharata 18 parvas, and more).
- Live controls for **Blueprint wireframe mode**, **Laser Scan sweeps**, **Layer Expansion**, **Auto-Rotate**, **Calm Om Drone**, and **Instant Reset**.

### 2. Hand Cam Pro — 52 Live Gestures & Real-Time Animations
- Powered by **21-point two-hand tracking** with an **offline motion-glide fallback** so gestures work even without internet.
- **Physics momentum glide**, **scale-invariant distance detection** (works close or far), and **speed-adaptive Air-Cursor** with magnetic locking and pinch/dwell selection.
- **Rich real-time VFX animations** rendered directly on the camera feed: spinning Arc-Reactor palm reticles, blooming **Sacred Lotus & Mandala geometry**, **electric lightning arcs** between both hands, **galaxy vortex swirls**, **golden particle bursts**, **laser scan grids**, **shockwave ripples**, and **5-fingertip neon comet ribbons**.
- **52 working gestures** across 6 categories:
  - **Cursor & Orbit**: 1F Air-Cursor, Pinch Select, Open Palm Orbit, Fist Lock, 4F Spin Toggle, Thumbs-Up Reset, Thumbs-Down Back, Thumb Left/Right, Top View.
  - **Modes & Effects**: 2F Laser Scan, 3F Blueprint, Shaka Om Drone, Pinky Sound Mute, Spread Core, Compact Core, Quick Wave, OK Daily Shloka.
  - **Layers**: Rock Sign Next Layer, Thumb+Middle Vedas, Thumb+Ring Upanishads, Thumb+Pinky Puranas, M+R+P Itihasas, R+P Granthas, Index+Ring All Books.
  - **Navigation**: L-Shape Quick Jump, Finger Gun Story Video, ILY Gods Universe, M+R Library, Ring Saved Shelf, Scout Compare.
  - **Motion & Swipes**: Flick Left/Right/Up/Down, Push Zoom In, Pull Zoom Out, Clockwise & Counter-Clockwise Orbit Swirl.
  - **Two-Hand Combos**: Spread/Pinch Zoom, Tilt Left/Right, Dual Orbit, **Namaste Lotus Bloom**, Double Fist Shield, Double Peace Hyper Scan, Solar Nova Explode, Sphere Fold, Cinema Frame Story, and Clap Shockwave.

### 3. Yantra AI ("Hey Yantra") — Live Web Voice Assistant
- Hands-free wake word (**"Hey Yantra"** / **"हे यंत्र"**) with continuous voice mode and HD spoken replies.
- Connected to **live Google Search** with clickable web sources for real-time factual queries.
- Controls the 3D orbit, Hand Cam, Story Videos, tabs, and overlays by voice — plus noise filtering and one-tap **Recycle/Clean chat**.

### 4. Gods & 33 Koti Devtas Universe
- Individual profiles for **all 33 Koti Devtas** (12 Adityas, 11 Rudras, 8 Vasus, 2 Ashvins) plus Trimurti, Devi, Navagrahas, and Dashavatara.
- Custom **3D deity universe hologram**, centered animated sacred emblems, and high-resolution devotional portraits cached offline.

### 5. Automated Multilingual Cartoon Story Theater
- Automated story videos strictly for Vedas, epics, Puranas, and side-by-side scripture comparisons.
- Available in **English, Hinglish, and Hindi** with built-in offline story packs, quizzes, and earned moral badges.

### 6. Offline-First Installable PWA
- Install directly on desktop, Android, or iOS via Workbox caching (app shell, fonts, deity portraits, and offline story library).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons
- **3D & Vision**: Three.js, `@mediapipe/tasks-vision` (2-hand 21-point landmark tracking)
- **Backend & AI**: Express, `@google/genai` (Interactions API with live Google Search grounding + function calling)
- **Offline PWA**: `vite-plugin-pwa` (Workbox service worker + Web App Manifest)

---

## Quick Start

```bash
npm install
npm run dev
```

App runs on `http://localhost:3000`.

### Scripts
- `npm run dev` — Start development server (`server.ts` + Vite middleware)
- `npm run build` — Build production bundle
- `npm run start` — Serve production build (`node server.ts`)
- `npm run lint` — Type-check with TypeScript (`tsc --noEmit`)

### Environment Variables
Configure your Gemini API key in `.env` (see `.env.example`):
```env
GEMINI_API_KEY=your_api_key_here
```

---

## Keyboard Shortcuts
- `Ctrl/Cmd + K` or `/` — Quick Jump search
- `H` — Toggle Hand Cam Pro
- `B` — Toggle Blueprint wireframe mode
- `S` — Sweep holographic Laser Scan
- `D` — Hide / Show bottom Control Dock
- `Esc` — Close active panel or return to All Books Orbit

---

## License
Built with devotion and curiosity — explore Ved Yantra freely and share wisely.
