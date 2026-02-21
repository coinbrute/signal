import { describe, expect, it } from "vitest";
import {
  arrowheadPointsForBeam,
  beamSegmentsForTile,
  directedBeamSegmentsForTile,
  edgeAnchors,
  laneOffsets,
  type Dir
} from "../../../src/ui/render/laserGeometry";

describe("laserGeometry", () => {
  describe("laneOffsets", () => {
    it("returns centered offsets for odd and even counts", () => {
      expect(laneOffsets(1, 8)).toEqual([0]);
      expect(laneOffsets(2, 8)).toEqual([-4, 4]);
      expect(laneOffsets(3, 8)).toEqual([-8, 0, 8]);
      expect(laneOffsets(4, 8)).toEqual([-12, -4, 4, 12]);
    });

    it("is symmetric around zero", () => {
      const offsets = laneOffsets(7, 3);
      for (let i = 0; i < offsets.length; i += 1) {
        const mirrored = offsets[offsets.length - 1 - i];
        expect(offsets[i] + mirrored).toBeCloseTo(0);
      }
    });

    it("returns empty array for zero beams", () => {
      expect(laneOffsets(0, 10)).toEqual([]);
    });
  });

  describe("edgeAnchors", () => {
    it("keeps anchors inside the padded tile bounds for every direction", () => {
      const tileSize = 60;
      const padding = 6;
      const offsets = laneOffsets(5, 9);
      const dirs: Dir[] = ["n", "s", "e", "w"];

      for (const dir of dirs) {
        const anchors = edgeAnchors(tileSize, padding, dir, offsets);
        expect(anchors).toHaveLength(offsets.length);

        for (const anchor of anchors) {
          expect(anchor.x).toBeGreaterThanOrEqual(padding);
          expect(anchor.x).toBeLessThanOrEqual(tileSize - padding);
          expect(anchor.y).toBeGreaterThanOrEqual(padding);
          expect(anchor.y).toBeLessThanOrEqual(tileSize - padding);
        }
      }
    });

    it("pins anchors to the requested edge", () => {
      const tileSize = 48;
      const padding = 4;
      const offsets = laneOffsets(3, 8);

      const west = edgeAnchors(tileSize, padding, "w", offsets);
      const east = edgeAnchors(tileSize, padding, "e", offsets);
      const north = edgeAnchors(tileSize, padding, "n", offsets);
      const south = edgeAnchors(tileSize, padding, "s", offsets);

      expect(west.every((anchor) => anchor.x === padding)).toBe(true);
      expect(east.every((anchor) => anchor.x === tileSize - padding)).toBe(true);
      expect(north.every((anchor) => anchor.y === padding)).toBe(true);
      expect(south.every((anchor) => anchor.y === tileSize - padding)).toBe(true);
    });
  });

  describe("beamSegmentsForTile", () => {
    it("creates axis-aligned segments per directional beam count", () => {
      const tileSize = 50;
      const padding = 5;
      const segments = beamSegmentsForTile(tileSize, padding, { n: 2, s: 1, e: 3, w: 2 });

      expect(segments).toHaveLength(8);

      const horizontal = segments.filter((segment) => segment.y1 === segment.y2);
      const vertical = segments.filter((segment) => segment.x1 === segment.x2);
      expect(horizontal).toHaveLength(5);
      expect(vertical).toHaveLength(3);

      for (const segment of segments) {
        expect(segment.x1).toBeGreaterThanOrEqual(padding);
        expect(segment.x1).toBeLessThanOrEqual(tileSize - padding);
        expect(segment.x2).toBeGreaterThanOrEqual(padding);
        expect(segment.x2).toBeLessThanOrEqual(tileSize - padding);
        expect(segment.y1).toBeGreaterThanOrEqual(padding);
        expect(segment.y1).toBeLessThanOrEqual(tileSize - padding);
        expect(segment.y2).toBeGreaterThanOrEqual(padding);
        expect(segment.y2).toBeLessThanOrEqual(tileSize - padding);
      }
    });

    it("keeps overlapping pass-through beams from opposite sides", () => {
      const segments = beamSegmentsForTile(40, 4, { n: 0, s: 0, e: 1, w: 1 });
      expect(segments).toHaveLength(2);
      expect(segments[0]).toEqual(segments[1]);
    });
  });

  describe("directedBeamSegmentsForTile", () => {
    it("keeps deterministic vertical-then-horizontal draw ordering", () => {
      const segments = directedBeamSegmentsForTile(50, 5, { n: 1, s: 1, e: 1, w: 1 });

      expect(segments).toHaveLength(4);
      expect(segments[0].axis).toBe("vertical");
      expect(segments[1].axis).toBe("vertical");
      expect(segments[2].axis).toBe("horizontal");
      expect(segments[3].axis).toBe("horizontal");
    });
  });

  describe("arrowheadPointsForBeam", () => {
    it("builds a westward-pointing arrowhead from segment orientation", () => {
      const [tip, wingA, wingB] = arrowheadPointsForBeam({ x1: 30, y1: 12, x2: 10, y2: 12 }, 4);

      expect(tip).toEqual({ x: 10, y: 12 });
      expect(wingA.x).toBeGreaterThan(tip.x);
      expect(wingB.x).toBeGreaterThan(tip.x);
      expect(wingA.y).not.toBe(wingB.y);
    });

    it("builds a downward-pointing arrowhead from segment orientation", () => {
      const [tip, wingA, wingB] = arrowheadPointsForBeam({ x1: 18, y1: 6, x2: 18, y2: 28 }, 5);

      expect(tip).toEqual({ x: 18, y: 28 });
      expect(wingA.y).toBeLessThan(tip.y);
      expect(wingB.y).toBeLessThan(tip.y);
      expect(wingA.x).not.toBe(wingB.x);
    });
  });
});
