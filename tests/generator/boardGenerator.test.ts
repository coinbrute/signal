import { describe, expect, it } from "vitest";
import { generateBoard } from "../../src/generator/boardGenerator";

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
});
