import { CellState, Coord, GameConfig, GameState, GridSize, RevealResult } from "./types";

const DIRECTIONS: ReadonlyArray<Coord> = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 }
];

function createCell(): CellState {
  return {
    blocked: false,
    transmitter: false,
    revealed: false,
    flagged: false,
    signalLines: 0
  };
}

function encodeCoord(coord: Coord): string {
  return `${coord.x},${coord.y}`;
}

function isInBounds(size: GridSize, coord: Coord): boolean {
  return coord.x >= 0 && coord.x < size.width && coord.y >= 0 && coord.y < size.height;
}

function assertInBounds(size: GridSize, coord: Coord): void {
  if (!isInBounds(size, coord)) {
    throw new RangeError(`Coordinate out of bounds: (${coord.x}, ${coord.y})`);
  }
}

function validateBoardSize(size: GridSize): void {
  const { width, height } = size;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error(`Invalid board size: width=${width}, height=${height}`);
  }
}

function getCellAt(state: GameState, coord: Coord): CellState {
  return state.grid[coord.y][coord.x];
}

function markUniqueCoordinates(
  size: GridSize,
  coordinates: Coord[],
  markFn: (coord: Coord) => void,
  duplicateErrorPrefix: string
): void {
  const seen = new Set<string>();
  for (const coord of coordinates) {
    assertInBounds(size, coord);
    const key = encodeCoord(coord);
    if (seen.has(key)) {
      throw new Error(`${duplicateErrorPrefix}: (${coord.x}, ${coord.y})`);
    }
    seen.add(key);
    markFn(coord);
  }
}

function createEmptyGrid(size: GridSize): CellState[][] {
  return Array.from({ length: size.height }, () =>
    Array.from({ length: size.width }, () => createCell())
  );
}

export function createGameState(config: GameConfig): GameState {
  validateBoardSize(config.size);
  const grid = createEmptyGrid(config.size);

  const state: GameState = {
    size: config.size,
    grid,
    hiddenTransmitterCount: config.transmitters.length,
    flaggedCount: 0,
    status: "in-progress"
  };

  markUniqueCoordinates(
    config.size,
    config.blockers ?? [],
    (coord) => {
      getCellAt(state, coord).blocked = true;
    },
    "Duplicate blocker"
  );

  markUniqueCoordinates(
    config.size,
    config.transmitters,
    (coord) => {
      const cell = getCellAt(state, coord);
      if (cell.blocked) {
        throw new Error(`Transmitter cannot overlap blocker: (${coord.x}, ${coord.y})`);
      }
      cell.transmitter = true;
    },
    "Duplicate transmitter"
  );

  recomputeSignalLines(state);
  return state;
}

export function recomputeSignalLines(state: GameState): void {
  for (const row of state.grid) {
    for (const cell of row) {
      cell.signalLines = 0;
    }
  }

  for (let y = 0; y < state.size.height; y += 1) {
    for (let x = 0; x < state.size.width; x += 1) {
      if (!state.grid[y][x].transmitter) {
        continue;
      }

      for (const direction of DIRECTIONS) {
        let ray = { x: x + direction.x, y: y + direction.y };
        while (isInBounds(state.size, ray)) {
          const rayCell = getCellAt(state, ray);
          if (rayCell.blocked) {
            break;
          }
          rayCell.signalLines += 1;
          ray = { x: ray.x + direction.x, y: ray.y + direction.y };
        }
      }
    }
  }
}

export function getCell(state: GameState, coord: Coord): CellState {
  assertInBounds(state.size, coord);
  return getCellAt(state, coord);
}

export function isWinConditionMet(state: GameState): boolean {
  if (state.hiddenTransmitterCount === 0) {
    return true;
  }

  let correctlyFlagged = 0;

  for (const row of state.grid) {
    for (const cell of row) {
      if (!cell.flagged) {
        continue;
      }
      if (!cell.transmitter) {
        return false;
      }
      correctlyFlagged += 1;
    }
  }

  return correctlyFlagged === state.hiddenTransmitterCount;
}

function updateStatusAfterFlagChange(state: GameState): void {
  if (isWinConditionMet(state)) {
    state.status = "won";
  }
}

export function revealTile(state: GameState, coord: Coord): RevealResult {
  assertInBounds(state.size, coord);

  if (state.status !== "in-progress") {
    return { type: "ignored", reason: "outcome-set" };
  }

  const cell = getCellAt(state, coord);
  if (cell.blocked) {
    return { type: "ignored", reason: "blocked" };
  }
  if (cell.revealed) {
    return { type: "ignored", reason: "revealed" };
  }
  if (cell.flagged) {
    return { type: "ignored", reason: "flagged" };
  }

  cell.revealed = true;
  if (cell.transmitter) {
    state.status = "lost";
    return { type: "triggered" };
  }

  return { type: "safe", signalLines: cell.signalLines };
}

export function toggleFlag(state: GameState, coord: Coord): boolean {
  assertInBounds(state.size, coord);

  if (state.status !== "in-progress") {
    return false;
  }

  const cell = getCellAt(state, coord);
  if (cell.blocked || cell.revealed) {
    return false;
  }

  cell.flagged = !cell.flagged;
  state.flaggedCount += cell.flagged ? 1 : -1;
  updateStatusAfterFlagChange(state);
  return cell.flagged;
}
