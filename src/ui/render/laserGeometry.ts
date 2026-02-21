export type Dir = "n" | "s" | "e" | "w";

export interface Point {
  x: number;
  y: number;
}

export interface BeamSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface TileDirectionalContrib {
  n: number;
  s: number;
  e: number;
  w: number;
}

function assertTileSizeAndPadding(tileSize: number, padding: number): void {
  if (!Number.isFinite(tileSize) || tileSize <= 0) {
    throw new RangeError(`tileSize must be > 0, received ${tileSize}`);
  }

  if (!Number.isFinite(padding) || padding < 0) {
    throw new RangeError(`padding must be >= 0, received ${padding}`);
  }

  if (padding * 2 > tileSize) {
    throw new RangeError(`padding (${padding}) must be <= tileSize / 2 (${tileSize / 2})`);
  }
}

function assertCount(name: string, value: number): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative integer, received ${value}`);
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function laneSpacing(tileSize: number, padding: number, count: number): number {
  if (count <= 1) {
    return 0;
  }

  const usable = tileSize - 2 * padding;
  return usable / (count + 1);
}

export function laneOffsets(count: number, spacing: number): number[] {
  assertCount("count", count);
  if (!Number.isFinite(spacing) || spacing < 0) {
    throw new RangeError(`spacing must be >= 0, received ${spacing}`);
  }

  if (count === 0) {
    return [];
  }

  const midpoint = (count - 1) / 2;
  return Array.from({ length: count }, (_, index) => (index - midpoint) * spacing);
}

export function edgeAnchors(
  tileSize: number,
  padding: number,
  dir: Dir,
  offsets: number[]
): Point[] {
  assertTileSizeAndPadding(tileSize, padding);
  const center = tileSize / 2;
  const min = padding;
  const max = tileSize - padding;

  return offsets.map((offset) => {
    if (!Number.isFinite(offset)) {
      throw new RangeError(`offset must be finite, received ${offset}`);
    }

    if (dir === "w") {
      return { x: min, y: clamp(center + offset, min, max) };
    }

    if (dir === "e") {
      return { x: max, y: clamp(center + offset, min, max) };
    }

    if (dir === "n") {
      return { x: clamp(center + offset, min, max), y: min };
    }

    return { x: clamp(center + offset, min, max), y: max };
  });
}

export function beamSegmentsForTile(
  tileSize: number,
  padding: number,
  contrib: TileDirectionalContrib
): BeamSegment[] {
  assertTileSizeAndPadding(tileSize, padding);
  assertCount("contrib.n", contrib.n);
  assertCount("contrib.s", contrib.s);
  assertCount("contrib.e", contrib.e);
  assertCount("contrib.w", contrib.w);

  const min = padding;
  const max = tileSize - padding;
  const segments: BeamSegment[] = [];

  const horizontalDirs: ReadonlyArray<Dir> = ["w", "e"];
  for (const dir of horizontalDirs) {
    const count = contrib[dir];
    const offsets = laneOffsets(count, laneSpacing(tileSize, padding, count));
    const anchors = edgeAnchors(tileSize, padding, dir, offsets);

    for (const anchor of anchors) {
      segments.push({
        x1: min,
        y1: anchor.y,
        x2: max,
        y2: anchor.y
      });
    }
  }

  const verticalDirs: ReadonlyArray<Dir> = ["n", "s"];
  for (const dir of verticalDirs) {
    const count = contrib[dir];
    const offsets = laneOffsets(count, laneSpacing(tileSize, padding, count));
    const anchors = edgeAnchors(tileSize, padding, dir, offsets);

    for (const anchor of anchors) {
      segments.push({
        x1: anchor.x,
        y1: min,
        x2: anchor.x,
        y2: max
      });
    }
  }

  return segments;
}
