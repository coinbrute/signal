import { describe, expect, it } from "vitest";
import { createEmptyBoard, getTile, setTile } from "../../src/core/gridModel";

describe("gridModel", () => {
  it("creates a board with expected dimensions and default tiles", () => {
    const board = createEmptyBoard(3, 2);

    expect(board.width).toBe(3);
    expect(board.height).toBe(2);
    expect(board.tiles).toHaveLength(6);
    expect(board.tiles[0]).toEqual({
      x: 0,
      y: 0,
      hasTransmitter: false,
      isBlocker: false,
      signalCount: 0,
      contrib: { n: 0, s: 0, e: 0, w: 0 },
      state: "hidden"
    });
    expect(board.tiles[5]).toEqual({
      x: 2,
      y: 1,
      hasTransmitter: false,
      isBlocker: false,
      signalCount: 0,
      contrib: { n: 0, s: 0, e: 0, w: 0 },
      state: "hidden"
    });
  });

  it("supports tile access and tile replacement", () => {
    const board = createEmptyBoard(4, 4);

    const target = getTile(board, 2, 3);
    expect(target.x).toBe(2);
    expect(target.y).toBe(3);
    expect(target.state).toBe("hidden");

    const updatedBoard = setTile(board, {
      ...target,
      hasTransmitter: true,
      isBlocker: false,
      signalCount: 2,
      contrib: { n: 1, s: 0, e: 1, w: 0 },
      state: "flagged"
    });

    expect(getTile(updatedBoard, 2, 3)).toEqual({
      x: 2,
      y: 3,
      hasTransmitter: true,
      isBlocker: false,
      signalCount: 2,
      contrib: { n: 1, s: 0, e: 1, w: 0 },
      state: "flagged"
    });
    expect(getTile(board, 2, 3)).toEqual({
      x: 2,
      y: 3,
      hasTransmitter: false,
      isBlocker: false,
      signalCount: 0,
      contrib: { n: 0, s: 0, e: 0, w: 0 },
      state: "hidden"
    });
  });

  it("validates coordinate bounds for access and set operations", () => {
    const board = createEmptyBoard(2, 2);

    expect(() => getTile(board, -1, 0)).toThrow(RangeError);
    expect(() => getTile(board, 2, 1)).toThrow(RangeError);
    expect(() =>
      setTile(board, {
        x: 0,
        y: 3,
        hasTransmitter: false,
        isBlocker: false,
        signalCount: 0,
        contrib: { n: 0, s: 0, e: 0, w: 0 },
        state: "hidden"
      })
    ).toThrow(RangeError);
  });
});
