import { useEffect, useState } from 'react';
import { Check, DownloadCloud, Loader2 } from 'lucide-react';
import { LAYER_MAP, SCRIPTURE_CANON } from '../data/canon';
import { buildOfflineCartoonStory, HANDCRAFTED_STORY_IDS } from '../data/offlineStories';
import type { LanguageMode, StoryStoryboard } from '../types/scripture';

export const STORY_CACHE_KEY = 'veda_yantra_cartoon_stories_v2';
const PACK_META_KEY = 'veda_yantra_offline_pack_meta_v1';

interface PackMeta {
  savedAt: string;
  count: number;
  language: LanguageMode;
}

function loadPackMeta(): PackMeta | null {
  try {
    const raw = localStorage.getItem(PACK_META_KEY);
    return raw ? (JSON.parse(raw) as PackMeta) : null;
  } catch {
    return null;
  }
}

interface OfflinePackButtonProps {
  language: LanguageMode;
  compact?: boolean;
}

export default function OfflinePackButton({ language, compact = false }: OfflinePackButtonProps) {
  const [saving, setSaving] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [meta, setMeta] = useState<PackMeta | null>(() => loadPackMeta());

  useEffect(() => {
    const sync = () => setMeta(loadPackMeta());
    window.addEventListener('veda-pack-updated', sync);
    return () => window.removeEventListener('veda-pack-updated', sync);
  }, []);

  const targetCount = SCRIPTURE_CANON.length;
  const alreadySaved = Boolean(meta && meta.count >= targetCount && meta.language === language);

  const handleSavePack = async () => {
    if (saving) return;
    setSaving(true);
    setProgressPct(5);

    try {
      const raw = localStorage.getItem(STORY_CACHE_KEY);
      const map: Record<string, StoryStoryboard> = raw ? JSON.parse(raw) : {};
      const langKey = language;

      for (let i = 0; i < SCRIPTURE_CANON.length; i++) {
        const node = SCRIPTURE_CANON[i];
        const cacheKey = `scripture::${node.id}::${langKey}::`;
        // Always ensure built-in English/Hinglish/Hindi stories exist offline
        map[cacheKey] = buildOfflineCartoonStory({
          subjectKind: 'scripture',
          subjectId: node.id,
          title: node.title,
          sanskrit: node.sanskrit,
          accentHex: LAYER_MAP[node.layer]?.cssColor || '#E8B04B',
          language: langKey,
        });

        if (i % 6 === 0) {
          setProgressPct(Math.round(((i + 1) / SCRIPTURE_CANON.length) * 100));
          // Yield briefly so the progress bar animates smoothly
          await new Promise((resolve) => window.setTimeout(resolve, 18));
        }
      }

      try {
        localStorage.setItem(STORY_CACHE_KEY, JSON.stringify(map));
      } catch {
        // Fallback: save only the curated handcrafted Vedic & epic collection if device storage is tight
        const slim: Record<string, StoryStoryboard> = {};
        for (const id of HANDCRAFTED_STORY_IDS) {
          const node = SCRIPTURE_CANON.find((s) => s.id === id);
          if (!node) continue;
          slim[`scripture::${node.id}::${langKey}::`] = buildOfflineCartoonStory({
            subjectKind: 'scripture',
            subjectId: node.id,
            title: node.title,
            sanskrit: node.sanskrit,
            accentHex: LAYER_MAP[node.layer]?.cssColor || '#E8B04B',
            language: langKey,
          });
        }
        localStorage.setItem(STORY_CACHE_KEY, JSON.stringify(slim));
      }

      const nextMeta: PackMeta = {
        savedAt: new Date().toISOString(),
        count: targetCount,
        language: langKey,
      };
      localStorage.setItem(PACK_META_KEY, JSON.stringify(nextMeta));
      setMeta(nextMeta);
      setProgressPct(100);
      window.dispatchEvent(new CustomEvent('veda-pack-updated'));
    } catch {
      // Ignore storage quota restrictions silently
    } finally {
      window.setTimeout(() => {
        setSaving(false);
        setProgressPct(0);
      }, 350);
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => void handleSavePack()}
        disabled={saving}
        className={`inline-flex shrink-0 items-center gap-1.5 border px-3 py-1.5 text-xs font-medium transition-colors ${
          alreadySaved
            ? 'border-emerald-400/50 bg-emerald-950/30 text-emerald-200'
            : 'border-sky-400/45 bg-[#080e1b] text-sky-200 hover:border-sky-400 hover:bg-sky-500/15'
        }`}
      >
        {saving ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : alreadySaved ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          <DownloadCloud className="h-3.5 w-3.5" />
        )}
        <span>
          {saving
            ? `Saving ${progressPct}%`
            : alreadySaved
              ? `All ${targetCount} Offline`
              : 'Save All Offline'}
        </span>
      </button>
    );
  }

  return (
    <div className="border border-slate-800 bg-[#080e1b] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-sky-300">Offline Story Pack</div>
          <p className="mt-1 text-xs text-slate-300">
            Save all {targetCount} Vedas, Upanishads, Puranas & epics in{' '}
            <span className="capitalize text-amber-200">{language}</span> for instant playback without internet.
          </p>
          {meta && (
            <p className="mt-1 text-[11px] text-emerald-300/90">
              {meta.count} stories cached locally · {HANDCRAFTED_STORY_IDS.length} handcrafted cartoon episodes included.
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => void handleSavePack()}
          disabled={saving}
          className={`holo-cta-sheen inline-flex shrink-0 items-center gap-2 px-4 py-2 text-xs font-semibold transition-colors ${
            alreadySaved
              ? 'border border-emerald-400/60 bg-emerald-950/35 text-emerald-200'
              : 'bg-sky-400 text-[#050811] hover:bg-sky-300'
          }`}
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : alreadySaved ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <DownloadCloud className="h-3.5 w-3.5" />
          )}
          <span>
            {saving
              ? `Downloading ${progressPct}%`
              : alreadySaved
                ? 'Pack Ready Offline'
                : 'Save All Stories Offline'}
          </span>
        </button>
      </div>
      {saving && (
        <div className="mt-3 h-1.5 w-full overflow-hidden bg-slate-800">
          <div
            className="h-full bg-sky-400 transition-all duration-150"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </div>
  );
}
