import type { LanguageMode } from '../types/scripture';

interface LanguageToggleProps {
  value: LanguageMode;
  onChange: (mode: LanguageMode) => void;
  compact?: boolean;
}

const OPTIONS: Array<{ id: LanguageMode; label: string }> = [
  { id: 'english', label: 'English' },
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'hindi', label: 'हिन्दी' },
];

export default function LanguageToggle({
  value,
  onChange,
  compact = false,
}: LanguageToggleProps) {
  return (
    <div
      role="group"
      aria-label="Response language"
      className="inline-flex shrink-0 items-center border border-slate-700/70 bg-[#050a14] p-0.5"
    >
      {OPTIONS.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`shrink-0 whitespace-nowrap font-medium transition-colors ${
              compact ? 'px-2 py-1 text-[11px]' : 'px-2.5 py-1.5 text-xs'
            } ${
              active
                ? 'bg-amber-400 text-[#050811]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
