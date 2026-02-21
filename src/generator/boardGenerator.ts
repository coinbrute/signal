import { createEmptyBoard } from "../core/gridModel";
import { computeSignals, placeTransmitters, Position } from "../core/signalEngine";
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

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickUniquePositions(
  width: number,
  height: number,
  transmitterCount: number,
  random: () => number
): Position[] {
  const cellCount = width * height;
  const indices = Array.from({ length: cellCount }, (_, index) => index);

  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  return indices.slice(0, transmitterCount).map((index) => ({
    x: index % width,
    y: Math.floor(index / width)
  }));
}

function parseOptions(seedOrOptions?: number | GenerateBoardOptions): Required<GenerateBoardOptions> {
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
  const forcedFlagKey = new Set(forcedFlags.map((position) => `${position.x},${position.y}`));
  const forcedRevealKey = new Set(forcedReveals.map((position) => `${position.x},${position.y}`));

  return {
    ...board,
    tiles: board.tiles.map((tile) => {
      const key = `${tile.x},${tile.y}`;
      if (forcedFlagKey.has(key)) {
        return { ...tile, state: "flagged" as const };
      }
      if (forcedRevealKey.has(key)) {
        return { ...tile, state: "revealed" as const };
      }
      return tile;
    })
  };
}

function countOccurrences(solutions: Position[][]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const solution of solutions) {
    for (const position of solution) {
      const key = `${position.x},${position.y}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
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
    const inclusionCounts = countOccurrences(solutions);
    const forcedFlags: Position[] = [];
    const forcedReveals: Position[] = [];

    for (const tile of workingBoard.tiles) {
      if (tile.state !== "hidden" || tile.isBlocker) {
        continue;
      }

      const key = `${tile.x},${tile.y}`;
      const presentCount = inclusionCounts.get(key) ?? 0;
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

  const random = options.seed === undefined ? Math.random : createSeededRandom(options.seed);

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
