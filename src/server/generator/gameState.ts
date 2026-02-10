declare global {
  var canvasX: number;
}

globalThis.canvasX = 512;


import { Level } from './level';
import { generatePaths } from './generator';


export type BoxState = {
  x: number;
  y: number;
};
export type SerializedState = {
  player: { x: number; y: number; };
  boxes: { x: number; y: number }[];
};
export type GoalState = {
  x: number;
  y: number;
};

export type GameState = {
  width: number;
  height: number;
  tiles: number[][];
  player: { x: number; y: number; };
  boxes: BoxState[];
  goals: GoalState[];
  tick: number;
  lastValidState?: SerializedState;
};

/**
 * Generate a full Sokoban game state
 */
export function generateGameState(width: number, height: number, numBoxes: number): GameState {
  const level = new Level(width, height, numBoxes);
  generatePaths(level);

  // Build tile array: 1 for wall, 0 for empty
  const tiles: number[][] = [];
  for (let y = 0; y < level.height; y++) {
    tiles[y] = [];
    for (let x = 0; x < level.width; x++) {
      tiles[y]![x] = level!.nodes[x]![y]!.wall ? 1 : 0;
    }
  }

  return {
    width: level.width,
    height: level.height,
    tiles,
    player: {
      x: level.playerX,
      y: level.playerY
    },
    boxes: level.boxes.map((b: { x: any; y: any; }) => ({ x: b.x, y: b.y })),
    goals: level.buttons.map((b: { x: any; y: any; }) => ({ x: b.x, y: b.y })),
    tick: 0,
  };
}
