'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy, User, Zap, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/game', label: 'Play', icon: Zap },
  { href: '/leaderboard', label: 'Ranks', icon: Trophy },
  { href: '/profile', label: 'Profile', icon: User },
];

export default function Header() {
  const path = usePathname();

  return (
    <>
      {/* Desktop header */}
      <header className="hidden sm:flex fixed top-0 left-0 right-0 z-40 items-center justify-between px-6 h-14">
        <div
          className="absolute inset-0"
          style={{
            background: 'rgba(7,7,17,0.8)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        />
        <Link href="/" className="relative flex items-center gap-2 group">
          <span className="text-2xl">🧠</span>
          <span
            className="text-xl font-black tracking-tight"
            style={{
              background: 'linear-gradient(135deg, #a855f7, #06b6d4)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            MemeBlitz
          </span>
        </Link>

        <nav className="relative flex items-center gap-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = path === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium transition-all',
                  active
                    ? 'text-white'
                    : 'text-white/50 hover:text-white/80'
                )}
                style={
                  active
                    ? {
                        background: 'rgba(168,85,247,0.15)',
                        border: '1px solid rgba(168,85,247,0.3)',
                      }
                    : {}
                }
              >
                <Icon size={14} />
                {label}
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Mobile bottom nav */}
      <nav
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around h-16"
        style={{
          background: 'rgba(7,7,17,0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = path === href;
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-0.5 px-4 py-1"
            >
              <motion.div
                whileTap={{ scale: 0.9 }}
                className={cn(
                  'flex flex-col items-center gap-0.5',
                  active ? 'text-purple-400' : 'text-white/40'
                )}
              >
                <Icon size={20} />
                <span className="text-[10px] font-medium">{label}</span>
              </motion.div>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
