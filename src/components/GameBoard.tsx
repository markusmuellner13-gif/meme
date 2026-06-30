'use client';
import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Heart, Zap, Clock, Scissors, SkipForward, AlertCircle } from 'lucide-react';
import { useGame } from '@/hooks/useGame';
import { GameMode, PowerUpType } from '@/types';
import { cn, getStreakEmoji, formatScore } from '@/lib/utils';
import EndScreen from './EndScreen';

const POWERUP_CONFIG: Record<PowerUpType, { label: string; icon: React.ReactNode; color: string }> = {
  fifty_fifty: {
    label: '50/50',
    icon: <Scissors size={16} />,
    color: 'rgba(168,85,247,0.8)',
  },
  extra_time: {
    label: '+5s',
    icon: <Clock size={16} />,
    color: 'rgba(6,182,212,0.8)',
  },
  skip: {
    label: 'Skip',
    icon: <SkipForward size={16} />,
    color: 'rgba(234,179,8,0.8)',
  },
};

interface GameBoardProps {
  mode: GameMode;
  onBack: () => void;
}

export default function GameBoard({ mode, onBack }: GameBoardProps) {
  const { state, startGame, answer, nextQuestion, usePowerUp } = useGame();
  const [imgError, setImgError] = useState(false);
  const [prevScore, setPrevScore] = useState(0);
  const [scoreAnim, setScoreAnim] = useState(false);

  useEffect(() => {
    startGame(mode);
  }, [mode, startGame]);

  useEffect(() => {
    if (state.score !== prevScore) {
      setScoreAnim(true);
      setPrevScore(state.score);
      const t = setTimeout(() => setScoreAnim(false), 400);
      return () => clearTimeout(t);
    }
  }, [state.score, prevScore]);

  useEffect(() => {
    setImgError(false);
  }, [state.currentQuestion]);

  // Auto-advance after answer reveal
  useEffect(() => {
    if (state.phase === 'answer' && state.lives > 0) {
      const t = setTimeout(() => {
        nextQuestion();
      }, 1800);
      return () => clearTimeout(t);
    }
  }, [state.phase, state.lives, nextQuestion]);

  const handleKey = useCallback(
    (e: KeyboardEvent) => {
      if (state.phase !== 'playing') return;
      const q = state.questions[state.currentQuestion];
      if (!q) return;
      const keys: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3 };
      if (e.key in keys) {
        const idx = keys[e.key];
        if (q.choices[idx] && !state.eliminatedChoices.includes(q.choices[idx])) {
          answer(q.choices[idx]);
        }
      }
    },
    [state.phase, state.questions, state.currentQuestion, state.eliminatedChoices, answer]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  if (state.phase === 'loading') {
    return (
      <div className="flex items-center justify-center h-full py-32">
        <motion.div
          className="flex gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-3 h-3 rounded-full bg-purple-400"
              animate={{ scale: [1, 1.5, 1] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </motion.div>
      </div>
    );
  }

  if (state.phase === 'finished') {
    return (
      <EndScreen
        score={state.score}
        mode={mode}
        maxStreak={state.maxStreak}
        answeredCorrectly={state.answeredCorrectly}
        questions={state.questions}
        onPlayAgain={() => startGame(mode)}
        onHome={onBack}
      />
    );
  }

  const question = state.questions[state.currentQuestion];
  if (!question) return null;

  const timerPct = (state.timeRemaining / 12) * 100;
  const timerColor =
    timerPct > 50
      ? '#22c55e'
      : timerPct > 25
      ? '#eab308'
      : '#ef4444';
  const isCritical = timerPct <= 25;

  return (
    <div className="flex flex-col gap-3 w-full max-w-lg mx-auto px-3 pt-2 pb-20 sm:pb-4">
      {/* Top HUD */}
      <div className="flex items-center justify-between">
        {/* Lives */}
        <div className="flex items-center gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <motion.div
              key={i}
              animate={i >= state.lives ? { scale: [1.2, 1], opacity: [1, 0.2] } : {}}
              transition={{ duration: 0.3 }}
            >
              <Heart
                size={20}
                className={i < state.lives ? 'fill-red-500 text-red-500' : 'text-white/10 fill-white/10'}
              />
            </motion.div>
          ))}
        </div>

        {/* Score */}
        <motion.div
          key={state.score}
          className={cn('text-center', scoreAnim && 'animate-count-up')}
        >
          <div className="text-2xl font-black" style={{
            background: 'linear-gradient(135deg, #a855f7, #06b6d4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            {formatScore(state.score)}
          </div>
          <div className="text-white/30 text-xs -mt-0.5">
            {state.currentQuestion + 1}/{state.mode === 'infinite' ? '∞' : state.totalQuestions}
          </div>
        </motion.div>

        {/* Streak */}
        <div className="flex items-center gap-1">
          <AnimatePresence mode="popLayout">
            {state.streak >= 2 && (
              <motion.div
                key={state.streak}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                className="flex items-center gap-1 px-2 py-0.5 rounded-full text-sm font-bold"
                style={{
                  background: 'rgba(234,179,8,0.15)',
                  border: '1px solid rgba(234,179,8,0.4)',
                  color: '#fbbf24',
                }}
              >
                <Zap size={12} className="fill-yellow-400" />
                {state.streak}
                {state.streak >= 4 && (
                  <span>{getStreakEmoji(state.streak)}</span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          {state.multiplier > 1 && (
            <motion.div
              key={state.multiplier}
              initial={{ scale: 1.4 }}
              animate={{ scale: 1 }}
              className="text-xs font-bold text-yellow-400/70"
            >
              ×{state.multiplier}
            </motion.div>
          )}
        </div>
      </div>

      {/* Timer bar */}
      <div
        className={cn('h-1.5 rounded-full overflow-hidden', isCritical && 'timer-critical')}
        style={{ background: 'rgba(255,255,255,0.08)' }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: timerColor, transition: 'width 0.1s linear, background 0.5s ease' }}
          animate={{ width: `${timerPct}%` }}
          transition={{ duration: 0.05 }}
        />
      </div>

      {/* Meme image */}
      <motion.div
        key={`img-${state.currentQuestion}`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="relative meme-image-container rounded-2xl overflow-hidden glass"
        style={{ border: '1px solid rgba(255,255,255,0.1)' }}
      >
        {!imgError ? (
          <Image
            src={question.meme.imageUrl}
            alt="Which meme is this?"
            fill
            className="object-contain"
            onError={() => setImgError(true)}
            priority
            sizes="(max-width: 640px) 90vw, 512px"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/40">
            <AlertCircle size={32} />
            <span className="text-sm">Meme image unavailable</span>
            <div className="text-4xl">{['🐸', '😂', '💀', '🤌', '👀'][Math.floor(Math.random() * 5)]}</div>
          </div>
        )}

        {/* Category badge */}
        <div
          className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-medium capitalize"
          style={{
            background: 'rgba(0,0,0,0.6)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {question.meme.category}
        </div>
      </motion.div>

      {/* Question label */}
      <p className="text-center text-white/60 text-sm font-medium">
        🤔 Which meme is this?
      </p>

      {/* Answer choices */}
      <div className="grid grid-cols-1 gap-2">
        {question.choices.map((choice, i) => {
          const isEliminated = state.eliminatedChoices.includes(choice);
          const isSelected = state.selectedAnswer === choice;
          const isCorrect = choice === question.correctAnswer;
          const showResult = state.phase === 'answer';

          let btnClass = 'choice-btn';
          if (isEliminated) btnClass += ' eliminated';
          if (showResult && isCorrect) btnClass += ' correct';
          if (showResult && isSelected && !isCorrect) btnClass += ' incorrect';

          return (
            <motion.button
              key={choice}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={cn(
                btnClass,
                'w-full text-left px-4 py-3 rounded-xl font-medium text-sm flex items-center gap-3',
                'border transition-all'
              )}
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
              onClick={() => !showResult && !isEliminated && answer(choice)}
              disabled={showResult || isEliminated}
            >
              <span
                className="flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold"
                style={{ background: 'rgba(255,255,255,0.08)' }}
              >
                {i + 1}
              </span>
              <span className="flex-1">{choice}</span>
              {showResult && isCorrect && <span>✅</span>}
              {showResult && isSelected && !isCorrect && <span>❌</span>}
            </motion.button>
          );
        })}
      </div>

      {/* Power-ups */}
      <div className="flex items-center justify-center gap-2 pt-1">
        {(Object.keys(POWERUP_CONFIG) as PowerUpType[]).map((type) => {
          const config = POWERUP_CONFIG[type];
          const count = state.powerUps[type];
          return (
            <motion.button
              key={type}
              whileTap={{ scale: 0.92 }}
              disabled={count === 0 || state.phase !== 'playing'}
              onClick={() => usePowerUp(type)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              style={{
                background: count > 0 ? `rgba(${type === 'fifty_fifty' ? '168,85,247' : type === 'extra_time' ? '6,182,212' : '234,179,8'},0.12)` : 'rgba(255,255,255,0.04)',
                border: `1px solid ${count > 0 ? config.color : 'rgba(255,255,255,0.08)'}`,
                color: count > 0 ? config.color : 'rgba(255,255,255,0.3)',
              }}
            >
              {config.icon}
              {config.label}
              {count > 1 && (
                <span
                  className="text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold"
                  style={{ background: 'rgba(255,255,255,0.1)' }}
                >
                  {count}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Answer feedback overlay */}
      <AnimatePresence>
        {state.phase === 'answer' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="fixed inset-0 pointer-events-none flex items-center justify-center z-30"
          >
            <div
              className="px-8 py-5 rounded-2xl text-center"
              style={{
                background: state.isCorrect
                  ? 'rgba(34,197,94,0.15)'
                  : 'rgba(239,68,68,0.15)',
                border: `1px solid ${state.isCorrect ? 'rgba(34,197,94,0.5)' : 'rgba(239,68,68,0.5)'}`,
                backdropFilter: 'blur(20px)',
              }}
            >
              <div className="text-5xl mb-2">
                {state.isCorrect ? '✅' : '❌'}
              </div>
              <div
                className="text-xl font-bold"
                style={{ color: state.isCorrect ? '#22c55e' : '#ef4444' }}
              >
                {state.isCorrect
                  ? state.streak >= 4
                    ? `${getStreakEmoji(state.streak)} ON FIRE!`
                    : 'Correct!'
                  : 'Wrong!'}
              </div>
              {!state.isCorrect && (
                <div className="text-sm text-white/60 mt-1">
                  It was: <span className="text-white font-medium">{question.correctAnswer}</span>
                </div>
              )}
              {state.isCorrect && state.streak >= 2 && (
                <div className="text-sm text-yellow-400 mt-1">
                  {state.streak} streak × {state.multiplier}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
