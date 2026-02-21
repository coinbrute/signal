import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { encodePuzzleCode } from "../../src/game";
import { calculateTileSize } from "../../src/ui/theme";
import { GridGame } from "../../src/ui/GridGame";

type GameState = {
  playMode: string;
  theme: string;
  soundEnabled: boolean;
  prefersReducedMotion: boolean;
  difficulty: string;
  seed: number;
  endlessRound: number;
  endlessScore: number;
  selectedTile: {
    x: number;
    y: number;
  };
  roundStats: {
    safeReveals: number;
    flagPlacements: number;
    correctFlags: number;
    hintsUsed: number;
  };
  board: { width: number; height: number };
  transmitters: Array<{ x: number; y: number }>;
  tiles: Array<{
    x: number;
    y: number;
    state: "hidden" | "revealed" | "flagged";
    signalCount: number;
  }>;
};

function getGameWindow(): Window & { render_game_to_text?: () => string } {
  return window as Window & { render_game_to_text?: () => string };
}

async function waitForGameState(): Promise<GameState> {
  await waitFor(() => expect(getGameWindow().render_game_to_text).toBeDefined());
  return getGameState();
}

function getGameState(): GameState {
  const gameWindow = getGameWindow();
  if (!gameWindow.render_game_to_text) {
    throw new Error("render_game_to_text is not available");
  }
  return JSON.parse(gameWindow.render_game_to_text());
}

function getBoardCanvas(): HTMLCanvasElement {
  return screen.getByTestId("board-canvas") as HTMLCanvasElement;
}

function getBoardKeyboardFrame(): HTMLElement {
  return screen.getByTestId("board-keyboard-frame");
}

function installMatchMediaMock(matches: boolean): void {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({
      matches,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn()
    }))
  });
}

function installLocalStorageMock(initial: Record<string, string> = {}): void {
  const values = new Map<string, string>(Object.entries(initial));

  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, String(value));
      },
      removeItem: (key: string) => {
        values.delete(key);
      },
      clear: () => {
        values.clear();
      }
    }
  });
}

function clickCanvasTile(x: number, y: number): void {
  const canvas = getBoardCanvas();
  const state = getGameState();
  const tileSize = canvas.width / state.board.width;
  fireEvent.click(canvas, {
    clientX: x * tileSize + tileSize / 2,
    clientY: y * tileSize + tileSize / 2
  });
}

function flagCanvasTile(x: number, y: number): void {
  const canvas = getBoardCanvas();
  const state = getGameState();
  const tileSize = canvas.width / state.board.width;
  fireEvent.contextMenu(canvas, {
    clientX: x * tileSize + tileSize / 2,
    clientY: y * tileSize + tileSize / 2
  });
}

function moveKeyboardSelectionTo(targetX: number, targetY: number): void {
  const frame = getBoardKeyboardFrame();
  fireEvent.focus(frame);
  const state = getGameState();

  for (let x = state.selectedTile.x; x < targetX; x += 1) {
    fireEvent.keyDown(frame, { key: "ArrowRight" });
  }
  for (let x = state.selectedTile.x; x > targetX; x -= 1) {
    fireEvent.keyDown(frame, { key: "ArrowLeft" });
  }
  for (let y = state.selectedTile.y; y < targetY; y += 1) {
    fireEvent.keyDown(frame, { key: "ArrowDown" });
  }
  for (let y = state.selectedTile.y; y > targetY; y -= 1) {
    fireEvent.keyDown(frame, { key: "ArrowUp" });
  }
}

describe("GridGame", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
    document.documentElement.removeAttribute("data-theme");
    installMatchMediaMock(false);
    installLocalStorageMock();
    window.localStorage.clear();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a board canvas sized for the default difficulty", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    const canvas = getBoardCanvas();
    const expectedTileSize = calculateTileSize(state.board.width, state.board.height, window.innerWidth);

    expect(canvas.width).toBe(state.board.width * expectedTileSize);
    expect(canvas.height).toBe(state.board.height * expectedTileSize);
  });

  it("reveals a safe tile via canvas click", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    const transmitterKeys = new Set(state.transmitters.map((value) => `${value.x},${value.y}`));
    const safeTile = state.tiles.find((tile) => !transmitterKeys.has(`${tile.x},${tile.y}`));
    expect(safeTile).toBeDefined();

    clickCanvasTile(safeTile!.x, safeTile!.y);

    await waitFor(() => {
      const next = getGameState();
      const tile = next.tiles.find((value) => value.x === safeTile!.x && value.y === safeTile!.y);
      expect(tile?.state).toBe("revealed");
    });

    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");
  });

  it("supports keyboard reveal and flag shortcuts", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    const frame = getBoardKeyboardFrame();
    const transmitterKeys = new Set(state.transmitters.map((value) => `${value.x},${value.y}`));
    const safeTile = state.tiles.find((tile) => !transmitterKeys.has(`${tile.x},${tile.y}`));
    expect(safeTile).toBeDefined();

    moveKeyboardSelectionTo(safeTile!.x, safeTile!.y);
    fireEvent.keyDown(frame, { key: "Enter" });

    await waitFor(() => {
      const next = getGameState();
      const tile = next.tiles.find((value) => value.x === safeTile!.x && value.y === safeTile!.y);
      expect(tile?.state).toBe("revealed");
    });

    const hiddenSafeTile = getGameState().tiles.find(
      (tile) =>
        tile.state === "hidden" &&
        !transmitterKeys.has(`${tile.x},${tile.y}`) &&
        (tile.x !== safeTile!.x || tile.y !== safeTile!.y)
    );
    expect(hiddenSafeTile).toBeDefined();

    moveKeyboardSelectionTo(hiddenSafeTile!.x, hiddenSafeTile!.y);
    fireEvent.keyDown(frame, { key: "f" });

    await waitFor(() => {
      const next = getGameState();
      const tile = next.tiles.find(
        (value) => value.x === hiddenSafeTile!.x && value.y === hiddenSafeTile!.y
      );
      expect(tile?.state).toBe("flagged");
    });
  });

  it("shows timer and tracks move counter", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    const transmitterKeys = new Set(state.transmitters.map((value) => `${value.x},${value.y}`));
    const safeTile = state.tiles.find((tile) => !transmitterKeys.has(`${tile.x},${tile.y}`));
    expect(safeTile).toBeDefined();

    expect(screen.getByTestId("timer-text")).toHaveTextContent("Time: 0s");
    expect(screen.getByTestId("moves-text")).toHaveTextContent("Moves: 0");

    clickCanvasTile(safeTile!.x, safeTile!.y);
    expect(screen.getByTestId("moves-text")).toHaveTextContent("Moves: 1");
  });

  it("shows game over when revealing a transmitter", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    const transmitter = state.transmitters[0];

    clickCanvasTile(transmitter.x, transmitter.y);

    await waitFor(() => expect(screen.getByTestId("status-text")).toHaveTextContent("Game Over"));
    const next = getGameState();
    const tile = next.tiles.find((value) => value.x === transmitter.x && value.y === transmitter.y);
    expect(tile?.state).toBe("revealed");
  });

  it("handles flagging correctly and does not win on incorrect flags", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    const transmitterKeys = new Set(state.transmitters.map((value) => `${value.x},${value.y}`));
    const wrongTile = state.tiles.find((tile) => !transmitterKeys.has(`${tile.x},${tile.y}`));
    expect(wrongTile).toBeDefined();

    flagCanvasTile(wrongTile!.x, wrongTile!.y);
    await waitFor(() => {
      const next = getGameState();
      const tile = next.tiles.find((value) => value.x === wrongTile!.x && value.y === wrongTile!.y);
      expect(tile?.state).toBe("flagged");
    });
    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");

    flagCanvasTile(wrongTile!.x, wrongTile!.y);
    await waitFor(() => {
      const next = getGameState();
      const tile = next.tiles.find((value) => value.x === wrongTile!.x && value.y === wrongTile!.y);
      expect(tile?.state).toBe("hidden");
    });
    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");
  });

  it("detects win when all transmitters are flagged and can restart", async () => {
    render(<GridGame />);
    const state = await waitForGameState();

    for (const transmitter of state.transmitters) {
      flagCanvasTile(transmitter.x, transmitter.y);
    }

    await waitFor(() => expect(screen.getByTestId("status-text")).toHaveTextContent("You Win"));
    expect(screen.getByTestId("win-celebration")).toHaveTextContent("Signal lock acquired.");

    fireEvent.click(screen.getByRole("button", { name: "Restart" }));
    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");
    expect(screen.getByTestId("moves-text")).toHaveTextContent("Moves: 0");
  });

  it("changes board size when selecting a higher difficulty", async () => {
    render(<GridGame />);
    await waitForGameState();

    fireEvent.change(screen.getByTestId("difficulty-select"), { target: { value: "hard" } });
    const state = getGameState();

    expect(state.board.width).toBe(8);
    expect(state.board.height).toBe(8);
    expect(screen.getByTestId("difficulty-meta")).toHaveTextContent("8x8");
  });

  it("loads puzzle state from URL code", async () => {
    const code = encodePuzzleCode({ difficulty: "expert", seed: 13579 });
    window.history.replaceState({}, "", `/?p=${code}`);

    render(<GridGame />);
    const state = await waitForGameState();

    expect(state.difficulty).toBe("expert");
    expect(state.seed).toBe(13579);
    expect(state.board.width).toBe(9);
    expect(screen.getByTestId("puzzle-code")).toHaveTextContent(`Code: ${code}`);
  });

  it("loads puzzle state from manual puzzle code input", async () => {
    render(<GridGame />);
    await waitForGameState();

    const code = encodePuzzleCode({ difficulty: "hard", seed: 24680 });
    fireEvent.change(screen.getByTestId("manual-code-input"), { target: { value: code } });
    fireEvent.click(screen.getByTestId("manual-code-load-btn"));

    await waitFor(() => {
      const state = getGameState();
      expect(state.difficulty).toBe("hard");
      expect(state.seed).toBe(24680);
    });
    expect(screen.getByTestId("manual-code-status")).toHaveTextContent(`Loaded ${code}`);
  });

  it("shows invalid-code feedback when manual puzzle code cannot be parsed", async () => {
    render(<GridGame />);
    await waitForGameState();
    const previous = getGameState();

    fireEvent.change(screen.getByTestId("manual-code-input"), { target: { value: "BAD-CODE" } });
    fireEvent.click(screen.getByTestId("manual-code-load-btn"));

    expect(screen.getByTestId("manual-code-status")).toHaveTextContent("Invalid puzzle code.");
    const next = getGameState();
    expect(next.difficulty).toBe(previous.difficulty);
    expect(next.seed).toBe(previous.seed);
  });

  it("copies a shareable puzzle link", async () => {
    const writeText = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);
    Object.defineProperty(window.navigator, "clipboard", {
      value: { writeText },
      configurable: true
    });

    render(<GridGame />);
    await waitForGameState();
    const expectedCode = screen.getByTestId("puzzle-code").textContent?.replace("Code: ", "");
    expect(expectedCode).toBeTruthy();

    fireEvent.click(screen.getByTestId("copy-link-btn"));

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining(`?p=${expectedCode!}`));
    expect(screen.getByTestId("copy-link-status")).toHaveTextContent("Copied");
  });

  it("auto-advances to next puzzle after win in endless mode", async () => {
    render(<GridGame />);
    await waitForGameState();

    fireEvent.change(screen.getByTestId("mode-select"), { target: { value: "endless" } });
    const endlessState = getGameState();
    expect(endlessState.playMode).toBe("endless");

    for (const transmitter of endlessState.transmitters) {
      flagCanvasTile(transmitter.x, transmitter.y);
    }

    await waitFor(() => expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress"));
    expect(screen.getByTestId("endless-round")).toHaveTextContent("Round: 2");

    const scoreText = screen.getByTestId("endless-score").textContent ?? "";
    const score = Number.parseInt(scoreText.replace("Score: ", ""), 10);
    expect(score).toBeGreaterThan(0);
    expect(screen.getByTestId("endless-last-score")).toHaveTextContent("Last Round: +");
  });

  it("tracks hints used in endless mode", async () => {
    render(<GridGame />);
    await waitForGameState();

    fireEvent.change(screen.getByTestId("mode-select"), { target: { value: "endless" } });
    expect(screen.getByTestId("endless-hints")).toHaveTextContent("Hints: 0");

    fireEvent.click(screen.getByTestId("hint-btn"));

    expect(screen.getByTestId("endless-hints")).toHaveTextContent("Hints: 1");
  });

  it("toggles theme and sound controls", async () => {
    render(<GridGame />);
    await waitForGameState();

    fireEvent.click(screen.getByTestId("theme-toggle-btn"));
    fireEvent.click(screen.getByTestId("sound-toggle-btn"));

    const state = getGameState();
    expect(state.theme).toBe("night");
    expect(state.soundEnabled).toBe(false);
    expect(document.documentElement.getAttribute("data-theme")).toBe("night");
    expect(screen.getByTestId("theme-toggle-btn")).toHaveTextContent("Theme: Night");
    expect(screen.getByTestId("sound-toggle-btn")).toHaveTextContent("Sound: Off");
  });

  it("respects reduced-motion preference for motion and audio defaults", async () => {
    installMatchMediaMock(true);
    render(<GridGame />);
    const state = await waitForGameState();

    expect(state.prefersReducedMotion).toBe(true);
    expect(state.soundEnabled).toBe(false);

    for (const transmitter of state.transmitters) {
      flagCanvasTile(transmitter.x, transmitter.y);
    }

    await waitFor(() => expect(screen.getByTestId("status-text")).toHaveTextContent("You Win"));
    expect(screen.getByTestId("win-celebration")).toHaveClass("celebration-static");
    expect(screen.getByTestId("sound-toggle-btn")).toHaveTextContent("Sound: Off");
  });

  it("renders keyboard accessibility instructions", async () => {
    render(<GridGame />);
    await waitForGameState();

    expect(screen.getByTestId("keyboard-help")).toHaveTextContent("Arrow keys move selection");
    expect(getBoardKeyboardFrame()).toHaveAttribute("aria-describedby", "keyboard-controls-hint");
  });
});
