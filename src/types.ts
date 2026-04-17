/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameScreen = 'MENU' | 'CHARACTER_SELECT' | 'PLAYING' | 'PAUSED' | 'LEVEL_COMPLETE' | 'GAME_OVER' | 'FINAL_SUMMARY';

export interface Character {
  id: string;
  name: string;
  color: string;
  accent: string;
  description: string;
  archetype: 'speed' | 'power' | 'royal' | 'flying';
}

export interface LevelConfig {
  id: number;
  name: string;
  grid: number[][]; // 0: path, 1: wall, 2: start, 3: end, 4: static trap
  hazards: HazardConfig[];
  timeLimit?: number;
}

export interface HazardConfig {
  type: 'moving' | 'timed';
  x: number;
  y: number;
  path?: { x: number; y: number }[];
  interval?: number;
  speed?: number;
}

export interface GameState {
  screen: GameScreen;
  level: number;
  lives: number;
  totalScore: number;
  levelScore: number;
  selectedCharacter: Character | null;
  currentTime: number;
  startTime: number;
}
