import { describe, expect, it } from "vitest";
import { hasUniqueSolution } from "../../src/solver/bruteForceSolver";
import { generateBoard, generateBoardV2 } from "../../src/generator/boardGenerator";

describe("boardGenerator", () => {
  it("creates a board with the requested transmitter count", () => {
    const board = generateBoard(10, 8, 14, 12345);
    const transmitters = board.tiles.filter((tile) => tile.hasTransmitter);

    expect(transmitters).toHaveLength(14);
  });

  it("produces valid signal values for all tiles", () => {
    const board = generateBoard(9, 9, 12, 9876);

    for (const tile of board.tiles) {
      expect(Number.isInteger(tile.signalCount)).toBe(true);
      expect(tile.signalCount).toBeGreaterThanOrEqual(0);
    }
  });

  it("is reproducible when using the same seed", () => {
    const boardA = generateBoard(8, 8, 10, 2026);
    const boardB = generateBoard(8, 8, 10, 2026);
    const boardC = generateBoard(8, 8, 10, 2027);

    const key = (board: ReturnType<typeof generateBoard>) =>
      JSON.stringify(
        board.tiles.map((tile) => ({
          transmitter: tile.hasTransmitter,
          signal: tile.signalCount
        }))
      );

    expect(key(boardA)).toBe(key(boardB));
    expect(key(boardA)).not.toBe(key(boardC));
  });

  it("accepts only uniquely solvable candidates", () => {
    const generated = generateBoardV2(5, 5, 5, { seed: 1101, maxAttempts: 200 });

    expect(hasUniqueSolution(generated.puzzleBoard)).toBe(true);
    expect(generated.attempts).toBeGreaterThanOrEqual(1);
  });

  it("supports optional no-guess filtering and emits difficulty score", () => {
    const generated = generateBoardV2(5, 5, 4, {
      seed: 4412,
      maxAttempts: 300,
      requireNoGuess: true
    });

    expect(generated.difficulty.requiresGuess).toBe(false);
    expect(generated.difficulty.deductionSteps).toBeGreaterThanOrEqual(0);
    expect(generated.difficulty.branchingFactor).toBeGreaterThanOrEqual(1);
  });

  it("is reproducible with seed for validated generation", () => {
    const runA = generateBoardV2(6, 6, 6, { seed: 9001, maxAttempts: 200 });
    const runB = generateBoardV2(6, 6, 6, { seed: 9001, maxAttempts: 200 });

    const boardKey = (value: typeof runA) =>
      JSON.stringify(
        value.board.tiles.map((tile) => ({
          transmitter: tile.hasTransmitter,
          signal: tile.signalCount,
          state: tile.state
        }))
      );

    const puzzleKey = (value: typeof runA) =>
      JSON.stringify(
        value.puzzleBoard.tiles.map((tile) => ({
          state: tile.state,
          signal: tile.signalCount
        }))
      );

    expect(boardKey(runA)).toBe(boardKey(runB));
    expect(puzzleKey(runA)).toBe(puzzleKey(runB));
    expect(runA.difficulty).toEqual(runB.difficulty);
  });
});
