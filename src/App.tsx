/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'motion/react';
import { GameScreen, GameState, Character } from './types';
import { LEVELS } from './constants';
import { sounds } from './services/soundManager';
import { Menu } from './components/UI/Menu';
import { CharacterSelect } from './components/UI/CharacterSelect';
import { GameCanvas } from './components/GameCanvas';
import { HUD, Overlay } from './components/UI/GameUI';

const INITIAL_STATE: GameState = {
  screen: 'MENU',
  level: 1,
  lives: 3,
  totalScore: 0,
  levelScore: 0,
  selectedCharacter: null,
  currentTime: 0,
  startTime: 0
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const timerRef = useRef<number | null>(null);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameState(prev => ({ ...prev, startTime: Date.now(), currentTime: 0 }));
    timerRef.current = window.setInterval(() => {
      setGameState(prev => ({
        ...prev,
        currentTime: Date.now() - prev.startTime
      }));
    }, 100);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const handleStart = () => {
    sounds.init();
    setGameState(prev => ({ ...prev, screen: 'CHARACTER_SELECT' }));
  };

  const handleCharSelect = (char: Character) => {
    setGameState(prev => ({ 
      ...prev, 
      selectedCharacter: char, 
      screen: 'PLAYING',
      level: 1,
      lives: 3,
      totalScore: 0
    }));
    startTimer();
  };

  const handleWin = useCallback((baseScore: number) => {
    stopTimer();
    sounds.playWin();
    
    // Calculate time bonus: 5000 points - (ms / 10)
    const timeBonus = Math.max(0, 5000 - Math.floor(gameState.currentTime / 10));
    const levelScore = baseScore + timeBonus;
    
    setGameState(prev => ({
      ...prev,
      levelScore,
      totalScore: prev.totalScore + levelScore,
      screen: prev.level === 10 ? 'FINAL_SUMMARY' : 'LEVEL_COMPLETE'
    }));
  }, [gameState.currentTime, gameState.level, stopTimer]);

  const handleHit = useCallback(() => {
    sounds.playDamage();
    setGameState(prev => {
      const newLives = prev.lives - 1;
      if (newLives <= 0) {
        stopTimer();
        sounds.playGameOver();
        return { ...prev, lives: 0, screen: 'GAME_OVER' };
      }
      return { ...prev, lives: newLives };
    });
  }, [stopTimer]);

  const nextLevel = () => {
    setGameState(prev => ({
      ...prev,
      level: prev.level + 1,
      screen: 'PLAYING'
    }));
    startTimer();
  };

  const restartGame = () => {
    setGameState(prev => ({
      ...INITIAL_STATE,
      screen: 'CHARACTER_SELECT'
    }));
  };

  const togglePause = () => {
    if (gameState.screen === 'PLAYING') {
      stopTimer();
      setGameState(prev => ({ ...prev, screen: 'PAUSED' }));
    } else if (gameState.screen === 'PAUSED') {
      // Resume timer
      const now = Date.now();
      setGameState(prev => ({
        ...prev,
        startTime: now - prev.currentTime,
        screen: 'PLAYING'
      }));
      timerRef.current = window.setInterval(() => {
        setGameState(prev => ({
          ...prev,
          currentTime: Date.now() - prev.startTime
        }));
      }, 100);
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden text-white selection:bg-blue-500">
      <div className="scanlines" />
      
      {gameState.screen === 'MENU' && <Menu onStart={handleStart} />}
      
      {gameState.screen === 'CHARACTER_SELECT' && (
        <CharacterSelect onSelect={handleCharSelect} />
      )}
      
      {(gameState.screen === 'PLAYING' || gameState.screen === 'PAUSED') && (
        <div className="flex flex-col h-full bg-[#0a0a20]">
          <HUD 
            state={gameState} 
            levelName={LEVELS[gameState.level - 1].name} 
            onPause={togglePause}
          />
          
          <main className="flex-1 flex overflow-hidden">
            <aside className="w-60 bg-[#151530] border-r-4 border-[--color-neon-blue] p-6 flex flex-col gap-6 pt-24">
              <div className="text-[10px] text-white/50 uppercase tracking-widest border-b border-white/10 pb-2">CHARACTER</div>
              <div className="border-2 border-[--color-neon-green] p-4 text-center bg-[#0a0a20] shadow-[0_0_15px_rgba(57,255,20,0.3)]">
                <div 
                  className="w-16 h-16 mx-auto mb-4 border-2 border-white rounded-md"
                  style={{ backgroundColor: gameState.selectedCharacter?.color }}
                />
                <div className="text-sm font-bold text-[--color-neon-green] uppercase">{gameState.selectedCharacter?.name}</div>
                <div className="text-[8px] text-[#888] mt-1 uppercase tracking-tighter">{gameState.selectedCharacter?.archetype} TYPE</div>
              </div>

              <div className="mt-auto space-y-4">
                 <div className="text-[8px] opacity-40 uppercase tracking-widest text-center">SYSTEM STATUS</div>
                 <div className="h-1 bg-white/5 overflow-hidden">
                    <motion.div 
                      className="h-full bg-[--color-neon-blue]"
                      animate={{ width: ['0%', '100%'] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    />
                 </div>
              </div>
            </aside>

            <section className="flex-1 relative pt-20">
              <GameCanvas 
                level={LEVELS[gameState.level - 1]} 
                character={gameState.selectedCharacter!} 
                onWin={handleWin}
                onHit={handleHit}
                isPaused={gameState.screen === 'PAUSED'}
              />
            </section>
          </main>

          <footer className="h-14 bg-[#111] border-t-4 border-[#333] flex items-center px-10 text-[10px] text-[#888] gap-8">
            <div className="flex gap-4">
              <span>CONTROLS:</span>
              <span className="flex items-center gap-1">
                <span className="border border-[--color-neon-yellow] px-2 text-[--color-neon-yellow]">ARROW KEYS</span> TO MOVE
              </span>
              <span className="flex items-center gap-1">
                <span className="border border-[--color-neon-yellow] px-2 text-[--color-neon-yellow]">ESC</span> TO PAUSE
              </span>
            </div>
            <div className="ml-auto opacity-30 tracking-[4px]">© 1995 NEON SOFT INC.</div>
          </footer>

          {gameState.screen === 'PAUSED' && (
            <Overlay 
              type="PAUSE" 
              onAction={togglePause} 
              onRestart={() => setGameState(INITIAL_STATE)} 
            />
          )}
        </div>
      )}
      
      {gameState.screen === 'LEVEL_COMPLETE' && (
        <Overlay 
          type="WIN" 
          onAction={nextLevel} 
          levelScore={gameState.levelScore}
          currentTime={gameState.currentTime}
        />
      )}
      
      {gameState.screen === 'GAME_OVER' && (
        <Overlay 
          type="GAMEOVER" 
          onAction={restartGame} 
          totalScore={gameState.totalScore}
        />
      )}
      
      {gameState.screen === 'FINAL_SUMMARY' && (
        <Overlay 
          type="COMPLETE" 
          onAction={() => setGameState(INITIAL_STATE)} 
          totalScore={gameState.totalScore}
        />
      )}
    </div>
  );
}
