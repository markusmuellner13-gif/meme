'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Share2, RotateCcw, Home, Star, Zap, Target } from 'lucide-react';
import { GameMode, Question } from '@/types';
import { formatScore, getScoreShareText, getRankTitle } from '@/lib/utils';
import { toast } from 'sonner';
import Link from 'next/link';

interface EndScreenProps {
  score: number;
  mode: GameMode;
  maxStreak: number;
  answeredCorrectly: boolean[];
  questions: Question[];
  onPlayAgain: () => void;
  onHome: () => void;
}

export default function EndScreen({
  score,
  mode,
  maxStreak,
  answeredCorrectly,
  questions,
  onPlayAgain,
  onHome,
}: EndScreenProps) {
  const [copied, setCopied] = useState(false);
  const correct = answeredCorrectly.filter(Boolean).length;
  const total = answeredCorrectly.length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const rank = getRankTitle(score);
  const isGreat = accuracy >= 70 && score >= 1000;

  const handleShare = async () => {
    const text = getScoreShareText(score, mode, correct, total, maxStreak);
    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success('Score copied! Share it anywhere 🔥');
        setTimeout(() => setCopied(false), 3000);
      }
    } catch {
      toast.error('Could not share');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center gap-5 w-full max-w-md mx-auto px-4 pt-4 pb-24 sm:pb-8"
    >
      {/* Trophy animation */}
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.1 }}
        className="text-7xl"
      >
        {isGreat ? '🏆' : accuracy >= 50 ? '🎯' : '💀'}
      </motion.div>

      {/* Score */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center"
      >
        <div
          className="text-6xl font-black"
          style={{
            background: 'linear-gradient(135deg, #a855f7, #06b6d4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          {formatScore(score)}
        </div>
        <div className="text-white/40 text-sm mt-1">points</div>
        <div className="text-lg font-bold text-purple-400 mt-2">{rank}</div>
      </motion.div>

      {/* Stats grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-3 gap-3 w-full"
      >
        {[
          { icon: <Target size={18} />, label: 'Accuracy', value: `${accuracy}%`, color: '#22c55e' },
          { icon: <Zap size={18} />, label: 'Best Streak', value: maxStreak, color: '#fbbf24' },
          { icon: <Star size={18} />, label: 'Correct', value: `${correct}/${total}`, color: '#a855f7' },
        ].map(({ icon, label, value, color }) => (
          <div
            key={label}
            className="flex flex-col items-center gap-1 p-3 rounded-2xl"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div style={{ color }}>{icon}</div>
            <div className="text-xl font-black text-white">{value}</div>
            <div className="text-xs text-white/40">{label}</div>
          </div>
        ))}
      </motion.div>

      {/* Answer grid (Wordle-style) */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="w-full"
      >
        <p className="text-center text-white/40 text-xs mb-2">Your round</p>
        <div className="flex flex-wrap gap-1.5 justify-center">
          {answeredCorrectly.slice(0, 30).map((correct, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4 + i * 0.03 }}
              className="w-6 h-6 rounded-md flex items-center justify-center text-xs"
              style={{
                background: correct ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)',
                border: `1px solid ${correct ? 'rgba(34,197,94,0.5)' : 'rgba(239,68,68,0.5)'}`,
              }}
            >
              {correct ? '✓' : '✗'}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* What did you miss? */}
      {answeredCorrectly.some((c, i) => !c && questions[i]) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="w-full rounded-2xl p-3"
          style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)' }}
        >
          <p className="text-xs text-red-400 font-semibold mb-2">❌ Missed memes</p>
          <div className="flex flex-col gap-1">
            {answeredCorrectly
              .slice(0, 5)
              .map((c, i) => (!c && questions[i] ? questions[i].correctAnswer : null))
              .filter(Boolean)
              .map((name) => (
                <div key={name} className="text-xs text-white/60">• {name}</div>
              ))}
          </div>
        </motion.div>
      )}

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex flex-col gap-2 w-full"
      >
        <button
          onClick={handleShare}
          className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-bold text-sm transition-all active:scale-95"
          style={{
            background: 'linear-gradient(135deg, #a855f7, #06b6d4)',
            boxShadow: '0 0 30px rgba(168,85,247,0.4)',
          }}
        >
          <Share2 size={16} />
          {copied ? 'Copied to clipboard!' : 'Share your score'}
        </button>

        <div className="flex gap-2">
          <button
            onClick={onPlayAgain}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-sm transition-all active:scale-95"
            style={{
              background: 'rgba(168,85,247,0.12)',
              border: '1px solid rgba(168,85,247,0.3)',
            }}
          >
            <RotateCcw size={15} />
            Play Again
          </button>
          <button
            onClick={onHome}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-sm transition-all active:scale-95"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <Home size={15} />
            Home
          </button>
        </div>

        <Link
          href="/leaderboard"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-semibold text-sm transition-all active:scale-95 text-yellow-400"
          style={{
            background: 'rgba(234,179,8,0.08)',
            border: '1px solid rgba(234,179,8,0.2)',
          }}
        >
          <Trophy size={15} />
          View Leaderboard
        </Link>
      </motion.div>
    </motion.div>
  );
}
