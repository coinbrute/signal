export type DifficultyPresetKey = "easy" | "medium" | "hard" | "expert";

export interface DifficultyPreset {
  key: DifficultyPresetKey;
  label: string;
  width: number;
  height: number;
  transmitters: number;
  deductionDepth: number;
  requireNoGuess: boolean;
  maxAttempts: number;
}

export const DIFFICULTY_PRESETS: Record<DifficultyPresetKey, DifficultyPreset> = {
  easy: {
    key: "easy",
    label: "Easy",
    width: 6,
    height: 6,
    transmitters: 4,
    deductionDepth: 0,
    requireNoGuess: false,
    maxAttempts: 300
  },
  medium: {
    key: "medium",
    label: "Medium",
    width: 7,
    height: 7,
    transmitters: 6,
    deductionDepth: 1,
    requireNoGuess: true,
    maxAttempts: 500
  },
  hard: {
    key: "hard",
    label: "Hard",
    width: 8,
    height: 8,
    transmitters: 8,
    deductionDepth: 1,
    requireNoGuess: true,
    maxAttempts: 700
  },
  expert: {
    key: "expert",
    label: "Expert",
    width: 9,
    height: 9,
    transmitters: 10,
    deductionDepth: 1,
    requireNoGuess: true,
    maxAttempts: 900
  }
};

export const DIFFICULTY_PRESET_ORDER: DifficultyPresetKey[] = [
  "easy",
  "medium",
  "hard",
  "expert"
];
