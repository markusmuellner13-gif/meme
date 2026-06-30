'use client';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Zap, Trophy, Users, Brain, Star, ArrowRight, Flame } from 'lucide-react';
import { getProfile } from '@/lib/storage';
import { formatScore, getRankTitle } from '@/lib/utils';
import LoadingScreen from '@/components/LoadingScreen';
import Header from '@/components/Header';

const FLOATING_MEMES = ['🐸', '😂', '💀', '🤌', '👀', '🗿', '💅', '🤡', '😤', '🦆', '🎭', '🧠'];

const STATS = [
  { icon: <Users size={16} />, value: '2.4M+', label: 'Players' },
  { icon: <Brain size={16} />, value: '85K+', label: 'Memes' },
  { icon: <Flame size={16} />, value: '12M+', label: 'Games Played' },
];

const FEATURES = [
  { emoji: '⚡', title: 'Blitz Mode', desc: 'Race through 15 memes before time runs out' },
  { emoji: '📅', title: 'Daily Challenge', desc: 'New memes every day. Beat the global score.' },
  { emoji: '∞', title: 'Infinite Mode', desc: 'No end. Just memes. How far can you go?' },
  { emoji: '🔥', title: 'Streak System', desc: 'Chain correct answers for massive multipliers' },
  { emoji: '🏆', title: 'Global Leaderboard', desc: 'Compete with millions of meme experts worldwide' },
  { emoji: '📤', title: 'Share Results', desc: 'Brag to your friends like a true meme lord' },
];

export default function HomePage() {
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ReturnType<typeof getProfile> | null>(null);
  const [memeIdx, setMemeIdx] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setProfile(getProfile());
      setLoading(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setMemeIdx((i) => (i + 1) % FLOATING_MEMES.length);
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <AnimatePresence>{loading && <LoadingScreen />}</AnimatePresence>

      {!loading && (
        <>
          <Header />
          <main className="min-h-screen pt-14 pb-20 sm:pb-4">
            {/* Hero */}
            <section className="relative flex flex-col items-center justify-center min-h-[85vh] px-4 text-center overflow-hidden">
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {FLOATING_MEMES.map((emoji, i) => (
                  <motion.div
                    key={i}
                    className="absolute text-2xl select-none"
                    style={{
                      left: `${5 + (i * 8.2) % 90}%`,
                      top: `${10 + (i * 13.7) % 80}%`,
                      opacity: 0.08 + (i % 3) * 0.04,
                    }}
                    animate={{ y: [0, -15, 0], rotate: [-5, 5, -5] }}
                    transition={{ duration: 3 + (i % 3), repeat: Infinity, delay: i * 0.3 }}
                  >
                    {emoji}
                  </motion.div>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="relative flex flex-col items-center gap-5 max-w-2xl"
              >
                <motion.div
                  className="text-6xl sm:text-7xl"
                  animate={{ rotate: [-5, 5, -5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {FLOATING_MEMES[memeIdx]}
                </motion.div>

                <div>
                  <h1
                    className="text-6xl sm:text-8xl font-black tracking-tight"
                    style={{
                      background: 'linear-gradient(135deg, #a855f7 0%, #06b6d4 50%, #ec4899 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text',
                      lineHeight: 1.05,
                    }}
                  >
                    MemeBlitz
                  </h1>
                  <p className="text-white/60 text-lg sm:text-xl mt-3 font-medium">
                    The ultimate meme quiz. Identify memes, build streaks, go viral.
                  </p>
                </div>

                <div className="flex items-center gap-6">
                  {STATS.map(({ icon, value, label }) => (
                    <div key={label} className="flex flex-col items-center gap-0.5">
                      <div className="flex items-center gap-1 text-white/40 text-xs">{icon}</div>
                      <div className="text-lg font-black text-white">{value}</div>
                      <div className="text-white/30 text-xs">{label}</div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <Link
                    href="/game"
                    className="group flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-bold text-lg transition-all hover:scale-105 active:scale-95"
                    style={{
                      background: 'linear-gradient(135deg, #a855f7, #06b6d4)',
                      boxShadow: '0 0 40px rgba(168,85,247,0.4), 0 0 80px rgba(168,85,247,0.15)',
                    }}
                  >
                    <Zap size={20} className="fill-white" />
                    Play Now — It&apos;s Free
                    <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                  </Link>

                  <Link
                    href="/leaderboard"
                    className="flex items-center justify-center gap-2 px-6 py-4 rounded-2xl font-semibold text-base transition-all hover:scale-105 active:scale-95"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}
                  >
                    <Trophy size={18} className="text-yellow-400" />
                    Leaderboard
                  </Link>
                </div>

                {profile && profile.totalGamesPlayed > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center gap-3 px-4 py-2.5 rounded-2xl"
                    style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.2)' }}
                  >
                    <span className="text-2xl">{profile.avatar}</span>
                    <div>
                      <div className="text-sm font-bold text-white">{profile.name}</div>
                      <div className="text-xs text-white/50">
                        Best: {formatScore(profile.bestScore)} · {getRankTitle(profile.bestScore)}
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </section>

            {/* Features */}
            <section className="max-w-4xl mx-auto px-4 pb-16">
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-3xl font-black text-center text-white mb-8"
              >
                Everything a meme lord needs
              </motion.h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {FEATURES.map(({ emoji, title, desc }, i) => (
                  <motion.div
                    key={title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    className="p-5 rounded-2xl"
                    style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                  >
                    <div className="text-3xl mb-3">{emoji}</div>
                    <h3 className="font-bold text-white mb-1">{title}</h3>
                    <p className="text-white/40 text-sm">{desc}</p>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* How to play */}
            <section
              className="py-16 px-4"
              style={{ background: 'rgba(168,85,247,0.04)', borderTop: '1px solid rgba(168,85,247,0.1)', borderBottom: '1px solid rgba(168,85,247,0.1)' }}
            >
              <div className="max-w-2xl mx-auto text-center">
                <h2 className="text-3xl font-black text-white mb-8">How it works</h2>
                <div className="flex flex-col sm:flex-row gap-6 justify-center">
                  {[
                    { step: '1', title: 'See a meme', desc: '12 seconds to recognize it', emoji: '👀' },
                    { step: '2', title: 'Pick the name', desc: '4 choices, one is right', emoji: '🎯' },
                    { step: '3', title: 'Build streaks', desc: 'Chain answers for multipliers', emoji: '🔥' },
                    { step: '4', title: 'Flex on friends', desc: 'Share your score anywhere', emoji: '🚀' },
                  ].map(({ step, title, desc, emoji }, i) => (
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.1 }}
                      className="flex-1 flex flex-col items-center gap-2"
                    >
                      <div
                        className="w-12 h-12 rounded-full flex items-center justify-center text-sm font-black"
                        style={{ background: 'linear-gradient(135deg, #a855f7, #06b6d4)' }}
                      >
                        {step}
                      </div>
                      <div className="text-2xl">{emoji}</div>
                      <div className="font-bold text-white">{title}</div>
                      <div className="text-white/40 text-sm">{desc}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* Final CTA */}
            <section className="flex flex-col items-center gap-4 py-20 px-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="text-5xl mb-4">🧠💥</div>
                <h2 className="text-4xl font-black text-white mb-3">Think you know memes?</h2>
                <p className="text-white/40 text-lg mb-6">Prove it.</p>
                <Link
                  href="/game"
                  className="inline-flex items-center gap-2 px-10 py-4 rounded-2xl font-black text-lg transition-all hover:scale-105 active:scale-95"
                  style={{ background: 'linear-gradient(135deg, #a855f7, #06b6d4)', boxShadow: '0 0 40px rgba(168,85,247,0.5)' }}
                >
                  <Star size={20} className="fill-white" />
                  Start Playing
                </Link>
              </motion.div>
            </section>

            <footer className="text-center text-white/20 text-xs pb-4 px-4">
              <p>MemeBlitz © 2025 · Powered by Internet Culture</p>
              <p className="mt-1">New memes added automatically · 80+ memes in rotation</p>
            </footer>
          </main>
        </>
      )}
    </>
  );
}
