import { describe, expect, it } from "vitest";
import { createEmptyBoard, getTile, setTile } from "../../src/core/gridModel";
import { computeSignals, placeTransmitters } from "../../src/core/signalEngine";

function countAt(board: ReturnType<typeof computeSignals>, x: number, y: number): number {
  return getTile(board, x, y).signalCount;
}

function contribAt(board: ReturnType<typeof computeSignals>, x: number, y: number) {
  return getTile(board, x, y).contrib;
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
    expect(runA.tiles.map((tile) => tile.contrib)).toEqual(runB.tiles.map((tile) => tile.contrib));
  });

  it("tracks directional contributions for a single transmitter", () => {
    const board = placeTransmitters(createEmptyBoard(5, 5), [{ x: 2, y: 2 }]);
    const signaled = computeSignals(board);

    expect(contribAt(signaled, 2, 1)).toEqual({ n: 0, s: 1, e: 0, w: 0 });
    expect(contribAt(signaled, 2, 3)).toEqual({ n: 1, s: 0, e: 0, w: 0 });
    expect(contribAt(signaled, 1, 2)).toEqual({ n: 0, s: 0, e: 1, w: 0 });
    expect(contribAt(signaled, 3, 2)).toEqual({ n: 0, s: 0, e: 0, w: 1 });
    expect(contribAt(signaled, 2, 2)).toEqual({ n: 0, s: 0, e: 0, w: 0 });
  });

  it("stacks directional contributions from one side for aligned transmitters", () => {
    const board = placeTransmitters(createEmptyBoard(1, 6), [
      { x: 0, y: 0 },
      { x: 0, y: 2 }
    ]);
    const signaled = computeSignals(board);

    expect(countAt(signaled, 0, 5)).toBe(2);
    expect(contribAt(signaled, 0, 5)).toEqual({ n: 2, s: 0, e: 0, w: 0 });
    expect(countAt(signaled, 0, 3)).toBe(2);
    expect(contribAt(signaled, 0, 3)).toEqual({ n: 2, s: 0, e: 0, w: 0 });
  });

  it("records contributions from opposite sides on the same tile", () => {
    const board = placeTransmitters(createEmptyBoard(5, 1), [
      { x: 0, y: 0 },
      { x: 4, y: 0 }
    ]);
    const signaled = computeSignals(board);

    expect(countAt(signaled, 2, 0)).toBe(2);
    expect(contribAt(signaled, 2, 0)).toEqual({ n: 0, s: 0, e: 1, w: 1 });
  });

  it("keeps directional sum equal to signalCount for non-transmitter tiles", () => {
    const board = placeTransmitters(createEmptyBoard(6, 4), [
      { x: 1, y: 1 },
      { x: 4, y: 1 },
      { x: 2, y: 3 }
    ]);
    const signaled = computeSignals(board);

    for (const tile of signaled.tiles) {
      if (tile.hasTransmitter) {
        continue;
      }

      const directionalSum = tile.contrib.n + tile.contrib.s + tile.contrib.e + tile.contrib.w;
      expect(directionalSum).toBe(tile.signalCount);
    }
  });
});
