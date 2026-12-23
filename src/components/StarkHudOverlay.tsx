interface StarkHudOverlayProps {
  blueprintMode: boolean;
  scanning: boolean;
  hidden?: boolean;
}

export default function StarkHudOverlay({
  blueprintMode,
  scanning,
  hidden = false,
}: StarkHudOverlayProps) {
  if (hidden) return null;

  const accent = blueprintMode ? '#22d3ee' : '#e8b04b';
  const secondary = blueprintMode ? '#fbbf24' : '#38bdf8';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-16 bottom-0 z-10 overflow-hidden"
    >
      {/* Subtle celestial edge vignette so the 3D hologram glows like a jewel */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          background: blueprintMode
            ? 'radial-gradient(ellipse 64% 58% at 50% 50%, transparent 45%, rgba(6, 26, 46, 0.45) 100%)'
            : 'radial-gradient(ellipse 66% 58% at 50% 50%, rgba(232, 176, 75, 0.05) 0%, transparent 48%, rgba(4, 7, 16, 0.42) 100%)',
        }}
      />

      {/* Crisp 4-corner optical viewport brackets */}
      <span
        className="absolute top-3 left-3 h-7 w-7 border-t border-l opacity-65 transition-colors duration-300 sm:top-4 sm:left-4 sm:h-10 sm:w-10"
        style={{ borderColor: accent }}
      />
      <span
        className="absolute top-3 right-3 h-7 w-7 border-t border-r opacity-65 transition-colors duration-300 sm:top-4 sm:right-4 sm:h-10 sm:w-10"
        style={{ borderColor: accent }}
      />
      <span
        className="absolute bottom-3 left-3 h-7 w-7 border-b border-l opacity-55 transition-colors duration-300 sm:bottom-4 sm:left-4 sm:h-10 sm:w-10"
        style={{ borderColor: secondary }}
      />
      <span
        className="absolute right-3 bottom-3 h-7 w-7 border-r border-b opacity-55 transition-colors duration-300 sm:right-4 sm:bottom-4 sm:h-10 sm:w-10"
        style={{ borderColor: secondary }}
      />

      {/* Side counter-rotating faint optical arc reticles (desktop only, clear of center) */}
      <svg
        viewBox="0 0 120 120"
        className="absolute top-1/2 -left-14 hidden h-40 w-40 -translate-y-1/2 opacity-25 xl:block"
      >
        <g className="holo-orbit-cw">
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={accent}
            strokeWidth="0.9"
            strokeDasharray="18 10 4 10"
          />
        </g>
        <g className="holo-orbit-ccw">
          <circle
            cx="60"
            cy="60"
            r="40"
            fill="none"
            stroke={secondary}
            strokeWidth="0.7"
            strokeDasharray="8 14"
          />
        </g>
      </svg>

      <svg
        viewBox="0 0 120 120"
        className="absolute top-1/2 -right-14 hidden h-40 w-40 -translate-y-1/2 opacity-25 xl:block"
      >
        <g className="holo-orbit-ccw">
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={accent}
            strokeWidth="0.9"
            strokeDasharray="22 8 3 9"
          />
        </g>
        <g className="holo-orbit-cw">
          <circle
            cx="60"
            cy="60"
            r="40"
            fill="none"
            stroke={secondary}
            strokeWidth="0.7"
            strokeDasharray="6 12"
          />
        </g>
      </svg>

      {/* Subtle holographic blueprint grid backdrop wash only in Blueprint mode */}
      {blueprintMode && (
        <div
          className="holo-grid-bg holo-grid-drift absolute -top-10 right-0 bottom-0 left-0 opacity-30"
        />
      )}

      {/* Subtle horizontal scan sweep line when Scan button is pressed */}
      {scanning && (
        <span
          className="holo-scan-line absolute inset-x-0 top-0 h-20 opacity-55"
          style={{
            background: `linear-gradient(180deg, transparent 0%, ${
              blueprintMode ? 'rgba(251,191,36,0.38)' : 'rgba(34,211,238,0.4)'
            } 50%, transparent 100%)`,
          }}
        />
      )}
    </div>
  );
}
