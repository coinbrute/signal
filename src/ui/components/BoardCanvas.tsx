/* eslint-disable react-refresh/only-export-components */
import { MouseEvent, useEffect, useMemo, useRef, useState } from "react";
import { Board, Tile, TileState } from "../../core/gridModel";
import {
  calculateCanvasSizing,
  type UiTheme,
  UI_THEME
} from "../theme";
import {
  arrowheadPointsForBeam,
  directedBeamSegmentsForTile,
  type DirectedBeamSegment
} from "../render/laserGeometry";

export const DEFAULT_CANVAS_TILE_SIZE = 56;
export const DEFAULT_BEAM_PADDING = UI_THEME.padding.beamInset;

export interface TileIndex {
  x: number;
  y: number;
}

interface CanvasPoint {
  x: number;
  y: number;
}

export interface BoardCanvasProps {
  board: Board;
  onReveal: (x: number, y: number) => void;
  onFlag: (x: number, y: number) => void;
  selectedTile?: TileIndex | null;
  onSelectedTileChange?: (tile: TileIndex) => void;
  reducedMotion?: boolean;
  tileSize?: number;
  beamPadding?: number;
}

function nowMs(): number {
  if (typeof performance !== "undefined" && typeof performance.now === "function") {
    return performance.now();
  }

  return Date.now();
}

export function mapCanvasPointToTile(
  point: CanvasPoint,
  tileSize: number,
  boardWidth: number,
  boardHeight: number
): TileIndex | null {
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y) || tileSize <= 0) {
    return null;
  }

  if (point.x < 0 || point.y < 0) {
    return null;
  }

  const x = Math.floor(point.x / tileSize);
  const y = Math.floor(point.y / tileSize);

  if (x < 0 || x >= boardWidth || y < 0 || y >= boardHeight) {
    return null;
  }

  return { x, y };
}

function mapMouseEventToCanvasPoint(
  canvas: HTMLCanvasElement,
  event: MouseEvent<HTMLCanvasElement>
): CanvasPoint {
  const rect = canvas.getBoundingClientRect();
  const rectWidth = rect.width || canvas.width;
  const rectHeight = rect.height || canvas.height;

  return {
    x: (event.clientX - rect.left) * (canvas.width / rectWidth),
    y: (event.clientY - rect.top) * (canvas.height / rectHeight)
  };
}

function drawFlagMarker(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  tileSize: number,
  theme: UiTheme
): void {
  const poleX = left + tileSize * 0.45;
  const poleTop = top + tileSize * 0.23;
  const poleBottom = top + tileSize * 0.78;

  ctx.strokeStyle = theme.colors.flagPole;
  ctx.lineWidth = theme.lineWidths.flagPole;
  ctx.beginPath();
  ctx.moveTo(poleX, poleTop);
  ctx.lineTo(poleX, poleBottom);
  ctx.stroke();

  ctx.fillStyle = theme.colors.flagFill;
  ctx.beginPath();
  ctx.moveTo(poleX, poleTop + 1);
  ctx.lineTo(poleX + tileSize * 0.24, poleTop + tileSize * 0.09);
  ctx.lineTo(poleX, poleTop + tileSize * 0.2);
  ctx.closePath();
  ctx.fill();
}

function drawTransmitterMarker(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  tileSize: number,
  theme: UiTheme
): void {
  const centerX = left + tileSize / 2;
  const centerY = top + tileSize / 2;
  const radius = tileSize * 0.12;

  ctx.strokeStyle = theme.colors.transmitterStroke;
  ctx.lineWidth = theme.lineWidths.transmitter;
  ctx.beginPath();
  ctx.moveTo(left + tileSize * 0.25, top + tileSize * 0.25);
  ctx.lineTo(left + tileSize * 0.75, top + tileSize * 0.75);
  ctx.moveTo(left + tileSize * 0.75, top + tileSize * 0.25);
  ctx.lineTo(left + tileSize * 0.25, top + tileSize * 0.75);
  ctx.stroke();

  ctx.fillStyle = theme.colors.transmitterFill;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawSafeTile(
  ctx: CanvasRenderingContext2D,
  tile: Tile,
  left: number,
  top: number,
  tileSize: number,
  beamPadding: number,
  theme: UiTheme
): void {
  const segments = directedBeamSegmentsForTile(tileSize, beamPadding, tile.contrib);
  const vertical = segments.filter((segment) => segment.axis === "vertical");
  const horizontal = segments.filter((segment) => segment.axis === "horizontal");

  function laneAlpha(segment: DirectedBeamSegment): number {
    if (segment.laneCount <= 1) {
      return 0.9;
    }

    const ratio = segment.laneIndex / (segment.laneCount - 1);
    return 0.6 + ratio * 0.3;
  }

  function drawArrowhead(segment: DirectedBeamSegment, alpha: number): void {
    const arrowSize = Math.max(2.4, Math.min(8, tileSize * 0.11));
    const [tip, wingA, wingB] = arrowheadPointsForBeam(segment, arrowSize);
    ctx.fillStyle = `rgba(${theme.colors.arrowFillRgb}, ${Math.min(1, alpha + 0.06)})`;
    ctx.beginPath();
    ctx.moveTo(left + tip.x, top + tip.y);
    ctx.lineTo(left + wingA.x, top + wingA.y);
    ctx.lineTo(left + wingB.x, top + wingB.y);
    ctx.closePath();
    ctx.fill();
  }

  function drawBeamLayer(layer: DirectedBeamSegment[]): void {
    for (const segment of layer) {
      const alpha = laneAlpha(segment);
      ctx.lineCap = "round";

      ctx.strokeStyle = `rgba(${theme.colors.beamGlowRgb}, ${0.2 + alpha * 0.22})`;
      ctx.lineWidth = Math.max(theme.lineWidths.beamGlowMin, tileSize * theme.lineWidths.beamGlowScale);
      ctx.beginPath();
      ctx.moveTo(left + segment.x1, top + segment.y1);
      ctx.lineTo(left + segment.x2, top + segment.y2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(${theme.colors.beamCoreRgb}, ${0.38 + alpha * 0.52})`;
      ctx.lineWidth = Math.max(theme.lineWidths.beamCoreMin, tileSize * theme.lineWidths.beamCoreScale);
      ctx.beginPath();
      ctx.moveTo(left + segment.x1, top + segment.y1);
      ctx.lineTo(left + segment.x2, top + segment.y2);
      ctx.stroke();

      drawArrowhead(segment, alpha);
    }
  }

  drawBeamLayer(vertical);
  drawBeamLayer(horizontal);

  if (vertical.length > 0 && horizontal.length > 0) {
    const nodeRadius = Math.max(1.15, tileSize * 0.032);
    const nodes = new Set<string>();

    for (const verticalSegment of vertical) {
      for (const horizontalSegment of horizontal) {
        const x = verticalSegment.x1;
        const y = horizontalSegment.y1;
        const key = `${x.toFixed(2)}:${y.toFixed(2)}`;
        if (nodes.has(key)) {
          continue;
        }
        nodes.add(key);

        ctx.fillStyle = theme.colors.beamNode;
        ctx.beginPath();
        ctx.arc(left + x, top + y, nodeRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.fillStyle = theme.colors.signalText;
  ctx.font = `${Math.max(theme.font.signalMinPx, Math.floor(tileSize * theme.font.signalScale))}px ${theme.font.family}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(tile.signalCount), left + tileSize / 2, top + tileSize / 2);
}

export function BoardCanvas({
  board,
  onReveal,
  onFlag,
  selectedTile = null,
  onSelectedTileChange,
  reducedMotion = false,
  tileSize,
  beamPadding = DEFAULT_BEAM_PADDING
}: BoardCanvasProps) {
  const theme = UI_THEME;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previousStatesRef = useRef<Map<string, TileState>>(new Map());
  const revealFlashUntilRef = useRef<Map<string, number>>(new Map());
  const [hovered, setHovered] = useState<TileIndex | null>(null);
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : theme.layout.maxBoardPixels
  );
  const [animationTick, setAnimationTick] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    function onResize() {
      setViewportWidth(window.innerWidth);
    }

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const sizing = useMemo(
    () => calculateCanvasSizing(board.width, board.height, viewportWidth, tileSize, theme),
    [board.height, board.width, theme, tileSize, viewportWidth]
  );
  const resolvedTileSize = sizing.tileSize;
  const canvasWidth = sizing.width;
  const canvasHeight = sizing.height;

  useEffect(() => {
    if (reducedMotion) {
      revealFlashUntilRef.current.clear();
      return;
    }

    const now = nowMs();
    for (const tile of board.tiles) {
      const key = `${tile.x}-${tile.y}`;
      const previous = previousStatesRef.current.get(key);
      if (tile.state === "revealed" && previous !== "revealed") {
        revealFlashUntilRef.current.set(key, now + theme.animation.revealFlashMs);
      } else if (tile.state !== "revealed") {
        revealFlashUntilRef.current.delete(key);
      }
      previousStatesRef.current.set(key, tile.state);
    }
  }, [board, reducedMotion, theme.animation.revealFlashMs]);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    let frameId = 0;

    const tick = () => {
      const now = nowMs();
      let hasActiveFlash = false;

      for (const [key, until] of revealFlashUntilRef.current.entries()) {
        if (until <= now) {
          revealFlashUntilRef.current.delete(key);
          continue;
        }

        hasActiveFlash = true;
      }

      if (!hasActiveFlash) {
        return;
      }

      setAnimationTick((value) => value + 1);
      frameId = requestAnimationFrame(tick);
    };

    tick();
    return () => cancelAnimationFrame(frameId);
  }, [board, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const now = nowMs();
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = theme.colors.canvasBackground;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    for (const tile of board.tiles) {
      const left = tile.x * resolvedTileSize;
      const top = tile.y * resolvedTileSize;
      const key = `${tile.x}-${tile.y}`;
      const isHovered = hovered?.x === tile.x && hovered?.y === tile.y;
      const isSelected = selectedTile?.x === tile.x && selectedTile?.y === tile.y;

      if (tile.state === "hidden") {
        ctx.fillStyle = theme.colors.hiddenTile;
      } else if (tile.state === "flagged") {
        ctx.fillStyle = theme.colors.flaggedTile;
      } else if (tile.hasTransmitter) {
        ctx.fillStyle = theme.colors.transmitterTile;
      } else {
        ctx.fillStyle = theme.colors.revealedTile;
      }

      const tileInset = theme.padding.tileInset;
      ctx.fillRect(left + tileInset, top + tileInset, resolvedTileSize - tileInset * 2, resolvedTileSize - tileInset * 2);

      const revealUntil = reducedMotion ? null : revealFlashUntilRef.current.get(key);
      if (!reducedMotion && tile.state === "revealed" && revealUntil && revealUntil > now) {
        const t = (revealUntil - now) / theme.animation.revealFlashMs;
        ctx.fillStyle = `rgba(${theme.colors.revealFlashRgb}, ${t * theme.animation.revealFlashAlpha})`;
        ctx.fillRect(
          left + tileInset,
          top + tileInset,
          resolvedTileSize - tileInset * 2,
          resolvedTileSize - tileInset * 2
        );
      }

      if (tile.state === "flagged") {
        drawFlagMarker(ctx, left, top, resolvedTileSize, theme);
      }

      if (tile.state === "revealed" && tile.hasTransmitter) {
        drawTransmitterMarker(ctx, left, top, resolvedTileSize, theme);
      }

      if (tile.state === "revealed" && !tile.hasTransmitter) {
        drawSafeTile(ctx, tile, left, top, resolvedTileSize, beamPadding, theme);
      }

      if (isHovered || isSelected) {
        const hoverInset = theme.padding.hoverInset;
        ctx.strokeStyle = isSelected ? theme.colors.signalText : theme.colors.hoverOutline;
        ctx.lineWidth = isSelected ? theme.lineWidths.hover + 1 : theme.lineWidths.hover;
        ctx.strokeRect(
          left + hoverInset,
          top + hoverInset,
          resolvedTileSize - hoverInset * 2,
          resolvedTileSize - hoverInset * 2
        );
      }
    }

    ctx.strokeStyle = theme.colors.gridLine;
    ctx.lineWidth = theme.lineWidths.grid;
    ctx.beginPath();
    for (let x = 0; x <= board.width; x += 1) {
      const px = x * resolvedTileSize + 0.5;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, canvasHeight);
    }
    for (let y = 0; y <= board.height; y += 1) {
      const py = y * resolvedTileSize + 0.5;
      ctx.moveTo(0, py);
      ctx.lineTo(canvasWidth, py);
    }
    ctx.stroke();
  }, [
    animationTick,
    beamPadding,
    board,
    canvasHeight,
    canvasWidth,
    hovered,
    reducedMotion,
    resolvedTileSize,
    selectedTile,
    theme
  ]);

  function resolveTileFromEvent(event: MouseEvent<HTMLCanvasElement>): TileIndex | null {
    const canvas = canvasRef.current;
    if (!canvas) {
      return null;
    }

    const point = mapMouseEventToCanvasPoint(canvas, event);
    return mapCanvasPointToTile(point, resolvedTileSize, board.width, board.height);
  }

  function handleClick(event: MouseEvent<HTMLCanvasElement>): void {
    const tile = resolveTileFromEvent(event);
    if (!tile) {
      return;
    }

    onSelectedTileChange?.(tile);
    onReveal(tile.x, tile.y);
  }

  function handleContextMenu(event: MouseEvent<HTMLCanvasElement>): void {
    event.preventDefault();
    const tile = resolveTileFromEvent(event);
    if (!tile) {
      return;
    }

    onSelectedTileChange?.(tile);
    onFlag(tile.x, tile.y);
  }

  function handleMouseMove(event: MouseEvent<HTMLCanvasElement>): void {
    const tile = resolveTileFromEvent(event);
    if (tile) {
      onSelectedTileChange?.(tile);
    }
    setHovered((previous) => {
      if (!tile && !previous) {
        return previous;
      }

      if (tile && previous && tile.x === previous.x && tile.y === previous.y) {
        return previous;
      }

      return tile;
    });
  }

  return (
    <div
      className="board-canvas-wrap"
      style={{
        width: `${canvasWidth + theme.padding.shell * 2}px`,
        maxWidth: "100%",
        padding: `${theme.padding.shell}px`,
        border: `1px solid ${theme.colors.shellBorder}`,
        background: `linear-gradient(145deg, ${theme.colors.shellGradientStart} 0%, ${theme.colors.shellGradientEnd} 100%)`
      }}
    >
      <canvas
        ref={canvasRef}
        className="board-canvas"
        data-testid="board-canvas"
        width={canvasWidth}
        height={canvasHeight}
        style={{ background: theme.colors.canvasBackground }}
        aria-label="signal-grid-canvas"
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHovered(null)}
      />
    </div>
  );
}
