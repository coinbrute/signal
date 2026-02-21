import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GridGame } from "../../src/ui/GridGame";

describe("GridGame", () => {
  it("renders the full grid", () => {
    render(<GridGame />);
    expect(screen.getAllByRole("button", { name: /tile-/ })).toHaveLength(36);
  });

  it("reveals a safe tile and shows its signal count", () => {
    render(<GridGame />);

    fireEvent.click(screen.getByTestId("tile-1-0"));

    expect(screen.getByTestId("tile-1-0")).toHaveTextContent("1");
    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");
  });

  it("tracks timer and move counter", () => {
    vi.useFakeTimers();
    render(<GridGame />);

    expect(screen.getByTestId("timer-text")).toHaveTextContent("Time: 0s");
    expect(screen.getByTestId("moves-text")).toHaveTextContent("Moves: 0");

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId("timer-text")).toHaveTextContent("Time: 2s");

    fireEvent.click(screen.getByTestId("tile-1-0"));
    expect(screen.getByTestId("moves-text")).toHaveTextContent("Moves: 1");
    vi.useRealTimers();
  });

  it("shows game over when revealing a transmitter", () => {
    render(<GridGame />);

    fireEvent.click(screen.getByTestId("tile-1-1"));

    expect(screen.getByTestId("status-text")).toHaveTextContent("Game Over");
    expect(screen.getByTestId("tile-1-1")).toHaveTextContent("X");
  });

  it("handles flagging correctly and does not win on incorrect flags", () => {
    render(<GridGame />);

    const wrongTile = screen.getByTestId("tile-0-0");
    fireEvent.contextMenu(wrongTile);
    expect(wrongTile).toHaveTextContent("⚑");
    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");

    fireEvent.contextMenu(wrongTile);
    expect(wrongTile).toHaveTextContent("");
    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");
  });

  it("detects win when all transmitters are flagged and can restart", () => {
    render(<GridGame />);

    fireEvent.contextMenu(screen.getByTestId("tile-1-1"));
    fireEvent.contextMenu(screen.getByTestId("tile-4-1"));
    fireEvent.contextMenu(screen.getByTestId("tile-2-4"));

    expect(screen.getByTestId("status-text")).toHaveTextContent("You Win");
    expect(screen.getByTestId("win-celebration")).toHaveTextContent("Signal lock acquired.");

    fireEvent.click(screen.getByRole("button", { name: "Restart" }));
    expect(screen.getByTestId("status-text")).toHaveTextContent("In Progress");
    expect(screen.getByTestId("tile-1-1")).toHaveTextContent("");
    expect(screen.getByTestId("moves-text")).toHaveTextContent("Moves: 0");
  });
});
