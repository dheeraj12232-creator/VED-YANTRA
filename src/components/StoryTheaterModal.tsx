import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { LanguageMode } from '../types/scripture';
import StoryVideoPlayer from './StoryVideoPlayer';

export interface StoryTheaterTarget {
  subjectKind: 'scripture' | 'compare';
  subjectId: string;
  title: string;
  sanskrit?: string;
  accentHex?: string;
  focusTopic?: string;
}

interface StoryTheaterModalProps {
  target: StoryTheaterTarget | null;
  language: LanguageMode;
  onChangeLanguage: (mode: LanguageMode) => void;
  onClose: () => void;
}

export default function StoryTheaterModal({
  target,
  language,
  onClose,
}: StoryTheaterModalProps) {
  useEffect(() => {
    if (!target) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [target, onClose]);

  if (!target) return null;

  return (
    <div
      className="holo-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-[#02050b]/92 p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label={`${target.title} animated story`}
        onClick={(e) => e.stopPropagation()}
        className="holo-modal-in holo-scroll flex max-h-[92vh] w-full max-w-4xl flex-col overflow-y-auto overscroll-contain border border-slate-700/80 bg-[#070d19] shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#070d19] px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <div className="text-[11px] font-medium text-amber-300">
              Veda &amp; Scripture Story Cartoon
            </div>
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="truncate text-lg font-semibold text-white">{target.title}</h2>
              {target.sanskrit && (
                <span className="font-sanskrit text-sm text-amber-200/85">{target.sanskrit}</span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close story theatre"
            className="flex h-9 w-9 items-center justify-center border border-slate-700/80 text-slate-300 transition-[color,border-color,transform] hover:border-slate-500 hover:text-white active:scale-[0.95]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6">
          <StoryVideoPlayer
            subjectKind={target.subjectKind}
            subjectId={target.subjectId}
            title={target.title}
            sanskrit={target.sanskrit}
            accentHex={target.accentHex}
            language={language}
            initialFocusTopic={target.focusTopic}
          />
        </div>
      </div>
    </div>
  );
}
