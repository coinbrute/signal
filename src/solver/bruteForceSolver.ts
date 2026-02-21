import { Board } from "../core/gridModel";
import { computeSignals, placeTransmitters, Position } from "../core/signalEngine";

type SolverConstraint = {
  x: number;
  y: number;
  expectedSignalCount: number;
};

function normalizePositions(positions: Position[]): Position[] {
  return [...positions].sort((a, b) => {
    if (a.y === b.y) {
      return a.x - b.x;
    }
    return a.y - b.y;
  });
}

function keyForSolution(solution: Position[]): string {
  return normalizePositions(solution)
    .map((position) => `${position.x},${position.y}`)
    .join("|");
}

function collectConstraints(board: Board): SolverConstraint[] {
  return board.tiles
    .filter((tile) => tile.state === "revealed")
    .map((tile) => ({
      x: tile.x,
      y: tile.y,
      expectedSignalCount: tile.signalCount
    }));
}

function isCandidateTile(board: Board, x: number, y: number): boolean {
  const tile = board.tiles[y * board.width + x];
  return tile.state === "hidden" && !tile.isBlocker;
}

function isFixedTransmitterTile(board: Board, x: number, y: number): boolean {
  const tile = board.tiles[y * board.width + x];
  return tile.state === "flagged" && !tile.isBlocker;
}

function validateConstraintBoard(board: Board): boolean {
  for (const tile of board.tiles) {
    if (tile.state === "revealed" && tile.isBlocker) {
      return false;
    }
    if (tile.state === "flagged" && tile.isBlocker) {
      return false;
    }
  }
  return true;
}

function constraintsSatisfied(board: Board, constraints: SolverConstraint[]): boolean {
  for (const constraint of constraints) {
    const tile = board.tiles[constraint.y * board.width + constraint.x];
    if (tile.signalCount !== constraint.expectedSignalCount) {
      return false;
    }
  }
  return true;
}

function searchSolutions(board: Board, maxSolutions: number): Position[][] {
  if (!validateConstraintBoard(board)) {
    return [];
  }

  const constraints = collectConstraints(board);
  const fixedTransmitters: Position[] = [];
  const candidateTiles: Position[] = [];
  const solutions: Position[][] = [];
  const seen = new Set<string>();
  const selected: Position[] = [];

  for (let y = 0; y < board.height; y += 1) {
    for (let x = 0; x < board.width; x += 1) {
      if (isFixedTransmitterTile(board, x, y)) {
        fixedTransmitters.push({ x, y });
      } else if (isCandidateTile(board, x, y)) {
        candidateTiles.push({ x, y });
      }
    }
  }

  function evaluateSelection(): void {
    const transmitters = normalizePositions([...fixedTransmitters, ...selected]);
    const simulatedBoard = computeSignals(placeTransmitters(board, transmitters));
    if (!constraintsSatisfied(simulatedBoard, constraints)) {
      return;
    }

    const key = keyForSolution(transmitters);
    if (seen.has(key)) {
      return;
    }

    seen.add(key);
    solutions.push(transmitters);
  }

  function backtrack(index: number): void {
    if (solutions.length >= maxSolutions) {
      return;
    }

    if (index >= candidateTiles.length) {
      evaluateSelection();
      return;
    }

    backtrack(index + 1);

    if (solutions.length >= maxSolutions) {
      return;
    }

    selected.push(candidateTiles[index]);
    backtrack(index + 1);
    selected.pop();
  }

  backtrack(0);

  return solutions.sort((a, b) => keyForSolution(a).localeCompare(keyForSolution(b)));
}

export function solveBoard(board: Board): Position[][] {
  return searchSolutions(board, Number.POSITIVE_INFINITY);
}

export function hasUniqueSolution(board: Board): boolean {
  return searchSolutions(board, 2).length === 1;
}
