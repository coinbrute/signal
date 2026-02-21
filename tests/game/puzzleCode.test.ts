import { describe, expect, it } from "vitest";
import {
  buildPuzzleShareUrl,
  decodePuzzleCode,
  encodePuzzleCode,
  readPuzzleCodeFromUrl
} from "../../src/game";

describe("puzzleCode", () => {
  it("round-trips difficulty + seed through puzzle code", () => {
    const code = encodePuzzleCode({ difficulty: "expert", seed: 987654 });
    const decoded = decodePuzzleCode(code);

    expect(decoded).toEqual({ difficulty: "expert", seed: 987654 });
  });

  it("reads puzzle code from share URL", () => {
    const url = buildPuzzleShareUrl("https://signal.game/play", {
      difficulty: "medium",
      seed: 2401
    });
    const decoded = readPuzzleCodeFromUrl(url);

    expect(decoded).toEqual({ difficulty: "medium", seed: 2401 });
  });

  it("rejects invalid codes", () => {
    expect(decodePuzzleCode("bad-value")).toBeNull();
    expect(decodePuzzleCode("S1-impossible-ABC")).toBeNull();
  });
});
