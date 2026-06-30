// This module now routes all DB calls through /api/scores (backed by Turso).
// The Supabase name is kept for backwards compatibility with existing imports.
import { LeaderboardEntry, GameMode } from '@/types';

export const supabase = null; // not used — Turso handles DB via API routes

export async function submitScore(
  entry: Omit<LeaderboardEntry, 'id' | 'created_at'>
): Promise<boolean> {
  try {
    const res = await fetch('/api/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
    const data = await res.json();
    return data.ok === true;
  } catch {
    return false;
  }
}

export async function getLeaderboard(
  mode?: GameMode,
  limit = 50
): Promise<LeaderboardEntry[]> {
  try {
    const params = new URLSearchParams({ limit: String(limit) });
    if (mode) params.set('mode', mode);
    const res = await fetch(`/api/scores?${params}`);
    const data = await res.json();
    return data.scores || [];
  } catch {
    return [];
  }
}

export async function getDailyLeaderboard(date: string): Promise<LeaderboardEntry[]> {
  return getLeaderboard('daily', 50).then((entries) =>
    entries.filter((e) => e.created_at?.startsWith(date))
  );
}
