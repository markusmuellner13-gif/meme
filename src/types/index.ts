export type GameMode = 'blitz' | 'daily' | 'infinite';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type PowerUpType = 'fifty_fifty' | 'extra_time' | 'skip';

export interface Meme {
  id: string;
  name: string;
  imageUrl: string;
  year: number;
  category: MemeCategory;
  difficulty: Difficulty;
  origin: string;
  tags: string[];
}

export type MemeCategory =
  | 'reaction'
  | 'format'
  | 'character'
  | 'animal'
  | 'text'
  | 'viral'
  | 'classic'
  | 'gaming';

export interface Question {
  meme: Meme;
  choices: string[];
  correctAnswer: string;
}

export interface PowerUp {
  type: PowerUpType;
  count: number;
  label: string;
  icon: string;
}

export interface GameState {
  mode: GameMode | null;
  score: number;
  streak: number;
  maxStreak: number;
  lives: number;
  currentQuestion: number;
  totalQuestions: number;
  questions: Question[];
  answeredCorrectly: boolean[];
  timeRemaining: number;
  powerUps: Record<PowerUpType, number>;
  eliminatedChoices: string[];
  phase: 'loading' | 'playing' | 'answer' | 'finished';
  isCorrect: boolean | null;
  selectedAnswer: string | null;
  multiplier: number;
}

export interface LeaderboardEntry {
  id: string;
  player_name: string;
  score: number;
  mode: GameMode;
  streak: number;
  correct_answers: number;
  total_questions: number;
  created_at: string;
}

export interface UserProfile {
  name: string;
  avatar: string;
  totalGamesPlayed: number;
  totalScore: number;
  bestScore: number;
  bestStreak: number;
  accuracy: number;
  wins: number;
  dailyStreak: number;
  lastPlayedDate: string | null;
  achievements: string[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (stats: UserProfile) => boolean;
}

export interface DailyChallenge {
  date: string;
  questionIds: string[];
  completed: boolean;
  score: number | null;
}
