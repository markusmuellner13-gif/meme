'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Crown, Medal, Zap, Target } from 'lucide-react';
import Header from '@/components/Header';
import { LeaderboardEntry, GameMode } from '@/types';
import { getLeaderboard } from '@/lib/supabase';
import { getLocalScores, getProfile } from '@/lib/storage';
import { formatScore, getRankTitle, getTodayString } from '@/lib/utils';

const MODES: { value: GameMode | 'all'; label: string }[] = [
  { value: 'all', label: 'All Time' },
  { value: 'blitz', label: 'Blitz' },
  { value: 'daily', label: 'Daily' },
  { value: 'infinite', label: 'Infinite' },
];

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Crown size={18} className="text-yellow-400 fill-yellow-400" />;
  if (rank === 2) return <Medal size={18} className="text-gray-300 fill-gray-300" />;
  if (rank === 3) return <Medal size={18} className="text-amber-600 fill-amber-600" />;
  return <span className="text-white/30 text-sm font-bold w-[18px] text-center">{rank}</span>;
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [mode, setMode] = useState<GameMode | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [myName, setMyName] = useState('');

  useEffect(() => {
    setMyName(getProfile().name);
  }, []);

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      const remote = await getLeaderboard(mode === 'all' ? undefined : mode, 50);
      if (remote.length > 0) {
        setEntries(remote);
      } else {
        const local = getLocalScores();
        const filtered = mode === 'all' ? local : local.filter((e) => e.mode === mode);
        setEntries(filtered.slice(0, 50));
      }
      setLoading(false);
    };
    fetchData();
  }, [mode]);

  const today = getTodayString();

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16 pb-24 sm:pb-8 px-4 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="pt-6"
        >
          {/* Header */}
          <div className="text-center mb-6">
            <div className="text-5xl mb-3">🏆</div>
            <h1 className="text-4xl font-black text-white">Leaderboard</h1>
            <p className="text-white/40 text-sm mt-1">Top meme lords worldwide</p>
          </div>

          {/* Mode tabs */}
          <div
            className="flex gap-1 p-1 rounded-2xl mb-6"
            style={{ background: 'rgba(255,255,255,0.04)' }}
          >
            {MODES.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => setMode(value)}
                className="flex-1 py-2 rounded-xl text-sm font-semibold transition-all"
                style={
                  mode === value
                    ? {
                        background: 'linear-gradient(135deg, #a855f7, #06b6d4)',
                        color: 'white',
                      }
                    : { color: 'rgba(255,255,255,0.4)' }
                }
              >
                {label}
              </button>
            ))}
          </div>

          {/* Entries */}
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="flex gap-2">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-3 h-3 rounded-full bg-purple-400"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </div>
            </div>
          ) : entries.length === 0 ? (
            <div className="text-center py-16 text-white/30">
              <div className="text-5xl mb-4">🌵</div>
              <p className="font-medium">No scores yet. Be the first!</p>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {entries.map((entry, i) => {
                const isMe = entry.player_name === myName;
                const isTop3 = i < 3;
                const accuracy =
                  entry.total_questions > 0
                    ? Math.round((entry.correct_answers / entry.total_questions) * 100)
                    : 0;
                const isToday =
                  entry.created_at && entry.created_at.startsWith(today);

                return (
                  <motion.div
                    key={entry.id || i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="flex items-center gap-3 p-3 rounded-2xl transition-all"
                    style={{
                      background: isMe
                        ? 'rgba(168,85,247,0.12)'
                        : isTop3
                        ? 'rgba(255,255,255,0.05)'
                        : 'rgba(255,255,255,0.02)',
                      border: isMe
                        ? '1px solid rgba(168,85,247,0.4)'
                        : isTop3
                        ? '1px solid rgba(255,255,255,0.08)'
                        : '1px solid transparent',
                    }}
                  >
                    {/* Rank */}
                    <div className="flex-shrink-0 w-6 flex items-center justify-center">
                      <RankIcon rank={i + 1} />
                    </div>

                    {/* Avatar placeholder */}
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                      style={{ background: 'rgba(255,255,255,0.06)' }}
                    >
                      {['🐸', '😂', '💀', '🤌', '👀', '🗿', '💅', '🤡'][i % 8]}
                    </div>

                    {/* Name + mode */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-sm truncate">
                          {entry.player_name}
                          {isMe && <span className="text-purple-400 ml-1">(you)</span>}
                        </span>
                        {isToday && (
                          <span
                            className="text-[10px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0"
                            style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e' }}
                          >
                            today
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-white/30 mt-0.5">
                        <span className="capitalize">{entry.mode}</span>
                        <span>·</span>
                        <span className="flex items-center gap-0.5">
                          <Target size={10} />
                          {accuracy}%
                        </span>
                        {entry.streak > 0 && (
                          <>
                            <span>·</span>
                            <span className="flex items-center gap-0.5">
                              <Zap size={10} className="text-yellow-400" />
                              {entry.streak}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Score */}
                    <div className="text-right flex-shrink-0">
                      <div
                        className="text-lg font-black"
                        style={{
                          background:
                            isTop3
                              ? 'linear-gradient(135deg, #a855f7, #06b6d4)'
                              : undefined,
                          WebkitBackgroundClip: isTop3 ? 'text' : undefined,
                          WebkitTextFillColor: isTop3 ? 'transparent' : undefined,
                          backgroundClip: isTop3 ? 'text' : undefined,
                          color: isTop3 ? undefined : 'white',
                        }}
                      >
                        {formatScore(entry.score)}
                      </div>
                      <div className="text-[10px] text-white/20">{getRankTitle(entry.score)}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Trophy legend */}
          <div
            className="mt-6 p-4 rounded-2xl"
            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
          >
            <p className="text-center text-white/30 text-xs mb-3">Rank Titles</p>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                [100000, '🏆 Meme Legend'],
                [50000, '💎 Meme God'],
                [20000, '🔥 Dank Master'],
                [10000, '⚡ Meme Lord'],
                [5000, '🎯 Meme Expert'],
                [2000, '📈 Meme Enjoyer'],
                [500, '🌱 Meme Rookie'],
                [0, '🐣 Noob'],
              ].map(([pts, title]) => (
                <div key={String(title)} className="flex items-center gap-2 text-xs">
                  <span className="text-white/20">{Number(pts) >= 1000 ? `${Number(pts)/1000}K` : pts}+</span>
                  <span className="text-white/50">{title}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center mt-6">
            <Trophy size={14} className="text-purple-400 mr-2" />
            <p className="text-white/20 text-xs">Scores update in real time · Play to climb!</p>
          </div>
        </motion.div>
      </main>
    </>
  );
}
