export type TileState = "hidden" | "revealed" | "flagged";

export interface DirectionalContributions {
  n: number;
  s: number;
  e: number;
  w: number;
}

export interface Tile {
  x: number;
  y: number;
  hasTransmitter: boolean;
  isBlocker: boolean;
  signalCount: number;
  contrib: DirectionalContributions;
  state: TileState;
}

export interface Board {
  width: number;
  height: number;
  status: "in-progress" | "won" | "lost";
  tiles: Tile[];
}

function toIndex(board: Board, x: number, y: number): number {
  return y * board.width + x;
}

function assertValidDimensions(width: number, height: number): void {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error(`Invalid board dimensions: width=${width}, height=${height}`);
  }
}

function assertInBounds(board: Board, x: number, y: number): void {
  if (x < 0 || y < 0 || x >= board.width || y >= board.height) {
    throw new RangeError(`Coordinates out of bounds: (${x}, ${y})`);
  }
}

function emptyContributions(): DirectionalContributions {
  return {
    n: 0,
    s: 0,
    e: 0,
    w: 0
  };
}

export function createEmptyBoard(width: number, height: number): Board {
  assertValidDimensions(width, height);

  const tiles: Tile[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      tiles.push({
        x,
        y,
        hasTransmitter: false,
        isBlocker: false,
        signalCount: 0,
        contrib: emptyContributions(),
        state: "hidden"
      });
    }
  }

  return {
    width,
    height,
    status: "in-progress",
    tiles
  };
}

export function getTile(board: Board, x: number, y: number): Tile {
  assertInBounds(board, x, y);
  return board.tiles[toIndex(board, x, y)];
}

export function setTile(board: Board, tile: Tile): Board {
  assertInBounds(board, tile.x, tile.y);

  const nextTiles = [...board.tiles];
  nextTiles[toIndex(board, tile.x, tile.y)] = tile;

  return {
    ...board,
    tiles: nextTiles
  };
}
