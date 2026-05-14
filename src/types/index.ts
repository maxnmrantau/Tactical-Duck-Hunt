export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export enum DuckType {
  MALLARD = 'MALLARD',
  TEAL = 'TEAL',
  GOLDEN = 'GOLDEN',
  DRONE = 'DRONE',
}

export interface Duck {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  velocityX: number;
  velocityY: number;
  type: DuckType;
  isHit: boolean;
  isEscaped: boolean;
  fallSpeed: number;
  frame: number;
  direction: 1 | -1;
  points: number;
  scale: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export interface GameStats {
  score: number;
  round: number;
  ducksHit: number;
  ducksMissed: number;
  ammo: number;
  maxAmmo: number;
  slowMoActive: boolean;
  slowMoTime: number;
  level: number;
}
