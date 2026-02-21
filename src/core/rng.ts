export type RandomSource = () => number;

export function normalizeSeed(seed: number): number {
  if (!Number.isInteger(seed) || seed < 0) {
    throw new Error(`Seed must be a non-negative integer: ${seed}`);
  }

  if (seed > 0xffffffff) {
    throw new Error(`Seed exceeds 32-bit unsigned range: ${seed}`);
  }

  return seed >>> 0;
}

export function createSeededRng(seed: number): RandomSource {
  let state = normalizeSeed(seed);

  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
