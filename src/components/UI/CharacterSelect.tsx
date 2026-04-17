/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { CHARACTERS } from '../../constants';
import { Character } from '../../types';

interface CharacterSelectProps {
  onSelect: (char: Character) => void;
}

export const CharacterSelect: React.FC<CharacterSelectProps> = ({ onSelect }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-8 p-4 bg-[#0a0a20]">
      <h2 className="text-4xl arcade-text-shadow text-[--color-neon-blue]">INITIATE CHARACTER SELECT</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl">
        {CHARACTERS.map((char, index) => (
          <motion.div
            key={char.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => onSelect(char)}
            className="cursor-pointer group"
          >
            <div 
              className="border-2 border-[#333] p-6 flex flex-col items-center gap-4 h-full bg-[#0a0a20] hover:border-[--color-neon-green] hover:shadow-[0_0_15px_rgba(57,255,20,0.3)] transition-all"
            >
              <div 
                className="w-24 h-24 mb-4 border-2 border-white flex items-center justify-center relative overflow-hidden" 
                style={{ backgroundColor: char.color }}
              >
                 {/* Pixelated Sprite Placeholder */}
                 <div 
                    className="w-12 h-12 bg-white/20" 
                    style={{ 
                        boxShadow: `0 0 0 4px ${char.accent} inset`,
                        imageRendering: 'pixelated'
                    }}
                 />
                 <div className="absolute bottom-0 left-0 w-full h-1 bg-black/30" />
              </div>
              
              <h3 className="text-xl text-center text-[--color-neon-green] uppercase font-bold">{char.name}</h3>
              <p className="text-[10px] text-center leading-relaxed opacity-60 font-mono">
                {char.description.toUpperCase()}
              </p>
              
              <div className="mt-auto text-[10px] uppercase font-bold text-[#888]">
                {char.archetype} TYPE
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="text-sm border-t border-white/10 pt-4 mt-8 opacity-40 uppercase tracking-widest font-mono">
        © 1995 NEON SOFT INC.
      </div>
    </div>
  );
};
