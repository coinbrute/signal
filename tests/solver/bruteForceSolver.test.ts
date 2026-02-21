import { describe, expect, it } from "vitest";
import { createEmptyBoard, setTile } from "../../src/core/gridModel";
import { hasUniqueSolution, solveBoard } from "../../src/solver/bruteForceSolver";

describe("bruteForceSolver", () => {
  it("finds a unique solution for a constrained known board", () => {
    let board = createEmptyBoard(2, 2);
    board = setTile(board, { ...board.tiles[0], state: "revealed", signalCount: 0 }); // (0,0)
    board = setTile(board, { ...board.tiles[1], state: "revealed", signalCount: 1 }); // (1,0)
    board = setTile(board, { ...board.tiles[2], state: "revealed", signalCount: 1 }); // (0,1)

    const solutions = solveBoard(board);

    expect(solutions).toEqual([[{ x: 1, y: 1 }]]);
    expect(hasUniqueSolution(board)).toBe(true);
  });

  it("returns all valid solutions for an ambiguous known board", () => {
    let board = createEmptyBoard(2, 2);
    board = setTile(board, { ...board.tiles[0], state: "revealed", signalCount: 0 }); // (0,0)

    const solutions = solveBoard(board);

    expect(solutions).toEqual([[], [{ x: 1, y: 1 }]]);
    expect(hasUniqueSolution(board)).toBe(false);
  });

  it("respects blocker propagation when evaluating constraints", () => {
    let board = createEmptyBoard(3, 1);
    board = setTile(board, { ...board.tiles[1], isBlocker: true }); // (1,0)
    board = setTile(board, { ...board.tiles[2], state: "revealed", signalCount: 0 }); // (2,0)

    const solutions = solveBoard(board);

    expect(solutions).toEqual([[], [{ x: 0, y: 0 }]]);
  });

  it("treats flagged tiles as fixed transmitter positions", () => {
    let board = createEmptyBoard(2, 2);
    board = setTile(board, { ...board.tiles[0], state: "revealed", signalCount: 0 }); // (0,0)
    board = setTile(board, { ...board.tiles[3], state: "flagged" }); // (1,1)

    const solutions = solveBoard(board);

    expect(solutions).toEqual([[{ x: 1, y: 1 }]]);
    expect(hasUniqueSolution(board)).toBe(true);
  });
});
