import { describe, expect, it } from "vitest";
import { createEmptyBoard, getTile } from "../../src/core/gridModel";
import { flagTile, checkWin, revealTile } from "../../src/core/gameLogic";
import { computeSignals, placeTransmitters } from "../../src/core/signalEngine";

describe("gameLogic", () => {
  it("reveals a safe tile and returns its signal count", () => {
    const board = computeSignals(placeTransmitters(createEmptyBoard(5, 5), [{ x: 2, y: 2 }]));

    const result = revealTile(board, 2, 1);

    expect(result.outcome).toBe("safe");
    expect(result.signalCount).toBe(1);
    expect(result.board.status).toBe("in-progress");
    expect(getTile(result.board, 2, 1).state).toBe("revealed");
  });

  it("revealing a transmitter tile returns game-over", () => {
    const board = computeSignals(placeTransmitters(createEmptyBoard(4, 4), [{ x: 1, y: 1 }]));

    const result = revealTile(board, 1, 1);

    expect(result.outcome).toBe("game-over");
    expect(result.board.status).toBe("lost");
    expect(getTile(result.board, 1, 1).state).toBe("revealed");
  });

  it("detects win state when all transmitters are flagged", () => {
    const board = placeTransmitters(createEmptyBoard(3, 3), [
      { x: 0, y: 0 },
      { x: 2, y: 2 }
    ]);

    const flagged = flagTile(flagTile(board, 0, 0), 2, 2);

    expect(checkWin(flagged)).toBe(true);
  });

  it("requires correct flags for win detection", () => {
    const board = placeTransmitters(createEmptyBoard(3, 3), [{ x: 0, y: 0 }]);

    const wrongFlag = flagTile(board, 1, 1);
    expect(checkWin(wrongFlag)).toBe(false);

    const corrected = flagTile(flagTile(wrongFlag, 1, 1), 0, 0);
    expect(checkWin(corrected)).toBe(true);
  });
});
