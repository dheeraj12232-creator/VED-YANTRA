export interface EarnedBadge {
  subjectId: string;
  bookTitle: string;
  badgeTitle: string;
  moral: string;
  accentHex: string;
  score: number;
  total: number;
  earnedAt: string;
}

const BADGES_KEY = 'veda_yantra_badges_v1';

export function loadEarnedBadges(): EarnedBadge[] {
  try {
    const raw = localStorage.getItem(BADGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveEarnedBadge(badge: EarnedBadge): EarnedBadge[] {
  const existing = loadEarnedBadges();
  const idx = existing.findIndex((b) => b.subjectId === badge.subjectId);
  const next = [...existing];
  if (idx >= 0) {
    // Keep best score
    next[idx] = badge.score >= existing[idx].score ? badge : existing[idx];
  } else {
    next.unshift(badge);
  }
  try {
    localStorage.setItem(BADGES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  // Notify listeners (e.g. SavedView) immediately
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('veda-badges-updated'));
  }
  return next;
}
