import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createEmptyBoard, getTile, setTile } from "../../../src/core/gridModel";
import { BoardCanvas, mapCanvasPointToTile } from "../../../src/ui/components/BoardCanvas";

function createCanvasContextMock() {
  return {
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    closePath: vi.fn(),
    arc: vi.fn(),
    fillText: vi.fn(),
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    font: "",
    textAlign: "left" as CanvasTextAlign,
    textBaseline: "alphabetic" as CanvasTextBaseline,
    lineCap: "butt" as CanvasLineCap
  };
}

describe("BoardCanvas", () => {
  const contextMock = createCanvasContextMock();

  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      contextMock as unknown as CanvasRenderingContext2D
    );

    vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockImplementation(function () {
      return {
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        bottom: this.height,
        right: this.width,
        width: this.width,
        height: this.height,
        toJSON: () => ""
      } as DOMRect;
    });

    Object.values(contextMock).forEach((value) => {
      if (typeof value === "function" && "mockReset" in value) {
        (value as ReturnType<typeof vi.fn>).mockReset();
      }
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("maps canvas points to tile coordinates", () => {
    expect(mapCanvasPointToTile({ x: 0, y: 0 }, 20, 3, 2)).toEqual({ x: 0, y: 0 });
    expect(mapCanvasPointToTile({ x: 39.9, y: 19.9 }, 20, 3, 2)).toEqual({ x: 1, y: 0 });
    expect(mapCanvasPointToTile({ x: 59.9, y: 39.9 }, 20, 3, 2)).toEqual({ x: 2, y: 1 });
    expect(mapCanvasPointToTile({ x: -1, y: 10 }, 20, 3, 2)).toBeNull();
    expect(mapCanvasPointToTile({ x: 60, y: 10 }, 20, 3, 2)).toBeNull();
    expect(mapCanvasPointToTile({ x: 10, y: 40 }, 20, 3, 2)).toBeNull();
  });

  it("maps left click and right click interactions to tile intents", () => {
    const board = createEmptyBoard(3, 2);
    const onReveal = vi.fn();
    const onFlag = vi.fn();

    render(<BoardCanvas board={board} onReveal={onReveal} onFlag={onFlag} tileSize={20} beamPadding={4} />);

    const canvas = screen.getByTestId("board-canvas");
    fireEvent.click(canvas, { clientX: 30, clientY: 10 });
    fireEvent.contextMenu(canvas, { clientX: 45, clientY: 25 });

    expect(onReveal).toHaveBeenCalledWith(1, 0);
    expect(onFlag).toHaveBeenCalledWith(2, 1);
  });

  it("draws beam segments and signal numbers for revealed safe tiles", () => {
    const base = createEmptyBoard(2, 2);
    const target = getTile(base, 0, 0);
    const board = setTile(base, {
      ...target,
      state: "revealed",
      signalCount: 1,
      contrib: { n: 0, s: 0, e: 0, w: 1 }
    });

    render(<BoardCanvas board={board} onReveal={() => undefined} onFlag={() => undefined} tileSize={40} />);

    expect(contextMock.fillRect).toHaveBeenCalled();
    expect(contextMock.fillText).toHaveBeenCalledWith("1", 20, 20);

    const moveToCalls = contextMock.moveTo.mock.calls;
    const lineToCalls = contextMock.lineTo.mock.calls;

    expect(moveToCalls).toContainEqual([6, 20]);
    expect(lineToCalls).toContainEqual([34, 20]);
    expect(contextMock.stroke).toHaveBeenCalled();
  });

  it("draws vertical beams before horizontal beams for crossing tiles", () => {
    const base = createEmptyBoard(1, 1);
    const target = getTile(base, 0, 0);
    const board = setTile(base, {
      ...target,
      state: "revealed",
      signalCount: 2,
      contrib: { n: 1, s: 0, e: 0, w: 1 }
    });

    render(<BoardCanvas board={board} onReveal={() => undefined} onFlag={() => undefined} tileSize={40} />);

    const moveToCalls = contextMock.moveTo.mock.calls;
    const verticalIndex = moveToCalls.findIndex(([x, y]) => x === 20 && y === 6);
    const horizontalIndex = moveToCalls.findIndex(([x, y]) => x === 6 && y === 20);

    expect(verticalIndex).toBeGreaterThanOrEqual(0);
    expect(horizontalIndex).toBeGreaterThanOrEqual(0);
    expect(verticalIndex).toBeLessThan(horizontalIndex);
  });
});
