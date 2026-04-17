/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';

interface MenuProps {
  onStart: () => void;
}

export const Menu: React.FC<MenuProps> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-12 bg-[#0a0a20]">
      <motion.h1 
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-6xl text-center arcade-text-shadow leading-tight font-bold"
      >
        NEON DASH '95<br/>
        <span className="text-4xl text-[--color-neon-green]">ARCADE MAZE</span>
      </motion.h1>

      <motion.div 
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5 }}
        className="flex flex-col gap-6"
      >
        <button 
          onClick={onStart}
          className="bg-[--color-neon-blue] hover:brightness-110 text-black px-8 py-4 text-2xl arcade-border border-black transition-transform hover:scale-105 active:scale-95"
        >
          START GAME
        </button>
        
        <div className="bg-[#111] p-6 arcade-border text-xs leading-relaxed max-w-md border-[--color-neon-blue]">
          <p className="text-[--color-neon-yellow] mb-2 underline text-center">MISSION OBJECTIVE</p>
          <ul className="list-disc pl-4 space-y-1 opacity-80 font-mono">
            <li>USE <span className="text-[--color-neon-yellow] border border-[--color-neon-yellow] px-1 mx-1">ARROW KEYS</span> TO MOVE</li>
            <li>REACH THE <span className="text-[--color-neon-yellow]">YELLOW PORTAL</span></li>
            <li>AVOID <span className="text-[--color-neon-red]">RED SECURITY TRAPS</span></li>
            <li>10 STAGES TO COMPLETE</li>
            <li>TIME IS POINTS. GO FAST!</li>
          </ul>
        </div>
      </motion.div>

      <div className="absolute bottom-10 animate-pulse text-sm">
        PRESS [START] TO BEGIN
      </div>
    </div>
  );
};
