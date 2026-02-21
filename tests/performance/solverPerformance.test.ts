import { describe, expect, it } from "vitest";
import { DIFFICULTY_PRESETS } from "../../src/game";
import { generateBoardV2 } from "../../src/generator";
import { solveBoard } from "../../src/solver";

describe("solver benchmarks", () => {
  it("solves a medium puzzle quickly with stable throughput", () => {
    const medium = DIFFICULTY_PRESETS.medium;
    const candidate = generateBoardV2(medium.width, medium.height, medium.transmitters, {
      seed: 2201,
      maxAttempts: medium.maxAttempts,
      requireNoGuess: medium.requireNoGuess,
      minDeductionDepth: medium.deductionDepth
    });

    // Warm-up pass.
    solveBoard(candidate.puzzleBoard);

    const durations: number[] = [];
    for (let iteration = 0; iteration < 25; iteration += 1) {
      const start = performance.now();
      const solutions = solveBoard(candidate.puzzleBoard);
      const duration = performance.now() - start;
      durations.push(duration);
      expect(solutions.length).toBeGreaterThan(0);
    }

    const avgDuration = durations.reduce((sum, value) => sum + value, 0) / durations.length;
    const maxDuration = Math.max(...durations);

    expect(avgDuration).toBeLessThan(30);
    expect(maxDuration).toBeLessThan(80);
  });
});
