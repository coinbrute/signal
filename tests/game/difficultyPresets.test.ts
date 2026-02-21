import { describe, expect, it } from "vitest";
import {
  DIFFICULTY_PRESETS,
  DIFFICULTY_PRESET_ORDER,
  DifficultyPresetKey
} from "../../src/game";

describe("difficultyPresets", () => {
  it("defines all required presets in expected order", () => {
    expect(DIFFICULTY_PRESET_ORDER).toEqual(["easy", "medium", "hard", "expert"]);

    for (const key of DIFFICULTY_PRESET_ORDER) {
      const preset = DIFFICULTY_PRESETS[key];
      expect(preset).toBeDefined();
      expect(preset.key).toBe(key);
      expect(preset.label.length).toBeGreaterThan(0);
    }
  });

  it("uses valid numeric bounds for each preset", () => {
    for (const key of DIFFICULTY_PRESET_ORDER) {
      const preset = DIFFICULTY_PRESETS[key];

      expect(Number.isInteger(preset.width)).toBe(true);
      expect(Number.isInteger(preset.height)).toBe(true);
      expect(Number.isInteger(preset.transmitters)).toBe(true);
      expect(Number.isInteger(preset.maxAttempts)).toBe(true);
      expect(Number.isInteger(preset.deductionDepth)).toBe(true);

      expect(preset.width).toBeGreaterThan(0);
      expect(preset.height).toBeGreaterThan(0);
      expect(preset.transmitters).toBeGreaterThan(0);
      expect(preset.maxAttempts).toBeGreaterThan(0);
      expect(preset.deductionDepth).toBeGreaterThanOrEqual(0);
      expect(preset.transmitters).toBeLessThanOrEqual(preset.width * preset.height);
    }
  });

  it("ramps constraints from easy to expert without regressions", () => {
    const orderedPresets = DIFFICULTY_PRESET_ORDER.map((key) => DIFFICULTY_PRESETS[key]);

    for (let index = 1; index < orderedPresets.length; index += 1) {
      const previous = orderedPresets[index - 1];
      const current = orderedPresets[index];

      expect(current.width * current.height).toBeGreaterThanOrEqual(previous.width * previous.height);
      expect(current.transmitters).toBeGreaterThanOrEqual(previous.transmitters);
      expect(current.deductionDepth).toBeGreaterThanOrEqual(previous.deductionDepth);
      expect(current.maxAttempts).toBeGreaterThanOrEqual(previous.maxAttempts);
    }
  });

  it("uses the expected no-guess policy by difficulty tier", () => {
    const expectedPolicy: Record<DifficultyPresetKey, boolean> = {
      easy: false,
      medium: true,
      hard: true,
      expert: true
    };

    for (const key of DIFFICULTY_PRESET_ORDER) {
      expect(DIFFICULTY_PRESETS[key].requireNoGuess).toBe(expectedPolicy[key]);
    }
  });
});
