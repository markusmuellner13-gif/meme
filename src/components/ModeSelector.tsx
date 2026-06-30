'use client';
import { motion } from 'framer-motion';
import { Zap, Calendar, Infinity, Trophy, ChevronRight } from 'lucide-react';
import { GameMode } from '@/types';
import { getDailyChallenge } from '@/lib/storage';
import { getTodayString } from '@/lib/utils';

const MODES = [
  {
    mode: 'blitz' as GameMode,
    icon: <Zap size={24} className="fill-yellow-400 text-yellow-400" />,
    label: 'Blitz Mode',
    desc: '15 memes · Race the clock',
    tag: 'Most Popular 🔥',
    gradient: 'linear-gradient(135deg, rgba(234,179,8,0.15), rgba(239,68,68,0.1))',
    border: 'rgba(234,179,8,0.3)',
    tagColor: 'rgba(234,179,8,0.8)',
  },
  {
    mode: 'daily' as GameMode,
    icon: <Calendar size={24} className="text-cyan-400" />,
    label: 'Daily Challenge',
    desc: '10 memes · New every day',
    tag: null,
    gradient: 'linear-gradient(135deg, rgba(6,182,212,0.12), rgba(168,85,247,0.08))',
    border: 'rgba(6,182,212,0.3)',
    tagColor: null,
  },
  {
    mode: 'infinite' as GameMode,
    icon: <Infinity size={24} className="text-purple-400" />,
    label: 'Infinite Mode',
    desc: '∞ memes · Survive as long as you can',
    tag: 'High Risk 💎',
    gradient: 'linear-gradient(135deg, rgba(168,85,247,0.12), rgba(236,72,153,0.08))',
    border: 'rgba(168,85,247,0.3)',
    tagColor: 'rgba(168,85,247,0.8)',
  },
];

interface ModeSelectorProps {
  onSelect: (mode: GameMode) => void;
}

export default function ModeSelector({ onSelect }: ModeSelectorProps) {
  const daily = getDailyChallenge();
  const dailyDone = daily.date === getTodayString() && daily.completed;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-3 w-full max-w-md mx-auto px-4"
    >
      <div className="text-center mb-2">
        <h2 className="text-2xl font-black text-white">Choose Mode</h2>
        <p className="text-white/40 text-sm mt-1">How bold are you feeling today?</p>
      </div>

      {MODES.map(({ mode, icon, label, desc, tag, gradient, border, tagColor }, i) => {
        const isDaily = mode === 'daily';
        const done = isDaily && dailyDone;

        return (
          <motion.button
            key={mode}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(mode)}
            className="relative w-full text-left p-4 rounded-2xl transition-all group"
            style={{ background: gradient, border: `1px solid ${border}` }}
          >
            {tag && (
              <div
                className="absolute top-3 right-3 text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: `${tagColor}20`, color: tagColor!, border: `1px solid ${tagColor}40` }}
              >
                {tag}
              </div>
            )}
            {done && (
              <div
                className="absolute top-3 right-3 text-xs font-bold px-2 py-0.5 rounded-full"
                style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e', border: '1px solid rgba(34,197,94,0.3)' }}
              >
                ✅ Completed · {daily.score?.toLocaleString()} pts
              </div>
            )}

            <div className="flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(255,255,255,0.06)' }}
              >
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-bold text-white text-base">{label}</div>
                <div className="text-white/50 text-sm">{desc}</div>
              </div>
              <ChevronRight
                size={20}
                className="text-white/30 group-hover:text-white/60 transition-colors flex-shrink-0 translate-x-0 group-hover:translate-x-1 duration-200"
              />
            </div>
          </motion.button>
        );
      })}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="flex items-center justify-center gap-2 text-white/30 text-xs mt-1"
      >
        <Trophy size={12} />
        <span>Scores saved to global leaderboard</span>
      </motion.div>
    </motion.div>
  );
}
