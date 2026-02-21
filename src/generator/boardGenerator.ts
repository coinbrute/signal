import { createEmptyBoard } from "../core/gridModel";
import { computeSignals, placeTransmitters, Position } from "../core/signalEngine";
import { createSeededRng } from "../core/rng";
import { hasUniqueSolution, solveBoard } from "../solver/bruteForceSolver";

export interface GenerateBoardOptions {
  seed?: number;
  maxAttempts?: number;
  requireNoGuess?: boolean;
  minDeductionDepth?: number;
}

export interface DifficultyScore {
  deductionSteps: number;
  branchingFactor: number;
  requiresGuess: boolean;
}

export interface GeneratedBoardCandidate {
  board: ReturnType<typeof createEmptyBoard>;
  puzzleBoard: ReturnType<typeof createEmptyBoard>;
  difficulty: DifficultyScore;
  attempts: number;
}

interface ResolvedGenerateBoardOptions {
  seed: number | undefined;
  maxAttempts: number;
  requireNoGuess: boolean;
  minDeductionDepth: number;
}

function pickUniquePositions(
  width: number,
  height: number,
  transmitterCount: number,
  random: () => number
): Position[] {
  const cellCount = width * height;
  const indices = Array.from({ length: cellCount }, (_, index) => index);

  for (let i = 0; i < transmitterCount; i += 1) {
    const j = i + Math.floor(random() * (cellCount - i));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  return indices.slice(0, transmitterCount).map((index) => ({
    x: index % width,
    y: Math.floor(index / width)
  }));
}

function parseOptions(seedOrOptions?: number | GenerateBoardOptions): ResolvedGenerateBoardOptions {
  if (typeof seedOrOptions === "number") {
    return {
      seed: seedOrOptions,
      maxAttempts: 500,
      requireNoGuess: false,
      minDeductionDepth: 0
    };
  }

  return {
    seed: seedOrOptions?.seed,
    maxAttempts: seedOrOptions?.maxAttempts ?? 500,
    requireNoGuess: seedOrOptions?.requireNoGuess ?? false,
    minDeductionDepth: seedOrOptions?.minDeductionDepth ?? 0
  };
}

function buildPuzzleConstraintBoard(fullBoard: ReturnType<typeof createEmptyBoard>) {
  return {
    ...fullBoard,
    tiles: fullBoard.tiles.map((tile) => {
      if (tile.isBlocker) {
        return { ...tile, state: "hidden" as const };
      }

      if (tile.hasTransmitter) {
        return { ...tile, state: "hidden" as const };
      }

      return { ...tile, state: "revealed" as const };
    })
  };
}

function boardWithForcedDeductions(
  board: ReturnType<typeof createEmptyBoard>,
  forcedFlags: Position[],
  forcedReveals: Position[]
) {
  const forcedFlagsByIndex = new Uint8Array(board.tiles.length);
  const forcedRevealsByIndex = new Uint8Array(board.tiles.length);

  for (const position of forcedFlags) {
    forcedFlagsByIndex[position.y * board.width + position.x] = 1;
  }
  for (const position of forcedReveals) {
    forcedRevealsByIndex[position.y * board.width + position.x] = 1;
  }

  return {
    ...board,
    tiles: board.tiles.map((tile, index) => {
      if (forcedFlagsByIndex[index]) {
        return { ...tile, state: "flagged" as const };
      }
      if (forcedRevealsByIndex[index]) {
        return { ...tile, state: "revealed" as const };
      }
      return tile;
    })
  };
}

function countOccurrences(
  board: ReturnType<typeof createEmptyBoard>,
  solutions: Position[][]
): Uint16Array {
  const counts = new Uint16Array(board.tiles.length);
  for (const solution of solutions) {
    for (const position of solution) {
      counts[position.y * board.width + position.x] += 1;
    }
  }
  return counts;
}

export function scoreBoardDifficulty(puzzleBoard: ReturnType<typeof createEmptyBoard>): DifficultyScore {
  let workingBoard = puzzleBoard;
  let deductionSteps = 0;
  let branchingFactor = 0;

  for (let iteration = 0; iteration < workingBoard.tiles.length; iteration += 1) {
    const solutions = solveBoard(workingBoard);
    if (solutions.length === 0) {
      return {
        deductionSteps,
        branchingFactor,
        requiresGuess: true
      };
    }

    branchingFactor = Math.max(branchingFactor, solutions.length);
    const inclusionCounts = countOccurrences(workingBoard, solutions);
    const forcedFlags: Position[] = [];
    const forcedReveals: Position[] = [];

    for (const tile of workingBoard.tiles) {
      if (tile.state !== "hidden" || tile.isBlocker) {
        continue;
      }

      const presentCount = inclusionCounts[tile.y * workingBoard.width + tile.x];
      if (presentCount === solutions.length) {
        forcedFlags.push({ x: tile.x, y: tile.y });
      } else if (presentCount === 0) {
        forcedReveals.push({ x: tile.x, y: tile.y });
      }
    }

    if (forcedFlags.length === 0 && forcedReveals.length === 0) {
      return {
        deductionSteps,
        branchingFactor,
        requiresGuess: solutions.length > 1
      };
    }

    deductionSteps += 1;
    workingBoard = boardWithForcedDeductions(workingBoard, forcedFlags, forcedReveals);
  }

  return {
    deductionSteps,
    branchingFactor,
    requiresGuess: true
  };
}

export function generateBoardV2(
  width: number,
  height: number,
  transmitterCount: number,
  seedOrOptions?: number | GenerateBoardOptions
): GeneratedBoardCandidate {
  if (!Number.isInteger(transmitterCount) || transmitterCount < 0) {
    throw new Error(`Invalid transmitter count: ${transmitterCount}`);
  }

  const options = parseOptions(seedOrOptions);
  if (!Number.isInteger(options.maxAttempts) || options.maxAttempts <= 0) {
    throw new Error(`Invalid maxAttempts value: ${options.maxAttempts}`);
  }
  if (!Number.isInteger(options.minDeductionDepth) || options.minDeductionDepth < 0) {
    throw new Error(`Invalid minDeductionDepth value: ${options.minDeductionDepth}`);
  }

  const cellCount = width * height;
  if (transmitterCount > cellCount) {
    throw new Error(
      `Transmitter count ${transmitterCount} exceeds available cells (${cellCount})`
    );
  }

  const random = options.seed === undefined ? Math.random : createSeededRng(options.seed);

  for (let attempt = 1; attempt <= options.maxAttempts; attempt += 1) {
    const positions = pickUniquePositions(width, height, transmitterCount, random);
    const emptyBoard = createEmptyBoard(width, height);
    const withTransmitters = placeTransmitters(emptyBoard, positions);
    const solvedBoard = computeSignals(withTransmitters);
    const puzzleBoard = buildPuzzleConstraintBoard(solvedBoard);

    if (!hasUniqueSolution(puzzleBoard)) {
      continue;
    }

    const difficulty = scoreBoardDifficulty(puzzleBoard);
    if (difficulty.deductionSteps < options.minDeductionDepth) {
      continue;
    }
    if (options.requireNoGuess && difficulty.requiresGuess) {
      continue;
    }

    return {
      board: solvedBoard,
      puzzleBoard,
      difficulty,
      attempts: attempt
    };
  }

  throw new Error("Unable to generate a valid board within maxAttempts");
}

export function generateBoard(
  width: number,
  height: number,
  transmitterCount: number,
  seedOrOptions?: number | GenerateBoardOptions
) {
  return generateBoardV2(width, height, transmitterCount, seedOrOptions).board;
}
