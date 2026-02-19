import { Board, Tile } from "./gridModel";

export interface Position {
  x: number;
  y: number;
}

const DIRECTIONS: ReadonlyArray<Position> = [
  { x: 0, y: -1 },
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 }
];

function toIndex(board: Board, x: number, y: number): number {
  return y * board.width + x;
}

function isInBounds(board: Board, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < board.width && y < board.height;
}

function assertInBounds(board: Board, x: number, y: number): void {
  if (!isInBounds(board, x, y)) {
    throw new RangeError(`Coordinates out of bounds: (${x}, ${y})`);
  }
}

function cloneTiles(board: Board): Tile[] {
  return board.tiles.map((tile) => ({ ...tile }));
}

export function placeTransmitters(board: Board, positions: Position[]): Board {
  const nextTiles = cloneTiles(board).map((tile) => ({
    ...tile,
    hasTransmitter: false
  }));

  for (const position of positions) {
    assertInBounds(board, position.x, position.y);
    nextTiles[toIndex(board, position.x, position.y)].hasTransmitter = true;
  }

  return {
    ...board,
    tiles: nextTiles
  };
}

export function computeSignals(board: Board): Board {
  const nextTiles = cloneTiles(board).map((tile) => ({
    ...tile,
    signalCount: 0
  }));

  const nextBoard: Board = {
    ...board,
    tiles: nextTiles
  };

  for (let y = 0; y < board.height; y += 1) {
    for (let x = 0; x < board.width; x += 1) {
      const sourceTile = nextTiles[toIndex(board, x, y)];
      if (!sourceTile.hasTransmitter) {
        continue;
      }

      for (const direction of DIRECTIONS) {
        let rayX = x + direction.x;
        let rayY = y + direction.y;

        while (isInBounds(nextBoard, rayX, rayY)) {
          const rayTile = nextTiles[toIndex(nextBoard, rayX, rayY)];
          if (rayTile.isBlocker) {
            break;
          }

          rayTile.signalCount += 1;
          rayX += direction.x;
          rayY += direction.y;
        }
      }
    }
  }

  return nextBoard;
}
