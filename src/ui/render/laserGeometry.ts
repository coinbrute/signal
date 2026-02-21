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

export type BeamAxis = "horizontal" | "vertical";

export interface DirectedBeamSegment extends BeamSegment {
  dir: Dir;
  axis: BeamAxis;
  laneIndex: number;
  laneCount: number;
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

function assertPositive(name: string, value: number): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be > 0, received ${value}`);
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

function directedSegmentsForDirection(
  tileSize: number,
  padding: number,
  dir: Dir,
  count: number
): DirectedBeamSegment[] {
  assertCount(`contrib.${dir}`, count);
  if (count === 0) {
    return [];
  }

  const min = padding;
  const max = tileSize - padding;
  const offsets = laneOffsets(count, laneSpacing(tileSize, padding, count));
  const anchors = edgeAnchors(tileSize, padding, dir, offsets);
  const axis: BeamAxis = dir === "n" || dir === "s" ? "vertical" : "horizontal";

  return anchors.map((anchor, index) => {
    if (dir === "w") {
      return {
        dir,
        axis,
        laneIndex: index,
        laneCount: count,
        x1: min,
        y1: anchor.y,
        x2: max,
        y2: anchor.y
      };
    }

    if (dir === "e") {
      return {
        dir,
        axis,
        laneIndex: index,
        laneCount: count,
        x1: max,
        y1: anchor.y,
        x2: min,
        y2: anchor.y
      };
    }

    if (dir === "n") {
      return {
        dir,
        axis,
        laneIndex: index,
        laneCount: count,
        x1: anchor.x,
        y1: min,
        x2: anchor.x,
        y2: max
      };
    }

    return {
      dir,
      axis,
      laneIndex: index,
      laneCount: count,
      x1: anchor.x,
      y1: max,
      x2: anchor.x,
      y2: min
    };
  });
}

export function directedBeamSegmentsForTile(
  tileSize: number,
  padding: number,
  contrib: TileDirectionalContrib
): DirectedBeamSegment[] {
  assertTileSizeAndPadding(tileSize, padding);
  assertCount("contrib.n", contrib.n);
  assertCount("contrib.s", contrib.s);
  assertCount("contrib.e", contrib.e);
  assertCount("contrib.w", contrib.w);

  const segments: DirectedBeamSegment[] = [];

  // Draw order support: vertical layers first, then horizontal layers.
  segments.push(...directedSegmentsForDirection(tileSize, padding, "n", contrib.n));
  segments.push(...directedSegmentsForDirection(tileSize, padding, "s", contrib.s));
  segments.push(...directedSegmentsForDirection(tileSize, padding, "w", contrib.w));
  segments.push(...directedSegmentsForDirection(tileSize, padding, "e", contrib.e));

  return segments;
}

export function arrowheadPointsForBeam(segment: BeamSegment, size: number): [Point, Point, Point] {
  assertPositive("size", size);

  const dx = segment.x2 - segment.x1;
  const dy = segment.y2 - segment.y1;
  const length = Math.hypot(dx, dy);
  assertPositive("segment length", length);

  const ux = dx / length;
  const uy = dy / length;
  const wing = size * 0.55;
  const tip = { x: segment.x2, y: segment.y2 };
  const baseX = tip.x - ux * size;
  const baseY = tip.y - uy * size;
  const perpX = -uy * wing;
  const perpY = ux * wing;

  return [
    tip,
    { x: baseX + perpX, y: baseY + perpY },
    { x: baseX - perpX, y: baseY - perpY }
  ];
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

  return directedBeamSegmentsForTile(tileSize, padding, contrib).map((segment) => {
    if (segment.axis === "horizontal") {
      return {
        x1: Math.min(segment.x1, segment.x2),
        y1: segment.y1,
        x2: Math.max(segment.x1, segment.x2),
        y2: segment.y2
      };
    }

    return {
      x1: segment.x1,
      y1: Math.min(segment.y1, segment.y2),
      x2: segment.x2,
      y2: Math.max(segment.y1, segment.y2)
    };
  });
}
