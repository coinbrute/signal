import { describe, expect, it } from "vitest";
import {
  calculateCanvasBudget,
  calculateCanvasSizing,
  calculateTileSize,
  UI_THEME
} from "../../src/ui/theme";

describe("ui theme", () => {
  it("exposes positive numeric constants for sizing and line widths", () => {
    expect(UI_THEME.layout.minTileSize).toBeGreaterThan(0);
    expect(UI_THEME.layout.maxTileSize).toBeGreaterThan(UI_THEME.layout.minTileSize);
    expect(UI_THEME.layout.maxBoardPixels).toBeGreaterThan(UI_THEME.layout.minBoardPixels);
    expect(UI_THEME.lineWidths.grid).toBeGreaterThan(0);
    expect(UI_THEME.padding.beamInset).toBeGreaterThanOrEqual(0);
    expect(UI_THEME.font.signalMinPx).toBeGreaterThan(0);
  });

  it("scales tile size down as board dimensions increase", () => {
    const viewport = 1100;
    const easyTileSize = calculateTileSize(6, 6, viewport);
    const hardTileSize = calculateTileSize(9, 9, viewport);

    expect(easyTileSize).toBeGreaterThan(hardTileSize);
  });

  it("clamps tile size for narrow and wide viewport budgets", () => {
    const narrow = calculateTileSize(12, 12, 280);
    const wide = calculateTileSize(2, 2, 4000);

    expect(narrow).toBe(UI_THEME.layout.minTileSize);
    expect(wide).toBe(UI_THEME.layout.maxTileSize);
  });

  it("produces board canvas dimensions from computed tile size", () => {
    const sizing = calculateCanvasSizing(8, 6, 1000);

    expect(sizing.width).toBe(8 * sizing.tileSize);
    expect(sizing.height).toBe(6 * sizing.tileSize);
  });

  it("respects explicit tile size override", () => {
    const sizing = calculateCanvasSizing(4, 3, 500, 42);

    expect(sizing.tileSize).toBe(42);
    expect(sizing.width).toBe(168);
    expect(sizing.height).toBe(126);
  });

  it("clamps canvas budget into configured bounds", () => {
    expect(calculateCanvasBudget(120)).toBe(UI_THEME.layout.minBoardPixels);
    expect(calculateCanvasBudget(9999)).toBe(UI_THEME.layout.maxBoardPixels);
  });
});
