import { UserProfile, DailyChallenge, LeaderboardEntry } from '@/types';
import { defaultProfile, getTodayString } from './utils';

const KEYS = {
  PROFILE: 'memeblitz_profile',
  DAILY: 'memeblitz_daily',
  LOCAL_SCORES: 'memeblitz_scores',
  SETTINGS: 'memeblitz_settings',
};

export function getProfile(): UserProfile {
  if (typeof window === 'undefined') return defaultProfile();
  try {
    const stored = localStorage.getItem(KEYS.PROFILE);
    if (!stored) return defaultProfile();
    return { ...defaultProfile(), ...JSON.parse(stored) };
  } catch {
    return defaultProfile();
  }
}

export function saveProfile(profile: UserProfile): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
}

export function updateProfileAfterGame(
  score: number,
  correct: number,
  total: number,
  streak: number
): UserProfile {
  const profile = getProfile();
  const today = getTodayString();

  const newTotal = profile.totalScore + score;
  const newGames = profile.totalGamesPlayed + 1;
  const totalCorrect = Math.round((profile.accuracy / 100) * Math.max(profile.totalGamesPlayed * 10, 1)) + correct;
  const totalAnswered = Math.max(profile.totalGamesPlayed * 10, 1) + total;

  const updated: UserProfile = {
    ...profile,
    totalScore: newTotal,
    totalGamesPlayed: newGames,
    bestScore: Math.max(profile.bestScore, score),
    bestStreak: Math.max(profile.bestStreak, streak),
    accuracy: Math.round((totalCorrect / totalAnswered) * 100),
    lastPlayedDate: today,
    dailyStreak:
      profile.lastPlayedDate === today
        ? profile.dailyStreak
        : profile.lastPlayedDate ===
          new Date(Date.now() - 86400000).toISOString().split('T')[0]
        ? profile.dailyStreak + 1
        : 1,
  };

  saveProfile(updated);
  return updated;
}

export function getDailyChallenge(): DailyChallenge {
  if (typeof window === 'undefined')
    return { date: getTodayString(), questionIds: [], completed: false, score: null };
  try {
    const stored = localStorage.getItem(KEYS.DAILY);
    if (!stored) return { date: getTodayString(), questionIds: [], completed: false, score: null };
    const parsed: DailyChallenge = JSON.parse(stored);
    if (parsed.date !== getTodayString()) {
      return { date: getTodayString(), questionIds: [], completed: false, score: null };
    }
    return parsed;
  } catch {
    return { date: getTodayString(), questionIds: [], completed: false, score: null };
  }
}

export function saveDailyChallenge(challenge: DailyChallenge): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.DAILY, JSON.stringify(challenge));
}

export function getLocalScores(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = localStorage.getItem(KEYS.LOCAL_SCORES);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function addLocalScore(entry: Omit<LeaderboardEntry, 'id' | 'created_at'>): void {
  if (typeof window === 'undefined') return;
  const scores = getLocalScores();
  const newEntry: LeaderboardEntry = {
    ...entry,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  scores.push(newEntry);
  scores.sort((a, b) => b.score - a.score);
  localStorage.setItem(KEYS.LOCAL_SCORES, JSON.stringify(scores.slice(0, 100)));
}

export function getSettings(): { soundEnabled: boolean; animationsEnabled: boolean } {
  if (typeof window === 'undefined') return { soundEnabled: true, animationsEnabled: true };
  try {
    const stored = localStorage.getItem(KEYS.SETTINGS);
    if (!stored) return { soundEnabled: true, animationsEnabled: true };
    return JSON.parse(stored);
  } catch {
    return { soundEnabled: true, animationsEnabled: true };
  }
}

export function saveSettings(settings: { soundEnabled: boolean; animationsEnabled: boolean }): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}
