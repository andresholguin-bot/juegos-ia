import { Character, LevelConfig, HazardConfig } from './types';

export const CHARACTERS: Character[] = [
  {
    id: 'dash',
    name: 'Cobalt Streak',
    color: '#00D2FF',
    accent: '#FFFFFF',
    description: 'A hyper-fast runner from a blue planet. Blink and you miss him!',
    archetype: 'speed'
  },
  {
    id: 'aura',
    name: 'Solar Fist',
    color: '#FFF01F',
    accent: '#FF9900',
    description: 'A blonde warrior with an explosive aura. Power is his life!',
    archetype: 'power'
  },
  {
    id: 'prince',
    name: 'Cyber Prince',
    color: '#FF00FF',
    accent: '#FFFFFF',
    description: 'An elite knight of the neon dimension. Precision is everything.',
    archetype: 'royal'
  },
  {
    id: 'fluff',
    name: 'Magma Glide',
    color: '#FF3131',
    accent: '#000000',
    description: 'A crimson glider who takes the toughest routes with ease.',
    archetype: 'flying'
  }
];

// Grid Legends:
// 0: Path (P)
// 1: Wall (W)
// 2: Start (S)
// 3: End (E)
// 4: Static Trap (T)
const W = 1;
const P = 0;
const S = 2;
const E = 3;
const T = 4;

/**
 * Validates that a level is solvable using BFS.
 * Checks if there is a path from 'S' (2) to 'E' (3) avoiding walls (1) and traps (4).
 */
export function isLevelSolvable(grid: number[][]): boolean {
  const rows = grid.length;
  const cols = grid[0].length;
  
  let start = { x: -1, y: -1 };
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (grid[y][x] === 2) start = { x, y };
    }
  }

  if (start.x === -1) return false;

  const queue: { x: number, y: number }[] = [start];
  const visited = new Set<string>();
  visited.add(`${start.x},${start.y}`);

  const directions = [
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 },
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 }
  ];

  while (queue.length > 0) {
    const { x, y } = queue.shift()!;
    if (grid[y][x] === 3) return true;

    for (const { dx, dy } of directions) {
      const nx = x + dx;
      const ny = y + dy;
      const key = `${nx},${ny}`;

      if (ny >= 0 && ny < rows && nx >= 0 && nx < cols && 
          grid[ny][nx] !== 1 && grid[ny][nx] !== 4 && !visited.has(key)) {
        visited.add(key);
        queue.push({ x: nx, y: ny });
      }
    }
  }

  return false;
}

/**
 * Automatically adjusts a level to ensure it is solvable.
 * If no path exists, it "drills" a path from start to end by removing obstacles.
 */
export function ensureSolvability(level: LevelConfig): LevelConfig {
  if (isLevelSolvable(level.grid)) return level;

  console.warn(`Level ${level.id} is unsolvable. Applying automatic repair...`);

  const grid = level.grid.map(row => [...row]);
  const rows = grid.length;
  const cols = grid[0].length;
  
  let start = { x: -1, y: -1 };
  let end = { x: -1, y: -1 };
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (grid[y][x] === 2) start = { x, y };
      if (grid[y][x] === 3) end = { x, y };
    }
  }

  // Path "drilling" - use BFS to find the shortest path ignoring obstacles
  const queue: { x: number, y: number, path: {x: number, y: number}[] }[] = [{ ...start, path: [] }];
  const visited = new Set<string>();
  visited.add(`${start.x},${start.y}`);

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current.x === end.x && current.y === end.y) {
      // Repair the path: convert all non-start/end cells to Path (0)
      current.path.forEach(p => {
        if (grid[p.y][p.x] !== 2 && grid[p.y][p.x] !== 3) {
          grid[p.y][p.x] = P;
        }
      });
      break;
    }

    const directions = [{dx:0,dy:1}, {dx:0,dy:-1}, {dx:1,dy:0}, {dx:-1,dy:0}];
    for (const d of directions) {
      const nx = current.x + d.dx;
      const ny = current.y + d.dy;
      const key = `${nx},${ny}`;
      if (ny >= 0 && ny < rows && nx >= 0 && nx < cols && !visited.has(key)) {
        visited.add(key);
        queue.push({ x: nx, y: ny, path: [...current.path, {x: nx, y: ny}] });
      }
    }
  }

  return { ...level, grid };
}

const RAW_LEVELS: LevelConfig[] = [
  // --- EASY (1-4) ---
  {
    id: 1,
    name: "Pixel Passage",
    grid: [
      [W, W, W, W, W, W, W, W, W, W],
      [W, S, P, P, W, P, P, P, E, W],
      [W, W, W, P, W, P, W, W, W, W],
      [W, P, P, P, P, P, P, P, P, W],
      [W, P, W, W, W, W, W, W, P, W],
      [W, P, P, P, P, P, P, P, P, W],
      [W, W, W, W, W, W, W, W, W, W],
    ],
    hazards: []
  },
  {
    id: 2,
    name: "Spike Alley",
    grid: [
      [W, W, W, W, W, W, W, W, W, W],
      [W, S, P, P, P, P, P, P, E, W],
      [W, T, T, T, P, W, W, P, W, W],
      [W, P, P, P, P, P, W, P, P, W],
      [W, P, W, W, W, T, T, T, P, W],
      [W, P, P, P, P, P, P, P, P, W],
      [W, W, W, W, W, W, W, W, W, W],
    ],
    hazards: []
  },
  {
    id: 3,
    name: "Neon Corridor",
    grid: [
      [W, W, W, W, W, W, W, W, W, W],
      [W, S, P, W, E, P, P, P, P, W],
      [W, P, P, W, P, W, W, W, P, W],
      [W, P, P, W, P, W, P, P, P, W],
      [W, P, P, P, P, W, P, W, W, W],
      [W, P, P, P, P, P, P, P, P, W],
      [W, W, W, W, W, W, W, W, W, W],
    ],
    hazards: [
      { type: 'moving', x: 2, y: 5, path: [{x: 2, y: 5}, {x: 8, y: 5}], speed: 1.5 }
    ]
  },
  {
    id: 4,
    name: "Hazardous Path",
    grid: [
      [W, W, W, W, W, W, W, W, W, W],
      [W, S, P, P, P, P, P, P, E, W],
      [W, P, W, W, P, W, W, W, T, W],
      [W, P, P, T, P, P, P, P, P, W],
      [W, T, P, W, W, W, P, W, P, W],
      [W, P, P, P, P, P, P, P, P, W],
      [W, W, W, W, W, W, W, W, W, W],
    ],
    hazards: [
       { type: 'timed', x: 3, y: 3, interval: 2000 }
    ]
  },
  // --- MEDIUM (5-8) ---
  {
    id: 5,
    name: "Circuit Breaker",
    grid: [
      [W, W, W, W, W, W, W, W, W, W, W, W],
      [W, S, P, P, W, P, P, P, P, W, E, W],
      [W, P, W, P, W, P, W, W, P, W, P, W],
      [W, P, W, P, P, P, T, P, P, P, P, W],
      [W, P, W, W, W, W, W, W, W, W, P, W],
      [W, P, P, P, P, T, P, T, P, P, P, W],
      [W, W, W, W, W, W, W, W, W, W, W, W],
    ],
    hazards: [
      { type: 'moving', x: 2, y: 5, path: [{x: 2, y: 5}, {x: 10, y: 5}], speed: 2 }
    ]
  },
  {
    id: 6,
    name: "The Vault",
    grid: [
      [W, W, W, W, W, W, W, W, W, W, W, W],
      [W, S, P, P, T, P, T, P, P, P, E, W],
      [W, P, W, W, W, W, W, W, W, W, P, W],
      [W, P, W, P, T, P, P, P, T, W, P, W],
      [W, P, W, P, W, W, W, W, P, W, P, W],
      [W, P, P, P, P, P, P, P, P, P, P, W],
      [W, W, W, W, W, W, W, W, W, W, W, W],
    ],
    hazards: [
        { type: 'timed', x: 4, y: 1, interval: 1500 },
        { type: 'timed', x: 8, y: 3, interval: 1500 }
    ]
  },
  {
    id: 7,
    name: "Grid Locked",
    grid: [
      [W, W, W, W, W, W, W, W, W, W, W, W],
      [W, S, P, P, P, P, P, P, P, P, P, W],
      [W, P, W, W, P, W, W, P, W, W, P, W],
      [W, P, W, E, P, P, P, P, P, W, P, W],
      [W, P, W, W, P, W, W, P, W, W, P, W],
      [W, P, P, P, T, P, T, P, P, P, P, W],
      [W, W, W, W, W, W, W, W, W, W, W, W],
    ],
    hazards: [
      { type: 'moving', x: 2, y: 1, path: [{x: 2, y: 1}, {x: 10, y: 1}], speed: 2.5 },
      { type: 'moving', x: 10, y: 5, path: [{x: 10, y: 5}, {x: 2, y: 5}], speed: 2.5 }
    ]
  },
  {
    id: 8,
    name: "Data Stream",
    grid: [
      [W, W, W, W, W, W, W, W, W, W, W, W],
      [W, S, P, W, P, P, P, W, P, P, E, W],
      [W, P, P, W, P, W, P, W, P, W, P, W],
      [W, W, P, P, P, W, P, P, P, W, P, W],
      [W, P, P, W, W, W, W, W, P, P, P, W],
      [W, P, W, W, T, W, T, W, T, W, P, W],
      [W, W, W, W, W, W, W, W, W, W, W, W],
    ],
    hazards: [
       { type: 'timed', x: 4, y: 5, interval: 1500 },
       { type: 'timed', x: 6, y: 5, interval: 1500 },
       { type: 'timed', x: 8, y: 5, interval: 1500 }
    ]
  },
  // --- HARD (9-10) ---
  {
    id: 9,
    name: "Master Labyrinth",
    grid: [
      [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
      [W, S, P, W, P, P, P, W, P, P, P, W, P, P, W],
      [W, W, P, W, P, W, P, W, P, W, P, W, P, W, W],
      [W, P, P, P, P, W, P, P, P, W, P, P, P, P, W],
      [W, P, W, W, W, W, W, W, W, W, W, W, W, P, W],
      [W, P, P, P, T, P, T, P, T, P, T, P, P, P, W],
      [W, W, W, W, W, W, W, W, W, W, W, W, W, P, W],
      [W, P, P, P, P, P, P, P, T, P, P, P, P, P, W],
      [W, P, W, W, W, W, W, W, W, W, W, W, W, W, W],
      [W, P, P, P, P, P, P, P, P, P, T, P, P, E, W],
      [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
    ],
    hazards: [
      { type: 'moving', x: 1, y: 3, path: [{x: 1, y: 3}, {x: 13, y: 3}], speed: 4 },
      { type: 'moving', x: 13, y: 7, path: [{x: 13, y: 7}, {x: 1, y: 7}], speed: 4 }
    ]
  },
  {
    id: 10,
    name: "The Core",
    grid: [
      [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
      [W, S, T, T, T, T, T, P, P, P, P, P, P, P, W],
      [W, P, W, W, W, W, W, W, W, W, W, W, W, P, W],
      [W, P, W, E, P, P, P, P, P, P, P, P, W, P, W],
      [W, P, W, P, W, W, W, W, W, W, W, P, W, P, W],
      [W, P, W, P, P, P, P, T, P, P, W, P, W, P, W],
      [W, P, W, W, W, T, W, W, W, P, W, P, W, P, W],
      [W, P, P, P, P, P, P, P, P, P, P, P, P, P, W],
      [W, W, W, W, W, W, W, W, W, W, W, W, W, W, W],
    ],
    hazards: [
      { type: 'moving', x: 5, y: 5, path: [{x: 5, y: 5}, {x: 10, y: 5}], speed: 5 },
      { type: 'moving', x: 13, y: 1, path: [{x: 13, y: 1}, {x: 13, y: 7}], speed: 5 },
      { type: 'moving', x: 1, y: 1, path: [{x: 1, y: 1}, {x: 1, y: 7}], speed: 5 }
    ]
  }
];

// Final levels, verified and repaired if necessary
export const LEVELS: LevelConfig[] = RAW_LEVELS.map(l => ensureSolvability(l));
