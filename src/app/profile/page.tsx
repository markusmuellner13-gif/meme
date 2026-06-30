'use client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Edit3, Check, Trophy, Zap, Target, Gamepad2, Star, Calendar, Flame } from 'lucide-react';
import Header from '@/components/Header';
import { getProfile, saveProfile } from '@/lib/storage';
import { UserProfile } from '@/types';
import { formatScore, getRankTitle, AVATARS } from '@/lib/utils';
import { toast } from 'sonner';

const STATS_CONFIG = [
  { key: 'totalGamesPlayed', label: 'Games Played', icon: <Gamepad2 size={16} />, color: '#a855f7', format: (v: number) => v.toString() },
  { key: 'bestScore', label: 'Best Score', icon: <Trophy size={16} />, color: '#fbbf24', format: formatScore },
  { key: 'bestStreak', label: 'Best Streak', icon: <Zap size={16} />, color: '#ef4444', format: (v: number) => `${v}🔥` },
  { key: 'accuracy', label: 'Accuracy', icon: <Target size={16} />, color: '#22c55e', format: (v: number) => `${v}%` },
  { key: 'totalScore', label: 'Total Score', icon: <Star size={16} />, color: '#06b6d4', format: formatScore },
  { key: 'dailyStreak', label: 'Day Streak', icon: <Flame size={16} />, color: '#f97316', format: (v: number) => `${v} days` },
];

const ACHIEVEMENTS = [
  { id: 'first_game', name: 'First Steps', desc: 'Play your first game', emoji: '👶', check: (p: UserProfile) => p.totalGamesPlayed >= 1 },
  { id: 'streak_5', name: 'On a Roll', desc: 'Get a 5x streak', emoji: '🔥', check: (p: UserProfile) => p.bestStreak >= 5 },
  { id: 'streak_10', name: 'Unstoppable', desc: 'Get a 10x streak', emoji: '💥', check: (p: UserProfile) => p.bestStreak >= 10 },
  { id: 'score_1k', name: 'Getting Started', desc: 'Score 1,000 points', emoji: '🌱', check: (p: UserProfile) => p.bestScore >= 1000 },
  { id: 'score_5k', name: 'Meme Expert', desc: 'Score 5,000 points', emoji: '🎯', check: (p: UserProfile) => p.bestScore >= 5000 },
  { id: 'score_10k', name: 'Meme Lord', desc: 'Score 10,000 points', emoji: '⚡', check: (p: UserProfile) => p.bestScore >= 10000 },
  { id: 'score_50k', name: 'Meme God', desc: 'Score 50,000 points', emoji: '💎', check: (p: UserProfile) => p.bestScore >= 50000 },
  { id: 'accuracy_90', name: 'Big Brain', desc: '90%+ accuracy overall', emoji: '🧠', check: (p: UserProfile) => p.accuracy >= 90 },
  { id: 'games_10', name: 'Addicted', desc: 'Play 10 games', emoji: '😤', check: (p: UserProfile) => p.totalGamesPlayed >= 10 },
  { id: 'games_50', name: 'Meme Veteran', desc: 'Play 50 games', emoji: '🏅', check: (p: UserProfile) => p.totalGamesPlayed >= 50 },
  { id: 'daily_streak_7', name: 'Week Warrior', desc: '7-day daily streak', emoji: '📅', check: (p: UserProfile) => p.dailyStreak >= 7 },
  { id: 'daily_streak_30', name: 'Meme Addict', desc: '30-day daily streak', emoji: '🏆', check: (p: UserProfile) => p.dailyStreak >= 30 },
];

export default function ProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [tempName, setTempName] = useState('');
  const [avatarOpen, setAvatarOpen] = useState(false);

  useEffect(() => {
    const p = getProfile();
    setProfile(p);
    setTempName(p.name);
  }, []);

  const save = () => {
    if (!profile) return;
    const updated = { ...profile, name: tempName.trim() || 'Memer' };
    saveProfile(updated);
    setProfile(updated);
    setEditing(false);
    toast.success('Profile saved!');
  };

  const selectAvatar = (avatar: string) => {
    if (!profile) return;
    const updated = { ...profile, avatar };
    saveProfile(updated);
    setProfile(updated);
    setAvatarOpen(false);
  };

  if (!profile) return null;

  const rank = getRankTitle(profile.bestScore);
  const unlockedAchievements = ACHIEVEMENTS.filter((a) => a.check(profile));
  const lockedAchievements = ACHIEVEMENTS.filter((a) => !a.check(profile));

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16 pb-24 sm:pb-8 px-4 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="pt-6 flex flex-col gap-5"
        >
          {/* Profile card */}
          <div
            className="p-5 rounded-3xl text-center"
            style={{
              background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(6,182,212,0.06))',
              border: '1px solid rgba(168,85,247,0.2)',
            }}
          >
            {/* Avatar */}
            <div className="relative inline-block mb-3">
              <button
                onClick={() => setAvatarOpen(!avatarOpen)}
                className="text-7xl hover:scale-110 transition-transform active:scale-95"
              >
                {profile.avatar}
              </button>
              <div
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(168,85,247,0.8)', border: '2px solid #070711' }}
              >
                <Edit3 size={10} />
              </div>
            </div>

            {/* Avatar picker */}
            {avatarOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-wrap gap-2 justify-center mb-3 p-3 rounded-2xl"
                style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                {AVATARS.map((a) => (
                  <button
                    key={a}
                    onClick={() => selectAvatar(a)}
                    className={`text-2xl p-1 rounded-lg hover:bg-white/10 transition-colors ${profile.avatar === a ? 'bg-purple-500/30' : ''}`}
                  >
                    {a}
                  </button>
                ))}
              </motion.div>
            )}

            {/* Name */}
            <div className="flex items-center justify-center gap-2 mb-1">
              {editing ? (
                <>
                  <input
                    autoFocus
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value.slice(0, 20))}
                    onKeyDown={(e) => e.key === 'Enter' && save()}
                    className="bg-transparent border-b border-purple-400 text-white text-xl font-bold text-center outline-none px-2 max-w-[160px]"
                    placeholder="Your name"
                  />
                  <button onClick={save} className="text-green-400 hover:text-green-300">
                    <Check size={18} />
                  </button>
                </>
              ) : (
                <>
                  <h1 className="text-2xl font-black text-white">{profile.name}</h1>
                  <button
                    onClick={() => setEditing(true)}
                    className="text-white/30 hover:text-white/60 transition-colors"
                  >
                    <Edit3 size={14} />
                  </button>
                </>
              )}
            </div>

            <div
              className="inline-block px-3 py-1 rounded-full text-sm font-bold"
              style={{ background: 'rgba(168,85,247,0.2)', color: '#c084fc' }}
            >
              {rank}
            </div>

            {profile.dailyStreak > 1 && (
              <div className="flex items-center justify-center gap-1 mt-2 text-orange-400 text-sm font-semibold">
                <Flame size={14} />
                {profile.dailyStreak} day streak!
              </div>
            )}
          </div>

          {/* Stats grid */}
          <div>
            <h2 className="text-lg font-black text-white mb-3 flex items-center gap-2">
              <Star size={18} className="text-yellow-400" />
              Your Stats
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {STATS_CONFIG.map(({ key, label, icon, color, format }) => (
                <div
                  key={key}
                  className="p-3 rounded-2xl flex flex-col gap-1"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                >
                  <div style={{ color }}>{icon}</div>
                  <div className="text-xl font-black text-white">
                    {format(profile[key as keyof UserProfile] as number)}
                  </div>
                  <div className="text-xs text-white/30">{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div>
            <h2 className="text-lg font-black text-white mb-3 flex items-center gap-2">
              <Trophy size={18} className="text-yellow-400" />
              Achievements
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-full ml-1"
                style={{ background: 'rgba(168,85,247,0.2)', color: '#c084fc' }}
              >
                {unlockedAchievements.length}/{ACHIEVEMENTS.length}
              </span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {unlockedAchievements.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-xl"
                  style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}
                >
                  <span className="text-2xl">{a.emoji}</span>
                  <div>
                    <div className="font-bold text-white text-sm">{a.name}</div>
                    <div className="text-xs text-white/40">{a.desc}</div>
                  </div>
                  <Check size={16} className="text-green-400 ml-auto flex-shrink-0" />
                </motion.div>
              ))}

              {lockedAchievements.slice(0, 4).map((a) => (
                <div
                  key={a.id}
                  className="flex items-center gap-3 p-3 rounded-xl opacity-40"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}
                >
                  <span className="text-2xl grayscale">{a.emoji}</span>
                  <div>
                    <div className="font-bold text-white/60 text-sm">???</div>
                    <div className="text-xs text-white/30">{a.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Last played */}
          {profile.lastPlayedDate && (
            <div
              className="flex items-center gap-2 text-xs text-white/20 justify-center"
            >
              <Calendar size={12} />
              Last played: {profile.lastPlayedDate}
            </div>
          )}
        </motion.div>
      </main>
    </>
  );
}
