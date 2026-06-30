'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { GameMode } from '@/types';
import Header from '@/components/Header';
import ModeSelector from '@/components/ModeSelector';
import GameBoard from '@/components/GameBoard';

export default function GamePage() {
  const [mode, setMode] = useState<GameMode | null>(null);

  return (
    <>
      <Header />
      <main className="min-h-screen pt-16 pb-4">
        <AnimatePresence mode="wait">
          {!mode ? (
            <motion.div
              key="selector"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, x: -30 }}
              className="flex flex-col items-center pt-8"
            >
              <ModeSelector onSelect={setMode} />
            </motion.div>
          ) : (
            <motion.div
              key="game"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="relative"
            >
              <div className="absolute top-0 left-0 z-10 p-3">
                <button
                  onClick={() => setMode(null)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm text-white/40 hover:text-white/70 transition-colors"
                  style={{ background: 'rgba(255,255,255,0.04)' }}
                >
                  <ArrowLeft size={14} />
                  Modes
                </button>
              </div>
              <div className="pt-10">
                <GameBoard mode={mode} onBack={() => setMode(null)} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
