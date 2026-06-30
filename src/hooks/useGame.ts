'use client';
import { useCallback, useEffect, useReducer, useRef } from 'react';
import { GameMode, GameState, PowerUpType, Question } from '@/types';
import { MEME_DATABASE, buildQuestion, getDailyMemes, getRandomMemes } from '@/lib/memes';
import { calculatePoints, getMultiplier, getTodayString } from '@/lib/utils';
import { updateProfileAfterGame, addLocalScore, saveDailyChallenge, getProfile } from '@/lib/storage';
import { submitScore } from '@/lib/supabase';

const QUESTION_TIME = 12;
const BLITZ_QUESTIONS = 15;
const DAILY_QUESTIONS = 10;

function buildQuestionsForMode(mode: GameMode): Question[] {
  let memes = [];
  if (mode === 'daily') {
    const today = getTodayString();
    memes = getDailyMemes(today);
  } else if (mode === 'blitz') {
    memes = getRandomMemes(BLITZ_QUESTIONS);
  } else {
    memes = getRandomMemes(30);
  }
  return memes.map((m) => buildQuestion(m, MEME_DATABASE));
}

type Action =
  | { type: 'START'; payload: { mode: GameMode; questions: Question[] } }
  | { type: 'ANSWER'; payload: { answer: string } }
  | { type: 'NEXT_QUESTION' }
  | { type: 'TICK' }
  | { type: 'USE_POWERUP'; payload: { powerUp: PowerUpType } }
  | { type: 'FINISH' };

const initialState: GameState = {
  mode: null,
  score: 0,
  streak: 0,
  maxStreak: 0,
  lives: 3,
  currentQuestion: 0,
  totalQuestions: 0,
  questions: [],
  answeredCorrectly: [],
  timeRemaining: QUESTION_TIME,
  powerUps: { fifty_fifty: 2, extra_time: 2, skip: 1 },
  eliminatedChoices: [],
  phase: 'loading',
  isCorrect: null,
  selectedAnswer: null,
  multiplier: 1,
};

function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START':
      return {
        ...initialState,
        mode: action.payload.mode,
        questions: action.payload.questions,
        totalQuestions: action.payload.questions.length,
        phase: 'playing',
        timeRemaining: QUESTION_TIME,
      };

    case 'ANSWER': {
      const question = state.questions[state.currentQuestion];
      const correct = action.payload.answer === question.correctAnswer;
      const newStreak = correct ? state.streak + 1 : 0;
      const newMaxStreak = Math.max(state.maxStreak, newStreak);
      const points = correct ? calculatePoints(state.timeRemaining, state.streak) : 0;
      const newLives = correct ? state.lives : state.lives - 1;
      const answered = [...state.answeredCorrectly, correct];
      const finished =
        newLives <= 0 ||
        (state.currentQuestion >= state.totalQuestions - 1 && state.mode !== 'infinite');

      return {
        ...state,
        score: state.score + points,
        streak: newStreak,
        maxStreak: newMaxStreak,
        lives: newLives,
        answeredCorrectly: answered,
        phase: 'answer',
        isCorrect: correct,
        selectedAnswer: action.payload.answer,
        multiplier: getMultiplier(newStreak),
        ...(finished && newLives <= 0 ? {} : {}),
      };
    }

    case 'NEXT_QUESTION': {
      const isLastQuestion =
        state.mode !== 'infinite' && state.currentQuestion >= state.totalQuestions - 1;
      const noLives = state.lives <= 0;

      if (isLastQuestion || noLives) {
        return { ...state, phase: 'finished' };
      }

      let nextQuestions = state.questions;
      if (state.mode === 'infinite' && state.currentQuestion >= state.questions.length - 5) {
        const newMemes = getRandomMemes(10, state.questions.map((q) => q.meme.id));
        const newQuestions = newMemes.map((m) => buildQuestion(m, MEME_DATABASE));
        nextQuestions = [...state.questions, ...newQuestions];
      }

      return {
        ...state,
        currentQuestion: state.currentQuestion + 1,
        totalQuestions: nextQuestions.length,
        questions: nextQuestions,
        timeRemaining: QUESTION_TIME,
        phase: 'playing',
        isCorrect: null,
        selectedAnswer: null,
        eliminatedChoices: [],
      };
    }

    case 'TICK':
      if (state.phase !== 'playing') return state;
      if (state.timeRemaining <= 0) {
        return {
          ...state,
          lives: state.lives - 1,
          streak: 0,
          multiplier: 1,
          answeredCorrectly: [...state.answeredCorrectly, false],
          phase: 'answer',
          isCorrect: false,
          selectedAnswer: null,
        };
      }
      return { ...state, timeRemaining: state.timeRemaining - 0.1 };

    case 'USE_POWERUP': {
      const { powerUp } = action.payload;
      if (state.powerUps[powerUp] <= 0) return state;

      if (powerUp === 'fifty_fifty') {
        const question = state.questions[state.currentQuestion];
        const wrongChoices = question.choices
          .filter((c) => c !== question.correctAnswer)
          .sort(() => Math.random() - 0.5)
          .slice(0, 2);
        return {
          ...state,
          powerUps: { ...state.powerUps, fifty_fifty: state.powerUps.fifty_fifty - 1 },
          eliminatedChoices: wrongChoices,
        };
      }

      if (powerUp === 'extra_time') {
        return {
          ...state,
          powerUps: { ...state.powerUps, extra_time: state.powerUps.extra_time - 1 },
          timeRemaining: Math.min(state.timeRemaining + 5, QUESTION_TIME),
        };
      }

      if (powerUp === 'skip') {
        const answered = [...state.answeredCorrectly, true];
        const isLast =
          state.mode !== 'infinite' && state.currentQuestion >= state.totalQuestions - 1;
        return {
          ...state,
          powerUps: { ...state.powerUps, skip: state.powerUps.skip - 1 },
          answeredCorrectly: answered,
          currentQuestion: isLast ? state.currentQuestion : state.currentQuestion + 1,
          timeRemaining: QUESTION_TIME,
          phase: isLast ? 'finished' : 'playing',
          eliminatedChoices: [],
          selectedAnswer: null,
          isCorrect: null,
        };
      }
      return state;
    }

    case 'FINISH':
      return { ...state, phase: 'finished' };

    default:
      return state;
  }
}

export function useGame() {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const savedRef = useRef(false);

  const startGame = useCallback((mode: GameMode) => {
    savedRef.current = false;
    const questions = buildQuestionsForMode(mode);
    dispatch({ type: 'START', payload: { mode, questions } });
  }, []);

  const answer = useCallback((ans: string) => {
    if (state.phase !== 'playing') return;
    if (timerRef.current) clearInterval(timerRef.current);
    dispatch({ type: 'ANSWER', payload: { answer: ans } });
  }, [state.phase]);

  const nextQuestion = useCallback(() => {
    dispatch({ type: 'NEXT_QUESTION' });
  }, []);

  const usePowerUp = useCallback((powerUp: PowerUpType) => {
    dispatch({ type: 'USE_POWERUP', payload: { powerUp } });
  }, []);

  // Timer
  useEffect(() => {
    if (state.phase === 'playing') {
      timerRef.current = setInterval(() => {
        dispatch({ type: 'TICK' });
      }, 100);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.phase]);

  // Save score when finished
  useEffect(() => {
    if (state.phase === 'finished' && !savedRef.current && state.mode) {
      savedRef.current = true;
      const profile = getProfile();
      const correct = state.answeredCorrectly.filter(Boolean).length;
      const total = state.answeredCorrectly.length;

      updateProfileAfterGame(state.score, correct, total, state.maxStreak);

      const entry = {
        player_name: profile.name,
        score: state.score,
        mode: state.mode,
        streak: state.maxStreak,
        correct_answers: correct,
        total_questions: total,
      };

      addLocalScore(entry);
      submitScore(entry).catch(() => {});

      if (state.mode === 'daily') {
        saveDailyChallenge({
          date: getTodayString(),
          questionIds: state.questions.map((q) => q.meme.id),
          completed: true,
          score: state.score,
        });
      }
    }
  }, [state.phase, state.mode, state.score, state.maxStreak, state.answeredCorrectly, state.questions]);

  return { state, startGame, answer, nextQuestion, usePowerUp };
}
