export {
  DIFFICULTY_PRESETS,
  DIFFICULTY_PRESET_ORDER
} from "./difficultyPresets";
export type { DifficultyPreset, DifficultyPresetKey } from "./difficultyPresets";

export {
  createPuzzleSession,
  DEFAULT_PUZZLE_SEEDS,
  getDefaultSeedForDifficulty
} from "./puzzleFactory";
export type { PuzzleSession } from "./puzzleFactory";

export {
  buildPuzzleShareUrl,
  decodePuzzleCode,
  encodePuzzleCode,
  PUZZLE_CODE_VERSION,
  PUZZLE_QUERY_PARAM,
  readPuzzleCodeFromUrl
} from "./puzzleCode";
export type { PuzzleCodePayload } from "./puzzleCode";

export { calculateAccuracy, calculateRoundScore } from "./endlessScoring";
export type { RoundScoreInput } from "./endlessScoring";
