export interface UiTheme {
  colors: {
    shellGradientStart: string;
    shellGradientEnd: string;
    shellBorder: string;
    canvasBackground: string;
    gridLine: string;
    hiddenTile: string;
    flaggedTile: string;
    revealedTile: string;
    transmitterTile: string;
    hoverOutline: string;
    signalText: string;
    revealFlashRgb: string;
    flagPole: string;
    flagFill: string;
    transmitterStroke: string;
    transmitterFill: string;
    beamGlowRgb: string;
    beamCoreRgb: string;
    beamNode: string;
    arrowFillRgb: string;
  };
  lineWidths: {
    grid: number;
    hover: number;
    flagPole: number;
    transmitter: number;
    beamGlowMin: number;
    beamGlowScale: number;
    beamCoreMin: number;
    beamCoreScale: number;
  };
  padding: {
    shell: number;
    tileInset: number;
    beamInset: number;
    hoverInset: number;
    viewportGutter: number;
  };
  font: {
    family: string;
    signalMinPx: number;
    signalScale: number;
  };
  animation: {
    revealFlashMs: number;
    revealFlashAlpha: number;
  };
  layout: {
    minTileSize: number;
    maxTileSize: number;
    minBoardPixels: number;
    maxBoardPixels: number;
  };
}

export const UI_THEME: UiTheme = {
  colors: {
    shellGradientStart: "#0a1f2a",
    shellGradientEnd: "#103245",
    shellBorder: "#2f5c6b",
    canvasBackground: "#071822",
    gridLine: "rgba(120, 198, 214, 0.55)",
    hiddenTile: "#113242",
    flaggedTile: "#203744",
    revealedTile: "#1f4958",
    transmitterTile: "#4c2b33",
    hoverOutline: "#83d8e8",
    signalText: "#e2f7ff",
    revealFlashRgb: "223, 252, 255",
    flagPole: "#f6c0cc",
    flagFill: "#ff5f8e",
    transmitterStroke: "#ffb348",
    transmitterFill: "#ffd58c",
    beamGlowRgb: "103, 248, 255",
    beamCoreRgb: "162, 255, 255",
    beamNode: "rgba(199, 255, 255, 0.8)",
    arrowFillRgb: "168, 251, 255"
  },
  lineWidths: {
    grid: 1,
    hover: 2,
    flagPole: 2,
    transmitter: 2.5,
    beamGlowMin: 2.2,
    beamGlowScale: 0.06,
    beamCoreMin: 1.35,
    beamCoreScale: 0.03
  },
  padding: {
    shell: 6,
    tileInset: 1,
    beamInset: 6,
    hoverInset: 2,
    viewportGutter: 20
  },
  font: {
    family: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    signalMinPx: 13,
    signalScale: 0.34
  },
  animation: {
    revealFlashMs: 170,
    revealFlashAlpha: 0.28
  },
  layout: {
    minTileSize: 34,
    maxTileSize: 74,
    minBoardPixels: 260,
    maxBoardPixels: 560
  }
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function assertDimension(name: string, value: number): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive integer, received ${value}`);
  }
}

export function calculateCanvasBudget(viewportWidth: number, theme: UiTheme = UI_THEME): number {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) {
    return theme.layout.maxBoardPixels;
  }

  const padded = viewportWidth - theme.padding.viewportGutter * 2;
  return clamp(padded, theme.layout.minBoardPixels, theme.layout.maxBoardPixels);
}

export function calculateTileSize(
  boardWidth: number,
  boardHeight: number,
  viewportWidth: number,
  theme: UiTheme = UI_THEME
): number {
  assertDimension("boardWidth", boardWidth);
  assertDimension("boardHeight", boardHeight);

  const budget = calculateCanvasBudget(viewportWidth, theme);
  const longestSide = Math.max(boardWidth, boardHeight);
  const byLongest = Math.floor(budget / longestSide);
  return clamp(byLongest, theme.layout.minTileSize, theme.layout.maxTileSize);
}

export interface CanvasSizing {
  tileSize: number;
  width: number;
  height: number;
}

export function calculateCanvasSizing(
  boardWidth: number,
  boardHeight: number,
  viewportWidth: number,
  explicitTileSize?: number,
  theme: UiTheme = UI_THEME
): CanvasSizing {
  const tileSize =
    typeof explicitTileSize === "number" && explicitTileSize > 0
      ? explicitTileSize
      : calculateTileSize(boardWidth, boardHeight, viewportWidth, theme);

  return {
    tileSize,
    width: boardWidth * tileSize,
    height: boardHeight * tileSize
  };
}
