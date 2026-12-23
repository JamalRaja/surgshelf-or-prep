export interface FeedbackEntry {
  id: string;
  rating: number;
  suggestion: string;
  route: string;
  submittedAt: string;
}

const STORAGE_KEY = 'blade_boards_feedback_v1';

/**
 * Optional webhook / Supabase Edge Function endpoint.
 * Set VITE_FEEDBACK_WEBHOOK_URL to forward anonymous feedback remotely.
 */
const WEBHOOK_URL: string | undefined = import.meta.env.VITE_FEEDBACK_WEBHOOK_URL;

export function loadLocalFeedback(): FeedbackEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as FeedbackEntry[]) : [];
  } catch {
    return [];
  }
}

export async function submitPeerFeedback(params: {
  rating: number;
  suggestion: string;
  route: string;
}): Promise<{ savedLocally: boolean; forwarded: boolean }> {
  const entry: FeedbackEntry = {
    id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    rating: Math.min(5, Math.max(1, Math.round(params.rating))),
    suggestion: params.suggestion.trim().slice(0, 500),
    route: params.route,
    submittedAt: new Date().toISOString(),
  };

  let savedLocally = false;
  try {
    const existing = loadLocalFeedback();
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, entry]));
    savedLocally = true;
  } catch {
    // Storage full or unavailable
  }

  let forwarded = false;
  if (WEBHOOK_URL) {
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      forwarded = res.ok;
    } catch {
      // Offline or endpoint unreachable — local copy already saved
    }
  }

  return { savedLocally, forwarded };
}
