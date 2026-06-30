import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { GameMode, UserProfile } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatScore(score: number): string {
  if (score >= 1_000_000) return `${(score / 1_000_000).toFixed(1)}M`;
  if (score >= 1_000) return `${(score / 1_000).toFixed(1)}K`;
  return score.toString();
}

export function getMultiplier(streak: number): number {
  if (streak >= 10) return 4;
  if (streak >= 7) return 3;
  if (streak >= 4) return 2;
  if (streak >= 2) return 1.5;
  return 1;
}

export function calculatePoints(timeRemaining: number, streak: number): number {
  const basePoints = 100;
  const timeBonus = Math.floor(timeRemaining * 10);
  const multiplier = getMultiplier(streak);
  return Math.floor((basePoints + timeBonus) * multiplier);
}

export function getStreakEmoji(streak: number): string {
  if (streak >= 10) return '🔥🔥🔥';
  if (streak >= 7) return '🔥🔥';
  if (streak >= 4) return '🔥';
  if (streak >= 2) return '⚡';
  return '';
}

export function getScoreShareText(score: number, mode: GameMode, correct: number, total: number, streak: number): string {
  const modeLabel = mode === 'blitz' ? 'Blitz' : mode === 'daily' ? 'Daily Challenge' : 'Infinite';
  const accuracy = Math.round((correct / total) * 100);
  const emojis = Array.from({ length: total }, (_, i) =>
    i < correct ? '🟩' : '🟥'
  ).join('');

  return `🧠 MemeBlitz ${modeLabel}
Score: ${formatScore(score)} | Streak: ${streak}🔥
Accuracy: ${accuracy}% (${correct}/${total})

${emojis}

Play at memeblitz.vercel.app`;
}

export function getTodayString(): string {
  return new Date().toISOString().split('T')[0];
}

export function defaultProfile(): UserProfile {
  return {
    name: 'Memer',
    avatar: '🐸',
    totalGamesPlayed: 0,
    totalScore: 0,
    bestScore: 0,
    bestStreak: 0,
    accuracy: 0,
    wins: 0,
    dailyStreak: 0,
    lastPlayedDate: null,
    achievements: [],
  };
}

export const AVATARS = ['🐸', '🤡', '👾', '🦆', '🐶', '🐱', '🦊', '🐼', '🐨', '🦁', '🐯', '🐻', '🐙', '🦋', '🦄', '🐲', '👻', '🤖', '👽', '🧟'];

export function getRankTitle(score: number): string {
  if (score >= 100000) return '🏆 Meme Legend';
  if (score >= 50000) return '💎 Meme God';
  if (score >= 20000) return '🔥 Dank Master';
  if (score >= 10000) return '⚡ Meme Lord';
  if (score >= 5000) return '🎯 Meme Expert';
  if (score >= 2000) return '📈 Meme Enjoyer';
  if (score >= 500) return '🌱 Meme Rookie';
  return '🐣 Noob';
}
