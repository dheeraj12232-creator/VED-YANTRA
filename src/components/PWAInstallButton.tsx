import { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        title="Install Ved Yantra for offline use"
        className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap border border-sky-400/50 bg-[#080e1b] px-2.5 text-[11px] font-medium text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-500/15"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="Add to Home Screen for offline use"
          className="inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap border border-sky-400/50 bg-[#080e1b] px-2.5 text-[11px] font-medium text-sky-200 transition-colors hover:border-sky-300"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Install</span>
        </button>

        {showIOSGuide && (
          <div
            className="holo-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-[#02050b]/85 p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              role="dialog"
              aria-label="Install Ved Yantra on iPhone or iPad"
              onClick={(e) => e.stopPropagation()}
              className="holo-modal-in w-full max-w-sm border border-slate-700 bg-[#080e1b] p-5 text-slate-200 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-semibold text-white">Install Ved Yantra</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300">
                <li>1. Safari toolbar mein <strong className="text-amber-200">Share</strong> button tap karo.</li>
                <li>2. Neeche scroll karke <strong className="text-amber-200">Add to Home Screen</strong> choose karo.</li>
                <li>3. Ab ye app bina internet ke offline cartoon stories ke saath chalega.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full bg-amber-400 py-2 text-xs font-semibold text-[#050811] hover:bg-amber-300"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="pointer-events-none fixed bottom-20 left-3 z-40 inline-flex items-center gap-2 border border-amber-400/50 bg-[#120d06]/95 px-3 py-1.5 text-[11px] font-medium text-amber-200 shadow-lg sm:bottom-4 sm:left-4">
      <WifiOff className="h-3.5 w-3.5 text-amber-300" />
      <span>Offline Mode — Built-in cartoon stories active</span>
    </div>
  );
}
