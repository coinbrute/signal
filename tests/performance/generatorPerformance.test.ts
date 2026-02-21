import { describe, expect, it } from "vitest";
import { DIFFICULTY_PRESETS } from "../../src/game";
import { generateBoardV2 } from "../../src/generator";
import { hasUniqueSolution } from "../../src/solver";

const MEDIUM_GENERATION_BUDGET_MS = 200;

function measureGenerationDuration(seed: number): number {
  const medium = DIFFICULTY_PRESETS.medium;
  const start = performance.now();
  const candidate = generateBoardV2(medium.width, medium.height, medium.transmitters, {
    seed,
    maxAttempts: medium.maxAttempts,
    requireNoGuess: medium.requireNoGuess,
    minDeductionDepth: medium.deductionDepth
  });
  const duration = performance.now() - start;

  // Benchmark integrity: generated puzzle should still satisfy solver validation.
  expect(hasUniqueSolution(candidate.puzzleBoard)).toBe(true);

  return duration;
}

describe("performance benchmarks", () => {
  it("keeps medium-board generation under 200ms", () => {
    const durations: number[] = [];

    // JIT warm-up for more stable measurements.
    measureGenerationDuration(2200);

    for (let seed = 2201; seed <= 2210; seed += 1) {
      durations.push(measureGenerationDuration(seed));
    }

    const maxDuration = Math.max(...durations);
    const avgDuration = durations.reduce((sum, value) => sum + value, 0) / durations.length;

    expect(avgDuration).toBeLessThan(MEDIUM_GENERATION_BUDGET_MS);
    expect(maxDuration).toBeLessThan(MEDIUM_GENERATION_BUDGET_MS);
  });
});
