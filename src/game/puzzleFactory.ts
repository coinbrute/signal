import { Board, normalizeSeed } from "../core";
import { DifficultyScore, generateBoardV2 } from "../generator";
import { DIFFICULTY_PRESETS, DifficultyPresetKey } from "./difficultyPresets";

export const DEFAULT_PUZZLE_SEEDS: Record<DifficultyPresetKey, number> = {
  easy: 1201,
  medium: 2201,
  hard: 3201,
  expert: 4201
};

export interface PuzzleSession {
  board: Board;
  score: DifficultyScore;
  attempts: number;
  difficulty: DifficultyPresetKey;
  seed: number;
  relaxedConstraints: boolean;
}

export function getDefaultSeedForDifficulty(difficulty: DifficultyPresetKey): number {
  return DEFAULT_PUZZLE_SEEDS[difficulty];
}

export function createPuzzleSession(difficulty: DifficultyPresetKey, seed: number): PuzzleSession {
  const normalizedSeed = normalizeSeed(seed);
  const preset = DIFFICULTY_PRESETS[difficulty];

  const strictCandidate = () =>
    generateBoardV2(preset.width, preset.height, preset.transmitters, {
      seed: normalizedSeed,
      maxAttempts: preset.maxAttempts,
      requireNoGuess: preset.requireNoGuess,
      minDeductionDepth: preset.deductionDepth
    });

  try {
    const candidate = strictCandidate();
    return {
      board: candidate.board,
      score: candidate.difficulty,
      attempts: candidate.attempts,
      difficulty,
      seed: normalizedSeed,
      relaxedConstraints: false
    };
  } catch {
    const relaxed = generateBoardV2(preset.width, preset.height, preset.transmitters, {
      seed: normalizedSeed,
      maxAttempts: preset.maxAttempts * 2,
      requireNoGuess: false,
      minDeductionDepth: 0
    });

    return {
      board: relaxed.board,
      score: relaxed.difficulty,
      attempts: relaxed.attempts,
      difficulty,
      seed: normalizedSeed,
      relaxedConstraints: true
    };
  }
}
