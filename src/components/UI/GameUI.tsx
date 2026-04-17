/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameState, LevelConfig } from '../../types';
import { Heart, Pause, Play, Award, Zap } from 'lucide-react';

interface HUDProps {
  state: GameState;
  levelName: string;
  onPause: () => void;
}

export const HUD: React.FC<HUDProps> = ({ state, levelName, onPause }) => {
  const formatTime = (ms: number) => (ms / 1000).toFixed(2);

  return (
    <div className="fixed top-0 left-0 w-full p-0 flex justify-between items-center z-50 bg-[#111] border-b-4 border-[--color-neon-blue] h-20">
      {/* Time */}
      <div className="px-10 text-center">
        <div className="text-[10px] uppercase tracking-widest text-[--color-neon-blue] mb-1">TIME</div>
        <div className="text-2xl font-bold text-[--color-neon-yellow] font-mono arcade-text-shadow">
          {formatTime(state.currentTime)}
        </div>
      </div>

      {/* Level Banner - Styled as per design */}
      <div className="level-banner-styled text-sm">
        STAGE {state.level < 10 ? `0${state.level}` : state.level}: {levelName.toUpperCase()}
      </div>

      {/* Score */}
      <div className="px-10 text-center">
        <div className="text-[10px] uppercase tracking-widest text-[--color-neon-blue] mb-1">TOTAL SCORE</div>
        <div className="text-2xl font-bold font-mono">
          {state.totalScore.toString().padStart(9, '0')}
        </div>
      </div>

      {/* Lives */}
      <div className="px-10 flex flex-col items-center">
        <div className="text-[10px] uppercase tracking-widest text-[--color-neon-blue] mb-1 font-arcade">LIVES</div>
        <div className="flex gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div 
              key={i}
              className={`w-5 h-5 transition-opacity duration-300 ${i < state.lives ? 'opacity-100' : 'opacity-20'}`}
              style={{ 
                backgroundColor: '#ff3131',
                // Blocky pixel heart look using box-shadow or simple divs
                boxShadow: '2px 0 0 #000, -2px 0 0 #000, 0 2px 0 #000, 0 -2px 0 #000',
                position: 'relative'
              }}
            >
               {/* Minimal pixel heart detail */}
               <div className="absolute top-0 left-0 w-2 h-2 bg-white opacity-40" />
            </div>
          ))}
        </div>
      </div>

      <button 
        onClick={onPause}
        className="mr-6 p-2 bg-[--color-neon-blue] hover:brightness-110 active:scale-95 text-black rounded-sm pointer-events-auto"
      >
        <Pause size={18} fill="currentColor" />
      </button>
    </div>
  );
};

interface OverlayProps {
  type: 'PAUSE' | 'WIN' | 'GAMEOVER' | 'COMPLETE';
  onAction: () => void;
  onRestart?: () => void;
  levelScore?: number;
  totalScore?: number;
  currentTime?: number;
}

export const Overlay: React.FC<OverlayProps> = ({ 
  type, onAction, onRestart, levelScore, totalScore, currentTime 
}) => {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 bg-[#0a0a20]/95 flex flex-col items-center justify-center z-[100] text-center p-6"
    >
      <div className="arcade-border p-12 bg-[#111] max-w-lg w-full neon-glow-blue">
        {type === 'PAUSE' && (
          <>
            <h2 className="text-5xl mb-12 arcade-text-shadow text-[--color-neon-blue]">PAUSED</h2>
            <button 
              onClick={onAction}
              className="bg-[--color-neon-green] text-black hover:brightness-110 w-full py-4 text-2xl arcade-border mb-4 border-black"
            >
              RESUME
            </button>
            <button 
                onClick={onRestart}
                className="bg-[--color-neon-red] text-white hover:brightness-110 w-full py-4 text-lg arcade-border border-black"
              >
                QUIT TO MENU
              </button>
          </>
        )}

        {type === 'WIN' && (
          <>
            <motion.div
              animate={{ rotate: [0, -10, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1 }}
            >
              <Award size={64} className="text-[--color-neon-yellow] mx-auto mb-6" />
            </motion.div>
            <h2 className="text-4xl mb-4 text-[--color-neon-green]">LEVEL CLEAR!</h2>
            <div className="space-y-4 mb-10 text-xl font-mono">
              <div className="flex justify-between">
                <span className="opacity-70 uppercase">TIME:</span>
                <span className="text-white">{(currentTime! / 1000).toFixed(2)}s</span>
              </div>
              <div className="flex justify-between border-t border-white/20 pt-4">
                <span className="opacity-70 uppercase">SCORE:</span>
                <span className="text-[--color-neon-yellow]">+{levelScore?.toLocaleString()}</span>
              </div>
            </div>
            <button 
              onClick={onAction}
              className="bg-[--color-neon-blue] text-black hover:brightness-110 w-full py-4 text-2xl arcade-border border-black"
            >
              NEXT LEVEL
            </button>
          </>
        )}

        {type === 'GAMEOVER' && (
          <>
            <h2 className="text-6xl mb-4 text-[--color-neon-red] animate-pulse">GAME OVER</h2>
            <p className="text-xl mb-10 opacity-70">YOU RAN OUT OF LIVES</p>
            <div className="text-3xl mb-12 text-[--color-neon-yellow]">FINAL SCORE: {totalScore?.toLocaleString()}</div>
            <button 
              onClick={onAction}
              className="bg-[--color-neon-red] text-white hover:brightness-110 w-full py-4 text-2xl arcade-border border-black"
            >
              RETRY
            </button>
          </>
        )}

        {type === 'COMPLETE' && (
          <>
            <div className="text-[--color-neon-yellow] text-sm mb-2">LEGENDARY!</div>
            <h2 className="text-4xl mb-2 arcade-text-shadow text-[--color-neon-blue]">MAZE MASTER</h2>
            <div className="text-[--color-neon-green] text-lg mb-8 uppercase tracking-[1em]">CONQUERED</div>
            <div className="bg-white/5 p-8 rounded-lg mb-10 arcade-border border-[--color-neon-green]">
                <div className="text-xs opacity-50 mb-2 uppercase">TOTAL PERFORMANCE</div>
                <div className="text-5xl text-[--color-neon-blue]">{totalScore?.toLocaleString()}</div>
            </div>
            <button 
              onClick={onAction}
              className="bg-[--color-neon-blue] text-black hover:brightness-110 w-full py-4 text-2xl arcade-border border-black"
            >
              PLAY AGAIN
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};
