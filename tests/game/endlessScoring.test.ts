import { describe, expect, it } from "vitest";
import { calculateAccuracy, calculateRoundScore } from "../../src/game";

describe("endlessScoring", () => {
  it("returns perfect accuracy when no actions were taken", () => {
    const accuracy = calculateAccuracy({
      elapsedSeconds: 0,
      safeReveals: 0,
      flagPlacements: 0,
      correctFlags: 0,
      hintsUsed: 0
    });

    expect(accuracy).toBe(1);
  });

  it("penalizes hints and time in round score", () => {
    const noHints = calculateRoundScore({
      elapsedSeconds: 20,
      safeReveals: 10,
      flagPlacements: 4,
      correctFlags: 4,
      hintsUsed: 0
    });
    const withHints = calculateRoundScore({
      elapsedSeconds: 20,
      safeReveals: 10,
      flagPlacements: 4,
      correctFlags: 4,
      hintsUsed: 2
    });
    const slower = calculateRoundScore({
      elapsedSeconds: 60,
      safeReveals: 10,
      flagPlacements: 4,
      correctFlags: 4,
      hintsUsed: 0
    });

    expect(withHints).toBeLessThan(noHints);
    expect(slower).toBeLessThan(noHints);
  });
});
