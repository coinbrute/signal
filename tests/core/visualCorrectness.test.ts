import { describe, expect, it } from "vitest";
import { createSeededRng } from "../../src/core/rng";
import { createEmptyBoard } from "../../src/core/gridModel";
import { computeSignals, placeTransmitters, type Position } from "../../src/core/signalEngine";
import { generateBoard } from "../../src/generator";

interface BoardConfig {
  width: number;
  height: number;
  transmitters: number;
}

function pickUniquePositions(
  width: number,
  height: number,
  transmitterCount: number,
  random: () => number
): Position[] {
  const cellCount = width * height;
  const indices = Array.from({ length: cellCount }, (_, index) => index);

  for (let i = 0; i < transmitterCount; i += 1) {
    const j = i + Math.floor(random() * (cellCount - i));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  return indices.slice(0, transmitterCount).map((index) => ({
    x: index % width,
    y: Math.floor(index / width)
  }));
}

function assertDirectionalInvariant(
  board: ReturnType<typeof createEmptyBoard>,
  context: string
): void {
  for (const tile of board.tiles) {
    if (tile.hasTransmitter) {
      continue;
    }

    const contributionSum = tile.contrib.n + tile.contrib.s + tile.contrib.e + tile.contrib.w;
    expect(
      contributionSum,
      `${context} tile(${tile.x},${tile.y}) expected signalCount=${tile.signalCount}`
    ).toBe(tile.signalCount);
  }
}

describe("visual correctness invariant", () => {
  it("holds across seeded random transmitter layouts", () => {
    const configs: BoardConfig[] = [
      { width: 4, height: 4, transmitters: 3 },
      { width: 6, height: 6, transmitters: 6 },
      { width: 8, height: 5, transmitters: 7 },
      { width: 9, height: 9, transmitters: 12 }
    ];

    for (const config of configs) {
      for (let seed = 1; seed <= 50; seed += 1) {
        const random = createSeededRng(seed * 7919 + config.width * 97 + config.height * 53);
        const positions = pickUniquePositions(
          config.width,
          config.height,
          config.transmitters,
          random
        );
        const board = computeSignals(
          placeTransmitters(createEmptyBoard(config.width, config.height), positions)
        );

        assertDirectionalInvariant(
          board,
          `seeded-layout seed=${seed} config=${config.width}x${config.height}/${config.transmitters}`
        );
      }
    }
  });

  it("holds for seeded generator outputs", () => {
    const config: BoardConfig = {
      width: 6,
      height: 6,
      transmitters: 4
    };

    for (let seed = 1000; seed < 1050; seed += 1) {
      const board = generateBoard(config.width, config.height, config.transmitters, seed);
      assertDirectionalInvariant(board, `generator seed=${seed}`);
    }
  });
});
