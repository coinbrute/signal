import { describe, expect, it } from "vitest";
import { createPuzzleSession } from "../../src/game";

function boardSignature(session: ReturnType<typeof createPuzzleSession>): string {
  return JSON.stringify(
    session.board.tiles.map((tile) => ({
      transmitter: tile.hasTransmitter,
      signalCount: tile.signalCount,
      state: tile.state
    }))
  );
}

describe("puzzleFactory", () => {
  it("builds the same board for the same difficulty and seed", () => {
    const sessionA = createPuzzleSession("hard", 884422);
    const sessionB = createPuzzleSession("hard", 884422);

    expect(boardSignature(sessionA)).toBe(boardSignature(sessionB));
    expect(sessionA.score).toEqual(sessionB.score);
    expect(sessionA.attempts).toBe(sessionB.attempts);
  });
});
