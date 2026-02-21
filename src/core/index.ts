export {
  createGameState,
  getCell,
  isWinConditionMet,
  recomputeSignalLines,
  revealTile,
  toggleFlag
} from "./gridEngine";

export type { CellState, Coord, GameConfig, GameState, GameStatus, GridSize, RevealResult } from "./types";

export { createEmptyBoard, getTile, setTile } from "./gridModel";
export type { Board, DirectionalContributions, Tile, TileState } from "./gridModel";

export { computeSignals, placeTransmitters } from "./signalEngine";
export type { Position } from "./signalEngine";

export { checkWin, flagTile, revealTile as revealBoardTile } from "./gameLogic";
export type { RevealTileResult } from "./gameLogic";

export { createSeededRng, normalizeSeed } from "./rng";
export type { RandomSource } from "./rng";
