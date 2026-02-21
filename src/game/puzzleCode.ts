import { normalizeSeed } from "../core";
import { DIFFICULTY_PRESETS, DifficultyPresetKey } from "./difficultyPresets";

export const PUZZLE_CODE_VERSION = "S1";
export const PUZZLE_QUERY_PARAM = "p";

const PUZZLE_CODE_PATTERN = /^S1-([a-z]+)-([0-9A-Z]+)$/;

export interface PuzzleCodePayload {
  difficulty: DifficultyPresetKey;
  seed: number;
}

function isDifficultyPresetKey(value: string): value is DifficultyPresetKey {
  return value in DIFFICULTY_PRESETS;
}

export function encodePuzzleCode(payload: PuzzleCodePayload): string {
  const seed = normalizeSeed(payload.seed);
  return `${PUZZLE_CODE_VERSION}-${payload.difficulty}-${seed.toString(36).toUpperCase()}`;
}

export function decodePuzzleCode(rawCode: string): PuzzleCodePayload | null {
  const code = rawCode.trim();
  const match = PUZZLE_CODE_PATTERN.exec(code);
  if (!match) {
    return null;
  }

  const [, rawDifficulty, rawSeed] = match;
  if (!isDifficultyPresetKey(rawDifficulty)) {
    return null;
  }

  const parsedSeed = Number.parseInt(rawSeed, 36);
  if (!Number.isFinite(parsedSeed)) {
    return null;
  }

  try {
    return {
      difficulty: rawDifficulty,
      seed: normalizeSeed(parsedSeed)
    };
  } catch {
    return null;
  }
}

export function buildPuzzleShareUrl(baseUrl: string, payload: PuzzleCodePayload): string {
  const url = new URL(baseUrl);
  url.searchParams.set(PUZZLE_QUERY_PARAM, encodePuzzleCode(payload));
  return url.toString();
}

export function readPuzzleCodeFromUrl(urlValue: string): PuzzleCodePayload | null {
  try {
    const url = new URL(urlValue);
    const code = url.searchParams.get(PUZZLE_QUERY_PARAM);
    if (!code) {
      return null;
    }
    return decodePuzzleCode(code);
  } catch {
    return null;
  }
}
