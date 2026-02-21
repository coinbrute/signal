/* eslint-disable react-refresh/only-export-components */
import { MouseEvent, useEffect, useMemo, useRef, useState } from "react";
import { Board, Tile } from "../../core/gridModel";
import { beamSegmentsForTile } from "../render/laserGeometry";

export const DEFAULT_CANVAS_TILE_SIZE = 56;
export const DEFAULT_BEAM_PADDING = 6;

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
  tileSize?: number;
  beamPadding?: number;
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

function drawFlagMarker(ctx: CanvasRenderingContext2D, left: number, top: number, tileSize: number): void {
  const poleX = left + tileSize * 0.45;
  const poleTop = top + tileSize * 0.23;
  const poleBottom = top + tileSize * 0.78;

  ctx.strokeStyle = "#f6c0cc";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(poleX, poleTop);
  ctx.lineTo(poleX, poleBottom);
  ctx.stroke();

  ctx.fillStyle = "#ff5f8e";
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
  tileSize: number
): void {
  const centerX = left + tileSize / 2;
  const centerY = top + tileSize / 2;
  const radius = tileSize * 0.12;

  ctx.strokeStyle = "#ffb348";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(left + tileSize * 0.25, top + tileSize * 0.25);
  ctx.lineTo(left + tileSize * 0.75, top + tileSize * 0.75);
  ctx.moveTo(left + tileSize * 0.75, top + tileSize * 0.25);
  ctx.lineTo(left + tileSize * 0.25, top + tileSize * 0.75);
  ctx.stroke();

  ctx.fillStyle = "#ffd58c";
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
  beamPadding: number
): void {
  const segments = beamSegmentsForTile(tileSize, beamPadding, tile.contrib);

  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#60f0ff";
  for (const segment of segments) {
    ctx.beginPath();
    ctx.moveTo(left + segment.x1, top + segment.y1);
    ctx.lineTo(left + segment.x2, top + segment.y2);
    ctx.stroke();
  }

  ctx.fillStyle = "#d9f5ff";
  ctx.font = `${Math.max(13, Math.floor(tileSize * 0.34))}px Avenir Next, Segoe UI, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(String(tile.signalCount), left + tileSize / 2, top + tileSize / 2);
}

export function BoardCanvas({
  board,
  onReveal,
  onFlag,
  tileSize = DEFAULT_CANVAS_TILE_SIZE,
  beamPadding = DEFAULT_BEAM_PADDING
}: BoardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hovered, setHovered] = useState<TileIndex | null>(null);

  const canvasWidth = useMemo(() => board.width * tileSize, [board.width, tileSize]);
  const canvasHeight = useMemo(() => board.height * tileSize, [board.height, tileSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = "#071822";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    for (const tile of board.tiles) {
      const left = tile.x * tileSize;
      const top = tile.y * tileSize;
      const isHovered = hovered?.x === tile.x && hovered?.y === tile.y;

      if (tile.state === "hidden") {
        ctx.fillStyle = "#113242";
      } else if (tile.state === "flagged") {
        ctx.fillStyle = "#203744";
      } else if (tile.hasTransmitter) {
        ctx.fillStyle = "#4c2b33";
      } else {
        ctx.fillStyle = "#1f4958";
      }

      ctx.fillRect(left + 1, top + 1, tileSize - 2, tileSize - 2);

      if (tile.state === "flagged") {
        drawFlagMarker(ctx, left, top, tileSize);
      }

      if (tile.state === "revealed" && tile.hasTransmitter) {
        drawTransmitterMarker(ctx, left, top, tileSize);
      }

      if (tile.state === "revealed" && !tile.hasTransmitter) {
        drawSafeTile(ctx, tile, left, top, tileSize, beamPadding);
      }

      if (isHovered) {
        ctx.strokeStyle = "#83d8e8";
        ctx.lineWidth = 2;
        ctx.strokeRect(left + 2, top + 2, tileSize - 4, tileSize - 4);
      }
    }

    ctx.strokeStyle = "rgba(120, 198, 214, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= board.width; x += 1) {
      const px = x * tileSize + 0.5;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, canvasHeight);
    }
    for (let y = 0; y <= board.height; y += 1) {
      const py = y * tileSize + 0.5;
      ctx.moveTo(0, py);
      ctx.lineTo(canvasWidth, py);
    }
    ctx.stroke();
  }, [beamPadding, board, canvasHeight, canvasWidth, hovered, tileSize]);

  function resolveTileFromEvent(event: MouseEvent<HTMLCanvasElement>): TileIndex | null {
    const canvas = canvasRef.current;
    if (!canvas) {
      return null;
    }

    const point = mapMouseEventToCanvasPoint(canvas, event);
    return mapCanvasPointToTile(point, tileSize, board.width, board.height);
  }

  function handleClick(event: MouseEvent<HTMLCanvasElement>): void {
    const tile = resolveTileFromEvent(event);
    if (!tile) {
      return;
    }

    onReveal(tile.x, tile.y);
  }

  function handleContextMenu(event: MouseEvent<HTMLCanvasElement>): void {
    event.preventDefault();
    const tile = resolveTileFromEvent(event);
    if (!tile) {
      return;
    }

    onFlag(tile.x, tile.y);
  }

  function handleMouseMove(event: MouseEvent<HTMLCanvasElement>): void {
    const tile = resolveTileFromEvent(event);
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
    <div className="board-canvas-wrap">
      <canvas
        ref={canvasRef}
        className="board-canvas"
        data-testid="board-canvas"
        width={canvasWidth}
        height={canvasHeight}
        aria-label="signal-grid-canvas"
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHovered(null)}
      />
    </div>
  );
}
