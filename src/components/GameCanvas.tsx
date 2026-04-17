/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { LevelConfig, Character, GameState } from '../types';
import { sounds } from '../services/soundManager';

interface GameCanvasProps {
  level: LevelConfig;
  character: Character;
  onWin: (score: number) => void;
  onHit: () => void;
  isPaused: boolean;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  level,
  character,
  onWin,
  onHit,
  isPaused
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>(null);
  
  // Player state
  const playerRef = useRef({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    gridX: 0,
    gridY: 0,
    speed: 0.15,
    hitFlash: 0 // Duration of flash after being hit
  });

  // Hazards state
  const hazardsRef = useRef(level.hazards.map(h => ({
    ...h,
    currentX: h.x,
    currentY: h.y,
    state: 0, // for timed spikes
    timer: 0,
    direction: 1
  })));

  // Initialize player position
  useEffect(() => {
    resetPlayer();
    hazardsRef.current = level.hazards.map(h => ({
      ...h,
      currentX: h.x,
      currentY: h.y,
      state: 0,
      timer: 0,
      direction: 1
    }));
  }, [level]);

  const keys = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keys.current[e.key] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keys.current[e.key] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const updateHazards = (dt: number) => {
    hazardsRef.current.forEach(h => {
      if (h.type === 'moving' && h.path && h.speed) {
        const target = h.direction === 1 ? h.path[1] : h.path[0];
        const dx = target.x - h.currentX;
        const dy = target.y - h.currentY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 0.05) {
          h.direction *= -1;
        } else {
          h.currentX += (dx / dist) * h.speed * (dt / 1000);
          h.currentY += (dy / dist) * h.speed * (dt / 1000);
        }
      } else if (h.type === 'timed' && h.interval) {
        h.timer += dt;
        if (h.timer >= h.interval) {
          h.timer = 0;
          h.state = h.state === 0 ? 1 : 0;
        }
      }
    });
  };

  const updatePlayer = (dt: number) => {
    const p = playerRef.current;
    if (p.hitFlash > 0) p.hitFlash -= dt;

    // Movement logic
    if (p.x === p.targetX && p.y === p.targetY) {
      let dx = 0;
      let dy = 0;
      if (keys.current['ArrowUp'] || keys.current['w']) dy = -1;
      else if (keys.current['ArrowDown'] || keys.current['s']) dy = 1;
      else if (keys.current['ArrowLeft'] || keys.current['a']) dx = -1;
      else if (keys.current['ArrowRight'] || keys.current['d']) dx = 1;

      if (dx !== 0 || dy !== 0) {
        const nextX = p.gridX + dx;
        const nextY = p.gridY + dy;
        
        if (nextY >= 0 && nextY < level.grid.length && 
            nextX >= 0 && nextX < level.grid[0].length &&
            level.grid[nextY][nextX] !== 1) {
          p.targetX = nextX;
          p.targetY = nextY;
          p.gridX = nextX;
          p.gridY = nextY;
          sounds.playMove();
        }
      }
    }

    // Smooth lerp
    if (p.x !== p.targetX) {
      const step = p.speed * (dt / 16);
      if (Math.abs(p.x - p.targetX) < step) p.x = p.targetX;
      else p.x += p.x < p.targetX ? step : -step;
    }
    if (p.y !== p.targetY) {
      const step = p.speed * (dt / 16);
      if (Math.abs(p.y - p.targetY) < step) p.y = p.targetY;
      else p.y += p.y < p.targetY ? step : -step;
    }

    // Check collisions
    // Win check
    if (level.grid[p.gridY][p.gridX] === 3 && p.x === p.targetX && p.y === p.targetY) {
      onWin(1000); // Base score, logic in App will handle time
      return;
    }

    // Spikes check (static in grid)
    if (level.grid[p.gridY][p.gridX] === 4) {
      triggerHit();
    }

    // Hazards check (moving/timed)
    hazardsRef.current.forEach(h => {
      const dist = Math.sqrt(Math.pow(p.x - h.currentX, 2) + Math.pow(p.y - h.currentY, 2));
      const threshold = 0.55; // Slightly more forgiving hitbox
      if (h.type === 'moving' && dist < threshold) {
        triggerHit();
      } else if (h.type === 'timed' && h.state === 1 && dist < threshold) {
        triggerHit();
      }
    });
  };

  const triggerHit = () => {
    if (playerRef.current.hitFlash > 0) return; // Prevent multi-hit
    onHit();
    playerRef.current.hitFlash = 500; // 0.5s flash
    resetPlayer();
  };

  const resetPlayer = () => {
    for (let y = 0; y < level.grid.length; y++) {
      for (let x = 0; x < level.grid[y].length; x++) {
        if (level.grid[y][x] === 2) {
          playerRef.current.gridX = x;
          playerRef.current.gridY = y;
          playerRef.current.x = x;
          playerRef.current.y = y;
          playerRef.current.targetX = x;
          playerRef.current.targetY = y;
        }
      }
    }
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tileSize = 40;
    const offsetX = (canvas.width - level.grid[0].length * tileSize) / 2;
    const offsetY = (canvas.height - level.grid.length * tileSize) / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Deep space background - simple solid fill or flat rects
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    for (let y = 0; y < level.grid.length; y++) {
      for (let x = 0; x < level.grid[y].length; x++) {
        const cell = level.grid[y][x];
        const screenX = offsetX + x * tileSize;
        const screenY = offsetY + y * tileSize;

        if (cell === 1) { // Wall - Pixelated block
          ctx.fillStyle = '#1a1a3a';
          ctx.fillRect(screenX, screenY, tileSize, tileSize);
          
          // Pixelated border
          ctx.strokeStyle = '#00d2ff';
          ctx.lineWidth = 2;
          ctx.strokeRect(screenX + 2, screenY + 2, tileSize - 4, tileSize - 4);
          
          // Inner pixel detail
          ctx.fillStyle = '#00d2ff';
          ctx.fillRect(screenX + 6, screenY + 6, 4, 4);
        } else if (cell === 2) { // Start
          ctx.fillStyle = 'rgba(0, 210, 255, 0.1)';
          ctx.fillRect(screenX + 4, screenY + 4, tileSize - 8, tileSize - 8);
        } else if (cell === 3) { // End - Pixelated keyhole or orb
          ctx.fillStyle = '#fff01f';
          ctx.fillRect(screenX + 10, screenY + 10, tileSize - 20, tileSize - 20);
          ctx.strokeStyle = '#fff01f';
          ctx.strokeRect(screenX + 6, screenY + 6, tileSize - 12, tileSize - 12);
        } else if (cell === 4) { // Static Spike
          drawPixelSpike(ctx, screenX, screenY, tileSize, '#ff3131');
        }
      }
    }

    // Draw hazards
    hazardsRef.current.forEach(h => {
      const screenX = offsetX + h.currentX * tileSize;
      const screenY = offsetY + h.currentY * tileSize;
      if (h.type === 'moving') {
        ctx.fillStyle = '#ff3131';
        // Blocky diamond
        ctx.fillRect(screenX + 12, screenY + 12, 16, 16);
        ctx.fillRect(screenX + 18, screenY + 6, 4, 28);
        ctx.fillRect(screenX + 6, screenY + 18, 28, 4);
      } else if (h.type === 'timed' && h.state === 1) {
        drawPixelSpike(ctx, screenX, screenY, tileSize, '#ff3131');
      }
    });

    // Draw player - Ultra-simplified pixel silhouette
    const pX = offsetX + playerRef.current.x * tileSize;
    const pY = offsetY + playerRef.current.y * tileSize;
    const isFlashing = playerRef.current.hitFlash > 0 && Math.floor(Date.now() / 50) % 2 === 0;

    if (!isFlashing) {
      ctx.fillStyle = character.color;
      
      const pxSize = 4; // Pixel size for the sprite
      const centerX = pX + tileSize / 2;
      const centerY = pY + tileSize / 2;

      // Draw a simple 8x8 pixel-art look character
      // Body (6x6 pixels)
      ctx.fillRect(centerX - 12, centerY - 12, 24, 24);
      
      // Eyes/Detail (Accent)
      ctx.fillStyle = character.accent;
      ctx.fillRect(centerX - 8, centerY - 4, 4, 4);
      ctx.fillRect(centerX + 4, centerY - 4, 4, 4);
      
      // Secondary color detail usually bottom
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(centerX - 12, centerY + 8, 24, 4);
    }
  };

  /**
   * Note on Gameplay Fairness:
   * Every level is processed through the 'ensureSolvability' logic in constants.ts.
   * This logic uses a BFS traversal to verify a clear path exists from Start to Exit,
   * avoiding both walls and static traps. If a blocked layout is detected, the 
   * system automatically "drills" a path by clearing obstacles until solvable.
   */

  const drawPixelSpike = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) => {
    ctx.fillStyle = color;
    // Layered blocks for a pixelated spike look
    ctx.fillRect(x + size/2 - 2, y + 6, 4, 4);
    ctx.fillRect(x + size/2 - 6, y + 10, 12, 4);
    ctx.fillRect(x + size/2 - 10, y + 14, 20, 4);
    ctx.fillRect(x + size/2 - 14, y + 18, 28, 16);
  };

  useEffect(() => {
    let lastTime = 0;
    const animate = (time: number) => {
      if (!lastTime) lastTime = time;
      const dt = time - lastTime;
      lastTime = time;

      if (!isPaused) {
        updateHazards(dt);
        updatePlayer(dt);
      }
      draw();
      requestRef.current = requestAnimationFrame(animate);
    };
    requestRef.current = requestAnimationFrame(animate);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [isPaused, level, character]);

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="arcade-border bg-black neon-glow-blue"
      />
    </div>
  );
};
