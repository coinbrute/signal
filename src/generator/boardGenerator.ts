import { createEmptyBoard } from "../core/gridModel";
import { computeSignals, placeTransmitters, Position } from "../core/signalEngine";

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickUniquePositions(
  width: number,
  height: number,
  transmitterCount: number,
  random: () => number
): Position[] {
  const cellCount = width * height;
  const indices = Array.from({ length: cellCount }, (_, index) => index);

  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  return indices.slice(0, transmitterCount).map((index) => ({
    x: index % width,
    y: Math.floor(index / width)
  }));
}

export function generateBoard(
  width: number,
  height: number,
  transmitterCount: number,
  seed?: number
) {
  if (!Number.isInteger(transmitterCount) || transmitterCount < 0) {
    throw new Error(`Invalid transmitter count: ${transmitterCount}`);
  }

  const cellCount = width * height;
  if (transmitterCount > cellCount) {
    throw new Error(
      `Transmitter count ${transmitterCount} exceeds available cells (${cellCount})`
    );
  }

  const random = seed === undefined ? Math.random : createSeededRandom(seed);
  const positions = pickUniquePositions(width, height, transmitterCount, random);

  const emptyBoard = createEmptyBoard(width, height);
  const withTransmitters = placeTransmitters(emptyBoard, positions);
  return computeSignals(withTransmitters);
}
