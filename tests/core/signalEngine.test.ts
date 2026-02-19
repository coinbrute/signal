import { describe, expect, it } from "vitest";
import { createEmptyBoard, getTile, setTile } from "../../src/core/gridModel";
import { computeSignals, placeTransmitters } from "../../src/core/signalEngine";

function countAt(board: ReturnType<typeof computeSignals>, x: number, y: number): number {
  return getTile(board, x, y).signalCount;
}

describe("signalEngine", () => {
  it("computes signals from a single center transmitter", () => {
    const board = placeTransmitters(createEmptyBoard(5, 5), [{ x: 2, y: 2 }]);
    const signaled = computeSignals(board);

    expect(countAt(signaled, 2, 0)).toBe(1);
    expect(countAt(signaled, 2, 1)).toBe(1);
    expect(countAt(signaled, 2, 2)).toBe(0);
    expect(countAt(signaled, 2, 3)).toBe(1);
    expect(countAt(signaled, 2, 4)).toBe(1);
    expect(countAt(signaled, 0, 2)).toBe(1);
    expect(countAt(signaled, 1, 2)).toBe(1);
    expect(countAt(signaled, 3, 2)).toBe(1);
    expect(countAt(signaled, 4, 2)).toBe(1);
  });

  it("computes signals from an edge transmitter", () => {
    const board = placeTransmitters(createEmptyBoard(4, 4), [{ x: 0, y: 0 }]);
    const signaled = computeSignals(board);

    expect(countAt(signaled, 0, 0)).toBe(0);
    expect(countAt(signaled, 1, 0)).toBe(1);
    expect(countAt(signaled, 2, 0)).toBe(1);
    expect(countAt(signaled, 3, 0)).toBe(1);
    expect(countAt(signaled, 0, 1)).toBe(1);
    expect(countAt(signaled, 0, 2)).toBe(1);
    expect(countAt(signaled, 0, 3)).toBe(1);
    expect(countAt(signaled, 1, 1)).toBe(0);
  });

  it("counts overlapping signal lines from multiple transmitters", () => {
    const board = placeTransmitters(createEmptyBoard(5, 5), [
      { x: 0, y: 2 },
      { x: 4, y: 2 }
    ]);
    const signaled = computeSignals(board);

    expect(countAt(signaled, 0, 2)).toBe(1);
    expect(countAt(signaled, 1, 2)).toBe(2);
    expect(countAt(signaled, 2, 2)).toBe(2);
    expect(countAt(signaled, 3, 2)).toBe(2);
    expect(countAt(signaled, 4, 2)).toBe(1);
    expect(countAt(signaled, 2, 1)).toBe(0);
  });

  it("stops propagation when a blocker tile is encountered", () => {
    const base = createEmptyBoard(5, 5);
    const blocker = getTile(base, 2, 2);
    const withBlocker = setTile(base, { ...blocker, isBlocker: true });
    const board = placeTransmitters(withBlocker, [{ x: 0, y: 2 }]);
    const signaled = computeSignals(board);

    expect(countAt(signaled, 1, 2)).toBe(1);
    expect(countAt(signaled, 2, 2)).toBe(0);
    expect(countAt(signaled, 3, 2)).toBe(0);
    expect(countAt(signaled, 4, 2)).toBe(0);
  });

  it("produces deterministic output for the same board state", () => {
    const board = placeTransmitters(createEmptyBoard(6, 4), [
      { x: 1, y: 1 },
      { x: 4, y: 2 },
      { x: 0, y: 3 }
    ]);

    const runA = computeSignals(board);
    const runB = computeSignals(board);

    expect(runA.tiles.map((tile) => tile.signalCount)).toEqual(
      runB.tiles.map((tile) => tile.signalCount)
    );
  });
});
