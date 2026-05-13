import { DuckType } from '../types';

export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 800;

export const DUCK_CONFIG = {
  [DuckType.MALLARD]: {
    width: 60,
    height: 45,
    speedRange: [3, 5],
    points: 500,
    color: '#2d5a27', // Greenish
  },
  [DuckType.TEAL]: {
    width: 50,
    height: 35,
    speedRange: [6, 9],
    points: 1000,
    color: '#3498db', // Blueish
  },
  [DuckType.GOLDEN]: {
    width: 45,
    height: 35,
    speedRange: [10, 14],
    points: 5000,
    color: '#f1c40f', // Golden
  },
  [DuckType.DRONE]: {
    width: 70,
    height: 30,
    speedRange: [4, 7],
    points: 2000,
    color: '#e74c3c', // Tactical Red
  },
};

export const GRAVITY = 0.5;
export const MAX_AMMO = 10;
export const ROUND_LIMIT = 10;
