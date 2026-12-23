import type { DeitySymbolKey } from '../types/scripture';

interface DeitySymbolProps {
  symbol: DeitySymbolKey;
  color: string;
  size?: number;
  animated?: boolean;
  className?: string;
}

/**
 * Animated holographic sacred symbols (Ayudha & emblems).
 * Features counter-rotating orbital reticle rings, breathing aura glow,
 * and crisp geometric vector iconography for all 54 deities.
 */
export default function DeitySymbol({
  symbol,
  color,
  size = 48,
  animated = true,
  className = '',
}: DeitySymbolProps) {
  const common = {
    stroke: color,
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle radial glow core */}
      <circle cx="32" cy="32" r="22" fill={color} fillOpacity="0.06" className={animated ? 'holo-breathe' : ''} />

      {/* Outer rotating calibration ring with cardinal notches */}
      <g className={animated ? 'holo-orbit-cw' : ''}>
        <circle
          cx="32"
          cy="32"
          r="29"
          stroke={color}
          strokeWidth="0.9"
          strokeOpacity="0.34"
          strokeDasharray="10 6 2 6"
          fill="none"
        />
        <line x1="32" y1="1.5" x2="32" y2="5" stroke={color} strokeWidth="1.4" strokeOpacity="0.7" />
        <line x1="32" y1="59" x2="32" y2="62.5" stroke={color} strokeWidth="1.4" strokeOpacity="0.7" />
      </g>

      {/* Inner counter-rotating dashed ring */}
      <g className={animated ? 'holo-orbit-ccw' : ''}>
        <circle
          cx="32"
          cy="32"
          r="24.5"
          stroke={color}
          strokeWidth="0.75"
          strokeOpacity="0.22"
          strokeDasharray="2.5 4"
          fill="none"
        />
        <circle cx="32" cy="7.5" r="1.4" fill={color} fillOpacity="0.75" />
      </g>

      {/* Emblem body */}
      <g className={animated ? 'holo-breathe' : ''}>
        {symbol === 'trishul' && (
          <g {...common}>
            <line x1="32" y1="13" x2="32" y2="52" />
            <path d="M32 10 L35 16 L29 16 Z" fill={color} fillOpacity="0.38" />
            <path d="M21 15 C20 26 24 30 32 30 C40 30 44 26 43 15" />
            <path d="M20 14 L23 18" />
            <path d="M44 14 L41 18" />
            <path d="M26 37 L38 43 L38 37 L26 43 Z" fill={color} fillOpacity="0.22" />
          </g>
        )}

        {symbol === 'chakra' && (
          <g {...common}>
            <circle cx="32" cy="32" r="13.5" />
            <circle cx="32" cy="32" r="4.8" fill={color} fillOpacity="0.32" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <g key={deg}>
                  <line
                    x1={32 + Math.cos(rad) * 4.8}
                    y1={32 + Math.sin(rad) * 4.8}
                    x2={32 + Math.cos(rad) * 13.5}
                    y2={32 + Math.sin(rad) * 13.5}
                    strokeWidth="1.05"
                  />
                  <line
                    x1={32 + Math.cos(rad) * 13.5}
                    y1={32 + Math.sin(rad) * 13.5}
                    x2={32 + Math.cos(rad) * 19.5}
                    y2={32 + Math.sin(rad) * 19.5}
                    strokeWidth="1.75"
                  />
                </g>
              );
            })}
          </g>
        )}

        {symbol === 'lotus' && (
          <g {...common}>
            <path d="M32 14 C26 23 26 34 32 42 C38 34 38 23 32 14 Z" fill={color} fillOpacity="0.25" />
            <path d="M32 42 C24 39 17 31 18 22 C24 24 29 31 32 42 Z" />
            <path d="M32 42 C40 39 47 31 46 22 C40 24 35 31 32 42 Z" />
            <path d="M32 42 C22 44 13 40 12 34 C19 34 25 36 32 42 Z" />
            <path d="M32 42 C42 44 51 40 52 34 C45 34 39 36 32 42 Z" />
            <path d="M22 48 Q32 45 42 48" strokeWidth="1.3" />
          </g>
        )}

        {symbol === 'flute' && (
          <g {...common}>
            <line x1="14" y1="42" x2="49" y2="24" strokeWidth="3.2" />
            <circle cx="24" cy="36.8" r="1.1" fill="#050811" stroke="none" />
            <circle cx="29" cy="34.2" r="1.1" fill="#050811" stroke="none" />
            <circle cx="34" cy="31.7" r="1.1" fill="#050811" stroke="none" />
            <circle cx="39" cy="29.1" r="1.1" fill="#050811" stroke="none" />
            <path d="M30 28 C30 16 39 12 41 18 C43 24 35 28 30 28 Z" fill={color} fillOpacity="0.22" />
            <circle cx="37" cy="19" r="2.2" fill={color} fillOpacity="0.7" stroke="none" />
          </g>
        )}

        {symbol === 'bow' && (
          <g {...common}>
            <path d="M24 12 C42 20 42 44 24 52" strokeWidth="2.1" />
            <line x1="24" y1="12" x2="24" y2="52" strokeWidth="1.1" />
            <line x1="14" y1="32" x2="48" y2="32" strokeWidth="1.9" />
            <path d="M48 32 L42 28 L42 36 Z" fill={color} fillOpacity="0.45" />
            <path d="M14 32 L18 29 M14 32 L18 35" strokeWidth="1.2" />
          </g>
        )}

        {symbol === 'gada' && (
          <g {...common}>
            <line x1="32" y1="29" x2="32" y2="52" strokeWidth="2.2" />
            <line x1="26" y1="50" x2="38" y2="50" strokeWidth="2" />
            <circle cx="32" cy="22" r="10" fill={color} fillOpacity="0.22" />
            <path d="M32 12 L32 32 M22 22 L42 22" strokeWidth="1" strokeOpacity="0.6" />
            <path d="M32 8 L35 12 L29 12 Z" fill={color} fillOpacity="0.52" />
          </g>
        )}

        {symbol === 'veena' && (
          <g {...common}>
            <circle cx="24" cy="40" r="8.5" fill={color} fillOpacity="0.2" />
            <circle cx="42" cy="20" r="4.5" />
            <line x1="29" y1="34" x2="43" y2="20" strokeWidth="2.6" />
            <line x1="22" y1="38" x2="40" y2="22" strokeWidth="0.9" strokeOpacity="0.85" />
            <line x1="26" y1="42" x2="44" y2="24" strokeWidth="0.9" strokeOpacity="0.85" />
            <path d="M14 48 L22 44" strokeWidth="1.5" />
          </g>
        )}

        {symbol === 'sun' && (
          <g {...common}>
            <circle cx="32" cy="32" r="8.8" fill={color} fillOpacity="0.3" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={32 + Math.cos(rad) * 12.5}
                  y1={32 + Math.sin(rad) * 12.5}
                  x2={32 + Math.cos(rad) * (deg % 90 === 0 ? 21 : 18)}
                  y2={32 + Math.sin(rad) * (deg % 90 === 0 ? 21 : 18)}
                  strokeWidth={deg % 90 === 0 ? 2 : 1.3}
                />
              );
            })}
          </g>
        )}

        {symbol === 'flame' && (
          <g {...common}>
            <path
              d="M32 12 C27 22 18 28 19 39 C20 47 26 51 32 51 C38 51 44 47 45 39 C46 28 37 22 32 12 Z"
              fill={color}
              fillOpacity="0.24"
            />
            <path
              d="M32 25 C28 31 26 35 27 40 C28 44 30 46 32 46 C34 46 36 44 37 40 C38 35 36 31 32 25 Z"
              fill={color}
              fillOpacity="0.48"
            />
            <line x1="21" y1="53" x2="43" y2="53" strokeWidth="1.4" />
          </g>
        )}

        {symbol === 'vajra' && (
          <g {...common}>
            <circle cx="32" cy="32" r="4.5" fill={color} fillOpacity="0.36" />
            <path d="M32 27 L32 12" strokeWidth="2" />
            <path d="M32 27 C25 22 25 14 32 11 C39 14 39 22 32 27 Z" />
            <path d="M32 37 L32 52" strokeWidth="2" />
            <path d="M32 37 C25 42 25 50 32 53 C39 50 39 42 32 37 Z" />
            <line x1="23" y1="32" x2="41" y2="32" strokeWidth="1.2" />
          </g>
        )}

        {symbol === 'vel' && (
          <g {...common}>
            <line x1="32" y1="30" x2="32" y2="53" strokeWidth="2.1" />
            <path d="M32 10 C39 18 41 25 32 31 C23 25 25 18 32 10 Z" fill={color} fillOpacity="0.28" />
            <line x1="27" y1="32" x2="37" y2="32" strokeWidth="1.4" />
          </g>
        )}

        {symbol === 'sword' && (
          <g {...common}>
            <path d="M32 11 L36 17 L35 39 L29 39 L28 17 Z" fill={color} fillOpacity="0.24" />
            <line x1="23" y1="39" x2="41" y2="39" strokeWidth="2.2" />
            <line x1="32" y1="39" x2="32" y2="50" strokeWidth="2.2" />
            <circle cx="32" cy="51.5" r="2" fill={color} fillOpacity="0.52" />
          </g>
        )}

        {symbol === 'kalasha' && (
          <g {...common}>
            <path d="M27 25 L37 25 L41 39 C41 46 37 50 32 50 C27 50 23 46 23 39 Z" fill={color} fillOpacity="0.22" />
            <path d="M25 22 Q32 13 39 22" />
            <path d="M32 16 L32 10" />
            <path d="M24 23 L19 18 M40 23 L45 18" strokeWidth="1.4" />
            <line x1="25" y1="52" x2="39" y2="52" strokeWidth="1.4" />
          </g>
        )}

        {symbol === 'water' && (
          <g {...common}>
            <path d="M14 28 Q23 20 32 28 T50 28" />
            <path d="M14 36 Q23 28 32 36 T50 36" />
            <path d="M18 44 Q25 38 32 44 T46 44" strokeOpacity="0.7" />
            <circle cx="32" cy="18" r="4" fill={color} fillOpacity="0.28" />
          </g>
        )}

        {symbol === 'conch' && (
          <g {...common}>
            <path d="M32 13 C42 18 44 33 36 45 C32 50 26 50 24 44 C20 33 23 19 32 13 Z" fill={color} fillOpacity="0.22" />
            <path d="M26 24 Q33 28 38 24 M24 33 Q32 37 39 33" strokeWidth="1.2" />
          </g>
        )}

        {symbol === 'modak' && (
          <g {...common}>
            <path d="M32 13 C36 22 47 28 45 41 C43 47 38 50 32 50 C26 50 21 47 19 41 C17 28 28 22 32 13 Z" fill={color} fillOpacity="0.22" />
            <path d="M32 14 L26 49 M32 14 L38 49 M32 14 L32 50" strokeWidth="1" strokeOpacity="0.55" />
          </g>
        )}

        {symbol === 'dawn' && (
          <g {...common}>
            <line x1="12" y1="40" x2="52" y2="40" strokeWidth="1.6" />
            <path d="M20 40 A12 12 0 0 1 44 40" fill={color} fillOpacity="0.25" />
            <line x1="32" y1="15" x2="32" y2="23" />
            <line x1="19" y1="22" x2="23" y2="26" />
            <line x1="45" y1="22" x2="41" y2="26" />
            <line x1="20" y1="46" x2="44" y2="46" strokeOpacity="0.55" />
          </g>
        )}

        {symbol === 'lion' && (
          <g {...common}>
            <polygon points="32,12 37,24 50,24 39,32 43,45 32,37 21,45 25,32 14,24 27,24" fill={color} fillOpacity="0.22" />
            <circle cx="32" cy="30" r="5" fill={color} fillOpacity="0.48" stroke="none" />
          </g>
        )}

        {symbol === 'narasimha' && (
          <g {...common}>
            <rect x="18" y="14" width="9" height="36" strokeOpacity="0.7" />
            <rect x="37" y="14" width="9" height="36" strokeOpacity="0.7" />
            <path d="M32 10 L32 54" strokeWidth="2.4" />
            <circle cx="32" cy="32" r="7" fill={color} fillOpacity="0.34" />
          </g>
        )}

        {symbol === 'trimukha' && (
          <g {...common}>
            <circle cx="32" cy="23" r="9.5" fill={color} fillOpacity="0.16" />
            <circle cx="23" cy="38" r="9.5" fill={color} fillOpacity="0.16" />
            <circle cx="41" cy="38" r="9.5" fill={color} fillOpacity="0.16" />
            <circle cx="32" cy="33" r="2.2" fill={color} stroke="none" />
          </g>
        )}

        {symbol === 'wind' && (
          <g {...common}>
            <path d="M14 24 H39 A5 5 0 1 0 34 19" />
            <path d="M12 32 H46 A5 5 0 1 1 41 37" />
            <path d="M18 40 H35 A4 4 0 1 1 31 44" />
          </g>
        )}

        {symbol === 'moon' && (
          <g {...common}>
            <path d="M38 15 A17 17 0 1 0 47 41 A13 13 0 1 1 38 15 Z" fill={color} fillOpacity="0.25" />
            <circle cx="42" cy="23" r="1.7" fill={color} stroke="none" />
          </g>
        )}

        {symbol === 'stars' && (
          <g {...common}>
            <path d="M32 12 L35 26 L49 29 L35 32 L32 46 L29 32 L15 29 L29 26 Z" fill={color} fillOpacity="0.24" />
            <circle cx="45" cy="17" r="2" fill={color} stroke="none" />
            <circle cx="19" cy="43" r="1.6" fill={color} stroke="none" />
          </g>
        )}

        {symbol === 'twins' && (
          <g {...common}>
            <circle cx="24" cy="24" r="5" fill={color} fillOpacity="0.25" />
            <circle cx="40" cy="24" r="5" fill={color} fillOpacity="0.25" />
            <path d="M16 44 C16 35 32 35 32 44" />
            <path d="M32 44 C32 35 48 35 48 44" />
          </g>
        )}

        {symbol === 'path' && (
          <g {...common}>
            <path d="M22 50 L28 16 M42 50 L36 16" />
            <line x1="25" y1="40" x2="39" y2="40" strokeOpacity="0.6" />
            <line x1="27" y1="29" x2="37" y2="29" strokeOpacity="0.6" />
            <circle cx="32" cy="14" r="3" fill={color} fillOpacity="0.45" />
          </g>
        )}

        {symbol === 'architect' && (
          <g {...common}>
            <polygon points="32,12 50,44 14,44" fill={color} fillOpacity="0.16" />
            <circle cx="32" cy="33" r="6" />
            <line x1="32" y1="12" x2="32" y2="44" strokeWidth="1.2" strokeOpacity="0.7" />
          </g>
        )}

        {symbol === 'scroll' && (
          <g {...common}>
            <rect x="20" y="16" width="24" height="32" rx="2" fill={color} fillOpacity="0.16" />
            <line x1="25" y1="24" x2="39" y2="24" strokeWidth="1.3" />
            <line x1="25" y1="31" x2="39" y2="31" strokeWidth="1.3" />
            <line x1="25" y1="38" x2="34" y2="38" strokeWidth="1.3" />
          </g>
        )}

        {symbol === 'scale' && (
          <g {...common}>
            <line x1="32" y1="14" x2="32" y2="48" />
            <line x1="16" y1="22" x2="48" y2="22" />
            <path d="M16 22 L12 33 H20 Z" fill={color} fillOpacity="0.22" />
            <path d="M48 22 L44 33 H52 Z" fill={color} fillOpacity="0.22" />
            <line x1="23" y1="48" x2="41" y2="48" />
          </g>
        )}

        {symbol === 'treasure' && (
          <g {...common}>
            <path d="M18 32 H46 L42 46 H22 Z" fill={color} fillOpacity="0.22" />
            <path d="M22 32 L25 22 H39 L42 32" />
            <circle cx="32" cy="28" r="3" fill={color} fillOpacity="0.55" stroke="none" />
          </g>
        )}

        {symbol === 'saturn' && (
          <g {...common}>
            <circle cx="32" cy="32" r="9.5" fill={color} fillOpacity="0.22" />
            <ellipse cx="32" cy="32" rx="20" ry="6.5" transform="rotate(-22 32 32)" />
          </g>
        )}

        {symbol === 'eclipse' && (
          <g {...common}>
            <circle cx="26" cy="32" r="10.5" fill={color} fillOpacity="0.26" />
            <circle cx="38" cy="32" r="10.5" strokeDasharray="3 2.5" />
          </g>
        )}

        {symbol === 'river' && (
          <g {...common}>
            <path d="M36 12 C22 18 42 26 28 34 C16 40 38 46 28 52" strokeWidth="2.4" />
            <path d="M44 16 C32 21 48 29 36 37" strokeOpacity="0.55" strokeWidth="1.2" />
          </g>
        )}

        {symbol === 'fish' && (
          <g {...common}>
            <path d="M16 32 C24 20 38 20 46 32 C38 44 24 44 16 32 Z" fill={color} fillOpacity="0.22" />
            <path d="M46 32 L53 24 V40 Z" fill={color} fillOpacity="0.3" />
            <circle cx="24" cy="30" r="1.6" fill={color} stroke="none" />
          </g>
        )}

        {symbol === 'turtle' && (
          <g {...common}>
            <ellipse cx="32" cy="32" rx="14" ry="10" fill={color} fillOpacity="0.22" />
            <path d="M24 26 L32 22 L40 26 L40 38 L32 42 L24 38 Z" strokeWidth="1.1" />
            <circle cx="48" cy="32" r="3" />
          </g>
        )}

        {symbol === 'boar' && (
          <g {...common}>
            <circle cx="32" cy="32" r="12" fill={color} fillOpacity="0.18" />
            <path d="M21 30 C21 20 43 20 43 30" strokeWidth="2.2" />
            <path d="M17 34 Q24 44 32 38" strokeWidth="2" />
            <path d="M47 34 Q40 44 32 38" strokeWidth="2" />
          </g>
        )}

        {symbol === 'steps' && (
          <g {...common}>
            <polyline points="15,46 25,46 25,36 35,36 35,26 45,26 45,16" strokeWidth="2.3" />
            <line x1="15" y1="50" x2="49" y2="50" strokeOpacity="0.5" />
          </g>
        )}

        {symbol === 'axe' && (
          <g {...common}>
            <line x1="22" y1="50" x2="44" y2="14" strokeWidth="2.3" />
            <path d="M29 22 C41 16 48 25 41 34 L34 29 Z" fill={color} fillOpacity="0.26" />
          </g>
        )}

        {symbol === 'eagle' && (
          <g {...common}>
            <path d="M12 26 Q24 18 32 30 Q40 18 52 26 Q42 36 32 44 Q22 36 12 26 Z" fill={color} fillOpacity="0.22" />
            <circle cx="32" cy="24" r="2.8" fill={color} stroke="none" />
          </g>
        )}

        {symbol === 'bull' && (
          <g {...common}>
            <path d="M17 18 C17 28 24 30 32 30 C40 30 47 28 47 18" strokeWidth="2.2" />
            <path d="M24 30 L27 46 H37 L40 30 Z" fill={color} fillOpacity="0.2" />
          </g>
        )}

        {symbol === 'leaf' && (
          <g {...common}>
            <path d="M32 13 C44 20 46 38 32 50 C18 38 20 20 32 13 Z" fill={color} fillOpacity="0.24" />
            <line x1="32" y1="15" x2="32" y2="50" strokeWidth="1.2" />
          </g>
        )}

        {symbol === 'sky' && (
          <g {...common}>
            <path d="M14 28 A18 18 0 0 1 50 28" />
            <path d="M18 38 A18 18 0 0 0 46 38" strokeOpacity="0.7" />
            <circle cx="32" cy="33" r="4" fill={color} fillOpacity="0.32" />
          </g>
        )}

        {symbol === 'storm' && (
          <g {...common}>
            <path d="M35 12 L22 33 H32 L28 52 L43 29 H33 Z" fill={color} fillOpacity="0.26" />
          </g>
        )}

        {symbol === 'crown' && (
          <g {...common}>
            <path d="M15 41 L18 22 L27 31 L32 18 L37 31 L46 22 L49 41 Z" fill={color} fillOpacity="0.22" />
            <line x1="15" y1="45" x2="49" y2="45" strokeWidth="1.8" />
          </g>
        )}

        {symbol === 'cup' && (
          <g {...common}>
            <path d="M20 18 H44 L40 33 C38 39 26 39 24 33 Z" fill={color} fillOpacity="0.22" />
            <line x1="32" y1="38" x2="32" y2="48" />
            <line x1="23" y1="48" x2="41" y2="48" />
          </g>
        )}

        {symbol === 'heart' && (
          <g {...common}>
            <path
              d="M32 49 C20 40 15 32 15 24 C15 18 20 14 25 14 C28.5 14 31 16.5 32 19 C33 16.5 35.5 14 39 14 C44 14 49 18 49 24 C49 32 44 40 32 49 Z"
              fill={color}
              fillOpacity="0.24"
            />
          </g>
        )}

        {/* ── 33 Koti Unique Emblems ── */}
        {symbol === 'creator-orb' && (
          <g {...common}>
            <circle cx="32" cy="32" r="13" fill={color} fillOpacity="0.16" />
            <ellipse cx="32" cy="32" rx="19" ry="7" />
            <ellipse cx="32" cy="32" rx="7" ry="19" />
            <circle cx="32" cy="32" r="3.4" fill={color} fillOpacity="0.65" stroke="none" />
          </g>
        )}

        {symbol === 'fortune-diamond' && (
          <g {...common}>
            <polygon points="32,11 49,32 32,53 15,32" fill={color} fillOpacity="0.2" />
            <polygon points="32,20 41,32 32,44 23,32" fill={color} fillOpacity="0.32" />
            <circle cx="32" cy="32" r="2.6" fill={color} stroke="none" />
          </g>
        )}

        {symbol === 'prism-share' && (
          <g {...common}>
            <polygon points="32,13 49,45 15,45" fill={color} fillOpacity="0.16" />
            <line x1="12" y1="28" x2="26" y2="28" strokeOpacity="0.8" />
            <line x1="38" y1="25" x2="52" y2="19" />
            <line x1="40" y1="31" x2="53" y2="31" />
            <line x1="42" y1="37" x2="52" y2="43" />
          </g>
        )}

        {symbol === 'gayatri-ray' && (
          <g {...common}>
            <circle cx="32" cy="38" r="6" fill={color} fillOpacity="0.32" />
            <path d="M12 41 Q32 23 52 41" />
            <line x1="32" y1="10" x2="32" y2="27" strokeWidth="2.1" />
            <line x1="21" y1="14" x2="27" y2="29" />
            <line x1="43" y1="14" x2="37" y2="29" />
            <line x1="14" y1="23" x2="23" y2="33" strokeOpacity="0.7" />
            <line x1="50" y1="23" x2="41" y2="33" strokeOpacity="0.7" />
          </g>
        )}

        {symbol === 'anvil' && (
          <g {...common}>
            <path d="M15 26 H47 L42 35 H22 Z" fill={color} fillOpacity="0.22" />
            <rect x="27" y="35" width="10" height="9" fill={color} fillOpacity="0.16" />
            <line x1="18" y1="46" x2="46" y2="46" strokeWidth="2.1" />
            <line x1="32" y1="12" x2="32" y2="22" strokeWidth="2" />
            <line x1="25" y1="15" x2="39" y2="15" strokeWidth="3.2" />
          </g>
        )}

        {symbol === 'kapala' && (
          <g {...common}>
            <path d="M14 29 A18 15 0 0 0 50 29 Z" fill={color} fillOpacity="0.22" />
            <path d="M17 29 Q32 23 47 29" />
            <circle cx="32" cy="19" r="3" fill={color} fillOpacity="0.55" stroke="none" />
            <line x1="24" y1="49" x2="40" y2="49" strokeOpacity="0.65" />
          </g>
        )}

        {symbol === 'amber-eye' && (
          <g {...common}>
            <path d="M12 32 Q32 14 52 32 Q32 50 12 32 Z" fill={color} fillOpacity="0.16" />
            <circle cx="32" cy="32" r="7.5" fill={color} fillOpacity="0.28" />
            <circle cx="32" cy="32" r="3" fill={color} stroke="none" />
            <line x1="32" y1="12" x2="32" y2="17" strokeOpacity="0.7" />
          </g>
        )}

        {symbol === 'pillar-force' && (
          <g {...common}>
            <rect x="25" y="15" width="14" height="34" fill={color} fillOpacity="0.2" />
            <line x1="18" y1="15" x2="46" y2="15" strokeWidth="2.4" />
            <line x1="18" y1="49" x2="46" y2="49" strokeWidth="2.4" />
            <line x1="25" y1="26" x2="39" y2="26" strokeOpacity="0.65" />
            <line x1="25" y1="38" x2="39" y2="38" strokeOpacity="0.65" />
          </g>
        )}

        {symbol === 'triple-eye' && (
          <g {...common}>
            <path d="M32 12 C40 20 40 34 32 42 C24 34 24 20 32 12 Z" fill={color} fillOpacity="0.22" />
            <circle cx="32" cy="27" r="4" fill={color} fillOpacity="0.6" stroke="none" />
            <path d="M14 44 H26 M38 44 H50" strokeWidth="1.6" />
            <circle cx="20" cy="44" r="2.2" />
            <circle cx="44" cy="44" r="2.2" />
          </g>
        )}

        {symbol === 'crimson-arc' && (
          <g {...common}>
            <path d="M13 42 A19 19 0 0 1 51 42" fill={color} fillOpacity="0.18" />
            <path d="M19 42 A13 13 0 0 1 45 42" strokeOpacity="0.7" />
            <circle cx="32" cy="36" r="4.5" fill={color} fillOpacity="0.55" stroke="none" />
            <line x1="11" y1="46" x2="53" y2="46" strokeWidth="1.5" />
          </g>
        )}

        {symbol === 'danda' && (
          <g {...common}>
            <line x1="32" y1="11" x2="32" y2="53" strokeWidth="2.6" />
            <circle cx="32" cy="14" r="5" fill={color} fillOpacity="0.28" />
            <line x1="24" y1="24" x2="40" y2="24" strokeWidth="1.9" />
            <line x1="26" y1="49" x2="38" y2="49" strokeWidth="2" />
          </g>
        )}

        {symbol === 'single-pillar' && (
          <g {...common}>
            <path d="M32 12 L38 22 H26 Z" fill={color} fillOpacity="0.34" />
            <line x1="32" y1="22" x2="32" y2="52" strokeWidth="2.8" />
            <path d="M22 31 Q32 27 42 31" />
            <line x1="24" y1="52" x2="40" y2="52" strokeWidth="2.2" />
          </g>
        )}

        {symbol === 'coil-serpent' && (
          <g {...common}>
            <path d="M18 44 C18 36 46 36 46 44 C46 50 18 50 18 44 Z" fill={color} fillOpacity="0.16" />
            <path d="M22 36 C22 28 42 28 42 36" />
            <path d="M26 28 C26 20 38 14 32 11 C28 14 26 19 32 22" strokeWidth="2" />
            <circle cx="31" cy="16" r="1.4" fill={color} stroke="none" />
          </g>
        )}

        {symbol === 'peace-drop' && (
          <g {...common}>
            <path d="M32 12 C23 26 19 32 19 40 A13 13 0 0 0 45 40 C45 32 41 26 32 12 Z" fill={color} fillOpacity="0.22" />
            <circle cx="32" cy="39" r="5" fill={color} fillOpacity="0.35" stroke="none" />
          </g>
        )}

        {symbol === 'whirl-blade' && (
          <g {...common}>
            <path d="M32 13 C44 13 48 25 36 28" strokeWidth="2.1" />
            <path d="M51 32 C51 44 39 48 36 36" strokeWidth="2.1" />
            <path d="M32 51 C20 51 16 39 28 36" strokeWidth="2.1" />
            <path d="M13 32 C13 20 25 16 28 28" strokeWidth="2.1" />
            <circle cx="32" cy="32" r="4.5" fill={color} fillOpacity="0.45" />
          </g>
        )}

        {symbol === 'sprout-seed' && (
          <g {...common}>
            <path d="M32 50 V27" strokeWidth="2" />
            <path d="M32 34 C22 33 17 24 22 18 C28 19 32 26 32 34 Z" fill={color} fillOpacity="0.22" />
            <path d="M32 28 C42 27 47 18 42 12 C36 13 32 20 32 28 Z" fill={color} fillOpacity="0.22" />
            <line x1="22" y1="50" x2="42" y2="50" strokeOpacity="0.7" />
          </g>
        )}

        {symbol === 'earth-cube' && (
          <g {...common}>
            <polygon points="32,14 48,23 48,41 32,50 16,41 16,23" fill={color} fillOpacity="0.16" />
            <line x1="32" y1="14" x2="32" y2="32" />
            <line x1="48" y1="23" x2="32" y2="32" />
            <line x1="16" y1="23" x2="32" y2="32" />
            <line x1="32" y1="32" x2="32" y2="50" />
          </g>
        )}

        {symbol === 'rain-drops' && (
          <g {...common}>
            <path d="M21 20 C17 27 16 30 16 33 A5 5 0 0 0 26 33 C26 30 25 27 21 20 Z" fill={color} fillOpacity="0.24" />
            <path d="M43 20 C39 27 38 30 38 33 A5 5 0 0 0 48 33 C48 30 47 27 43 20 Z" fill={color} fillOpacity="0.24" />
            <path d="M32 31 C28 38 27 41 27 44 A5 5 0 0 0 37 44 C37 41 36 38 32 31 Z" fill={color} fillOpacity="0.32" />
          </g>
        )}

        {symbol === 'pole-star' && (
          <g {...common}>
            <path d="M32 9 L36 27 L55 32 L36 37 L32 55 L28 37 L9 32 L28 27 Z" fill={color} fillOpacity="0.26" />
            <circle cx="32" cy="32" r="4" fill={color} stroke="none" />
          </g>
        )}

        {symbol === 'first-spark' && (
          <g {...common}>
            <line x1="11" y1="38" x2="53" y2="38" strokeWidth="1.5" />
            <polygon points="32,12 36,30 50,34 36,38 32,46 28,38 14,34 28,30" fill={color} fillOpacity="0.26" />
          </g>
        )}

        {symbol === 'aurora' && (
          <g {...common}>
            <path d="M13 38 C20 18 32 42 41 20 C45 14 49 18 51 28" strokeWidth="2.1" />
            <path d="M13 46 C22 28 34 49 44 29 C47 24 50 28 51 35" strokeOpacity="0.65" strokeWidth="1.5" />
            <circle cx="32" cy="18" r="2.2" fill={color} stroke="none" />
          </g>
        )}

        {symbol === 'twin-wing' && (
          <g {...common}>
            <path d="M32 36 C24 22 14 20 12 28 C18 32 24 36 32 36 Z" fill={color} fillOpacity="0.22" />
            <path d="M32 36 C40 22 50 20 52 28 C46 32 40 36 32 36 Z" fill={color} fillOpacity="0.22" />
            <polygon points="32,14 35,23 44,23 36,28 39,37 32,32 25,37 28,28 20,23 29,23" fill={color} fillOpacity="0.35" />
          </g>
        )}

        {symbol === 'elixir-drop' && (
          <g {...common}>
            <path d="M32 13 C24 25 22 31 22 37 A10 10 0 0 0 42 37 C42 31 40 25 32 13 Z" fill={color} fillOpacity="0.22" />
            <line x1="32" y1="28" x2="32" y2="43" strokeWidth="2" />
            <line x1="25" y1="36" x2="39" y2="36" strokeWidth="2" />
          </g>
        )}

        {symbol === 'hearth-arch' && (
          <g {...common}>
            <path d="M16 48 V28 A16 16 0 0 1 48 28 V48" strokeWidth="2.1" />
            <path d="M23 48 V31 A9 9 0 0 1 41 31 V48" fill={color} fillOpacity="0.18" />
            <circle cx="32" cy="30" r="3" fill={color} fillOpacity="0.65" stroke="none" />
            <line x1="12" y1="48" x2="52" y2="48" strokeWidth="1.7" />
          </g>
        )}
      </g>
    </svg>
  );
}
