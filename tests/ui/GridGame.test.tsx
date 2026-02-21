import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { encodePuzzleCode } from "../../src/game";
import { GridGame } from "../../src/ui/GridGame";

type GameState = {
  playMode: string;
  theme: string;
  soundEnabled: boolean;
  difficulty: string;
  seed: number;
  endlessRound: number;
  endlessScore: number;
  roundStats: {
    safeReveals: number;
    flagPlacements: number;
    correctFlags: number;
    hintsUsed: number;
  };
  board: { width: number; height: number };
  transmitters: Array<{ x: number; y: number }>;
  tiles: Array<{ x: number; y: number; signalCount: number }>;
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

function tileId(x: number, y: number): string {
  return `tile-${x}-${y}`;
}

describe("GridGame", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
    document.documentElement.removeAttribute("data-theme");
  });

  it("renders the full grid for default difficulty", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    expect(screen.getAllByRole("button", { name: /tile-/ })).toHaveLength(
      state.board.width * state.board.height
    );
  });

  it("reveals a safe tile and shows its signal count", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    const transmitterKeys = new Set(state.transmitters.map((value) => `${value.x},${value.y}`));
    const safeTile = state.tiles.find((tile) => !transmitterKeys.has(`${tile.x},${tile.y}`));
    expect(safeTile).toBeDefined();

    fireEvent.click(screen.getByTestId(tileId(safeTile!.x, safeTile!.y)));

    expect(screen.getByTestId(tileId(safeTile!.x, safeTile!.y))).toHaveTextContent(
      String(safeTile!.signalCount)
    );
    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");
  });

  it("shows timer and tracks move counter", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    const transmitterKeys = new Set(state.transmitters.map((value) => `${value.x},${value.y}`));
    const safeTile = state.tiles.find((tile) => !transmitterKeys.has(`${tile.x},${tile.y}`));
    expect(safeTile).toBeDefined();

    expect(screen.getByTestId("timer-text")).toHaveTextContent("Time: 0s");
    expect(screen.getByTestId("moves-text")).toHaveTextContent("Moves: 0");

    fireEvent.click(screen.getByTestId(tileId(safeTile!.x, safeTile!.y)));
    expect(screen.getByTestId("moves-text")).toHaveTextContent("Moves: 1");
  });

  it("shows game over when revealing a transmitter", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    const transmitter = state.transmitters[0];

    fireEvent.click(screen.getByTestId(tileId(transmitter.x, transmitter.y)));

    expect(screen.getByTestId("status-text")).toHaveTextContent("Game Over");
    expect(screen.getByTestId(tileId(transmitter.x, transmitter.y))).toHaveTextContent("X");
  });

  it("handles flagging correctly and does not win on incorrect flags", async () => {
    render(<GridGame />);
    const state = await waitForGameState();
    const transmitterKeys = new Set(state.transmitters.map((value) => `${value.x},${value.y}`));
    const wrongTile = state.tiles.find((tile) => !transmitterKeys.has(`${tile.x},${tile.y}`));
    expect(wrongTile).toBeDefined();

    const tileElement = screen.getByTestId(tileId(wrongTile!.x, wrongTile!.y));
    fireEvent.contextMenu(tileElement);
    expect(tileElement).toHaveTextContent("⚑");
    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");

    fireEvent.contextMenu(tileElement);
    expect(tileElement).toHaveTextContent("");
    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");
  });

  it("detects win when all transmitters are flagged and can restart", async () => {
    render(<GridGame />);
    const state = await waitForGameState();

    for (const transmitter of state.transmitters) {
      fireEvent.contextMenu(screen.getByTestId(tileId(transmitter.x, transmitter.y)));
    }

    expect(screen.getByTestId("status-text")).toHaveTextContent("You Win");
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
      fireEvent.contextMenu(screen.getByTestId(tileId(transmitter.x, transmitter.y)));
    }

    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");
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
});
