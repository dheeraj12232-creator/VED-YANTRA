export interface VhChapterRef {
  group: string;
  label: string;
  shortLabel: string;
  url: string;
}

export interface VhBookEntry {
  id: string;
  title: string;
  sanskrit: string;
  category: 'Samhita' | 'Upanishad' | 'Brahmana' | 'Aranyaka' | 'Vedanga';
  veda?: string;
  sourceUrl: string;
  totalChapters: number;
  bundled: boolean;
  chapters: VhChapterRef[];
}

export interface VhCatalog {
  source: string;
  sourceUrl: string;
  generatedAt: string;
  bundledBooks: string[];
  books: Record<string, VhBookEntry>;
}

export interface VhLinkItem {
  label: string;
  url: string;
}

export interface VhChapterContent {
  index?: number;
  label?: string;
  url: string;
  title: string;
  lines: string[];
  links: VhLinkItem[];
  hasDevanagari: boolean;
  charCount: number;
  cached?: boolean;
}

export interface VhBundledBook {
  id: string;
  title: string;
  sanskrit: string;
  veda: string;
  source: string;
  chapters: VhChapterContent[];
}

let catalogPromise: Promise<VhCatalog> | null = null;
const bundledBookCache = new Map<string, VhBundledBook>();
const liveChapterCache = new Map<string, VhChapterContent>();

const LAST_POS_KEY = 'veda_yantra_vh_last_pos_v1';

export function getVedicHeritageCatalog(): Promise<VhCatalog> {
  if (!catalogPromise) {
    catalogPromise = fetch('/vedic-heritage/catalog.json').then(async (resp) => {
      if (!resp.ok) throw new Error('Could not load Vedic Heritage library index.');
      return (await resp.json()) as VhCatalog;
    });
  }
  return catalogPromise;
}

export async function getBundledBook(bookId: string): Promise<VhBundledBook | null> {
  if (bundledBookCache.has(bookId)) {
    return bundledBookCache.get(bookId) ?? null;
  }
  const safeId = bookId.replace(/[^a-z0-9-]/gi, '');
  if (!safeId) return null;
  try {
    const resp = await fetch(`/vedic-heritage/books/${safeId}.json`);
    if (!resp.ok) return null;
    const data = (await resp.json()) as VhBundledBook;
    bundledBookCache.set(bookId, data);
    return data;
  } catch {
    return null;
  }
}

export async function fetchVedicHeritageChapter(url: string): Promise<VhChapterContent> {
  if (liveChapterCache.has(url)) {
    return liveChapterCache.get(url)!;
  }
  const resp = await fetch(`/api/vedic-heritage/chapter?url=${encodeURIComponent(url)}`);
  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data?.error || 'Could not load chapter from Vedic Heritage Portal.');
  }
  const chapter = data as VhChapterContent;
  if (liveChapterCache.size > 150) {
    const oldest = liveChapterCache.keys().next().value;
    if (oldest !== undefined) liveChapterCache.delete(oldest);
  }
  liveChapterCache.set(url, chapter);
  return chapter;
}

export function isSafeExternalUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname.toLowerCase() === 'vedicheritage.gov.in' ||
        parsed.hostname.toLowerCase() === 'www.namami.gov.in')
    );
  } catch {
    return false;
  }
}

export function readLastChapterIndex(bookId: string): number {
  try {
    const raw = localStorage.getItem(LAST_POS_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw) as Record<string, number>;
    const idx = map[bookId];
    return typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 ? idx : 0;
  } catch {
    return 0;
  }
}

export function saveLastChapterIndex(bookId: string, index: number): void {
  try {
    const raw = localStorage.getItem(LAST_POS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    map[bookId] = index;
    localStorage.setItem(LAST_POS_KEY, JSON.stringify(map));
  } catch {
    // ignore storage quota errors
  }
}

/**
 * Known Ved Yantra scripture IDs that directly have authentic full texts
 * or complete chapter-by-chapter catalogs on Vedic Heritage Portal.
 */
export const VEDIC_HERITAGE_BOOK_IDS = new Set<string>([
  'rigveda',
  'yajurveda',
  'samaveda',
  'atharvaveda',
  'isha',
  'kena',
  'katha',
  'prashna',
  'mundaka',
  'mandukya',
  'taittiriya',
  'aitareya',
  'chandogya',
  'brihadaranyaka',
  'shvetashvatara',
  'maitrayani-upanishad',
  'jaiminiyopanishad',
  'aarsheyopanishad',
  'aitareya-brahmana',
  'kausitaki-brahmana',
  'shatapatha-brahmana',
  'kanva-shatapatha',
  'taittiriya-brahmana',
  'caraka-kathaka-brahmana',
  'maitrayani-brahmana',
  'tandya-brahmana',
  'shadavimsa-brahmana',
  'samavidhana-brahmana',
  'aarsheya-brahmana',
  'devatadhyaya-brahmana',
  'chandogyopanishad-brahmana',
  'jaiminiya-brahmana',
  'jaiminiyopanishad-brahmana',
  'vansha-brahmana',
  'gopatha-brahmana',
  'aitareyaranyaka',
  'sankhyayana-aranyaka',
  'brihadaranyaka-text',
  'brihadaranyaka-kanva',
  'taittiriya-aranyaka',
  'talavakararanyaka',
  'shiksha',
  'kalpa',
  'vyakarana',
  'nirukta',
  'chanda',
  'jyotisha',
]);

export function hasVedicHeritageBook(scriptureId: string): boolean {
  return VEDIC_HERITAGE_BOOK_IDS.has(scriptureId);
}
