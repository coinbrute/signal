import { Board } from "../core/gridModel";
import { Position } from "../core/signalEngine";

type SolverConstraint = {
  x: number;
  y: number;
  expectedSignalCount: number;
};

type CandidateContribution = {
  position: Position;
  constraintIndexes: number[];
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

function toIndex(board: Board, x: number, y: number): number {
  return y * board.width + x;
}

function isCandidateTile(board: Board, x: number, y: number): boolean {
  const tile = board.tiles[toIndex(board, x, y)];
  return tile.state === "hidden" && !tile.isBlocker;
}

function isFixedTransmitterTile(board: Board, x: number, y: number): boolean {
  const tile = board.tiles[toIndex(board, x, y)];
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

function isPathClear(
  board: Board,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number
): boolean {
  if (fromX === toX) {
    const step = toY > fromY ? 1 : -1;
    for (let y = fromY + step; y !== toY; y += step) {
      if (board.tiles[toIndex(board, fromX, y)].isBlocker) {
        return false;
      }
    }
    return true;
  }

  if (fromY === toY) {
    const step = toX > fromX ? 1 : -1;
    for (let x = fromX + step; x !== toX; x += step) {
      if (board.tiles[toIndex(board, x, fromY)].isBlocker) {
        return false;
      }
    }
    return true;
  }

  return false;
}

function transmitterContributes(board: Board, transmitter: Position, constraint: SolverConstraint): boolean {
  if (transmitter.x === constraint.x && transmitter.y === constraint.y) {
    return false;
  }

  if (transmitter.x !== constraint.x && transmitter.y !== constraint.y) {
    return false;
  }

  return isPathClear(board, transmitter.x, transmitter.y, constraint.x, constraint.y);
}

function buildCandidateContributions(
  board: Board,
  candidates: Position[],
  constraints: SolverConstraint[]
): CandidateContribution[] {
  const contributions = candidates.map((position) => {
    const constraintIndexes: number[] = [];

    for (let index = 0; index < constraints.length; index += 1) {
      if (transmitterContributes(board, position, constraints[index])) {
        constraintIndexes.push(index);
      }
    }

    return {
      position,
      constraintIndexes
    };
  });

  // High-impact candidates first improves pruning depth on hard branches.
  contributions.sort((a, b) => {
    if (b.constraintIndexes.length !== a.constraintIndexes.length) {
      return b.constraintIndexes.length - a.constraintIndexes.length;
    }
    if (a.position.y === b.position.y) {
      return a.position.x - b.position.x;
    }
    return a.position.y - b.position.y;
  });

  return contributions;
}

function buildRemainingPotential(
  contributions: CandidateContribution[],
  constraintCount: number
): number[][] {
  const remainingPotential: number[][] = Array.from({ length: contributions.length + 1 }, () =>
    Array.from({ length: constraintCount }, () => 0)
  );

  for (let index = contributions.length - 1; index >= 0; index -= 1) {
    const nextCounts = remainingPotential[index + 1];
    const currentCounts = remainingPotential[index];

    for (let constraintIndex = 0; constraintIndex < constraintCount; constraintIndex += 1) {
      currentCounts[constraintIndex] = nextCounts[constraintIndex];
    }

    for (const constraintIndex of contributions[index].constraintIndexes) {
      currentCounts[constraintIndex] += 1;
    }
  }

  return remainingPotential;
}

function searchSolutions(board: Board, maxSolutions: number): Position[][] {
  if (!validateConstraintBoard(board)) {
    return [];
  }

  const constraints = collectConstraints(board);
  const fixedTransmitters: Position[] = [];
  const candidateTiles: Position[] = [];

  for (let y = 0; y < board.height; y += 1) {
    for (let x = 0; x < board.width; x += 1) {
      if (isFixedTransmitterTile(board, x, y)) {
        fixedTransmitters.push({ x, y });
      } else if (isCandidateTile(board, x, y)) {
        candidateTiles.push({ x, y });
      }
    }
  }

  const contributions = buildCandidateContributions(board, candidateTiles, constraints);
  const remainingPotential = buildRemainingPotential(contributions, constraints.length);
  const expectedCounts = constraints.map((constraint) => constraint.expectedSignalCount);
  const currentCounts = Array.from({ length: constraints.length }, () => 0);
  const selected: Position[] = [];

  for (const transmitter of fixedTransmitters) {
    for (let index = 0; index < constraints.length; index += 1) {
      if (transmitterContributes(board, transmitter, constraints[index])) {
        currentCounts[index] += 1;
      }
    }
  }

  for (let index = 0; index < constraints.length; index += 1) {
    if (currentCounts[index] > expectedCounts[index]) {
      return [];
    }
  }

  function constraintsCanStillBeMet(index: number): boolean {
    for (let constraintIndex = 0; constraintIndex < constraints.length; constraintIndex += 1) {
      const observedCount = currentCounts[constraintIndex];
      const expectedCount = expectedCounts[constraintIndex];
      if (observedCount > expectedCount) {
        return false;
      }

      const potentialRemaining = remainingPotential[index][constraintIndex];
      if (observedCount + potentialRemaining < expectedCount) {
        return false;
      }
    }

    return true;
  }

  function allConstraintsMet(): boolean {
    for (let index = 0; index < constraints.length; index += 1) {
      if (currentCounts[index] !== expectedCounts[index]) {
        return false;
      }
    }
    return true;
  }

  const solutions: Position[][] = [];

  function backtrack(index: number): void {
    if (solutions.length >= maxSolutions) {
      return;
    }

    if (!constraintsCanStillBeMet(index)) {
      return;
    }

    if (index >= contributions.length) {
      if (allConstraintsMet()) {
        solutions.push(normalizePositions([...fixedTransmitters, ...selected]));
      }
      return;
    }

    backtrack(index + 1);

    if (solutions.length >= maxSolutions) {
      return;
    }

    const candidate = contributions[index];
    for (const constraintIndex of candidate.constraintIndexes) {
      currentCounts[constraintIndex] += 1;
    }
    selected.push(candidate.position);
    backtrack(index + 1);
    selected.pop();
    for (const constraintIndex of candidate.constraintIndexes) {
      currentCounts[constraintIndex] -= 1;
    }
  }

  backtrack(0);

  if (Number.isFinite(maxSolutions)) {
    return solutions;
  }

  return solutions.sort((a, b) => keyForSolution(a).localeCompare(keyForSolution(b)));
}

export function solveBoard(board: Board): Position[][] {
  return searchSolutions(board, Number.POSITIVE_INFINITY);
}

export function hasUniqueSolution(board: Board): boolean {
  return searchSolutions(board, 2).length === 1;
}
