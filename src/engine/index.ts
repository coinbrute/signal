export {
  createGameState,
  getCell,
  isWinConditionMet,
  recomputeSignalLines,
  revealTile,
  toggleFlag
} from "./gridEngine";

export type { CellState, Coord, GameConfig, GameState, GameStatus, GridSize, RevealResult } from "./types";
