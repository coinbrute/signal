import { MouseEvent, useEffect, useMemo, useState } from "react";
import { Board, createEmptyBoard, getTile } from "../core/gridModel";
import { checkWin, flagTile, revealTile } from "../core/gameLogic";
import { computeSignals, placeTransmitters, Position } from "../core/signalEngine";

const BOARD_WIDTH = 6;
const BOARD_HEIGHT = 6;
const TRANSMITTERS: Position[] = [
  { x: 1, y: 1 },
  { x: 4, y: 1 },
  { x: 2, y: 4 }
];

function buildInitialBoard(): Board {
  const empty = createEmptyBoard(BOARD_WIDTH, BOARD_HEIGHT);
  const withTransmitters = placeTransmitters(empty, TRANSMITTERS);
  return computeSignals(withTransmitters);
}

function markWonIfComplete(board: Board): Board {
  if (board.status !== "in-progress") {
    return board;
  }

  if (!checkWin(board)) {
    return board;
  }

  return {
    ...board,
    status: "won"
  };
}

export function GridGame() {
  const [board, setBoard] = useState<Board>(() => buildInitialBoard());

  const statusText = useMemo(() => {
    if (board.status === "lost") {
      return "Game Over: transmitter triggered.";
    }

    if (board.status === "won") {
      return "You Win: all transmitters flagged.";
    }

    return "In Progress";
  }, [board.status]);

  useEffect(() => {
    const payload = {
      note: "origin=(0,0) top-left; +x right; +y down",
      mode: board.status,
      board: { width: board.width, height: board.height },
      transmitters: board.tiles
        .filter((tile) => tile.hasTransmitter)
        .map((tile) => ({ x: tile.x, y: tile.y })),
      tiles: board.tiles.map((tile) => ({
        x: tile.x,
        y: tile.y,
        state: tile.state,
        signalCount: tile.signalCount,
        isBlocker: tile.isBlocker
      }))
    };

    const gameWindow = window as Window & {
      render_game_to_text?: () => string;
      advanceTime?: (ms: number) => void;
    };

    gameWindow.render_game_to_text = () => JSON.stringify(payload);
    gameWindow.advanceTime = () => undefined;
  }, [board]);

  function handleReveal(x: number, y: number): void {
    const result = revealTile(board, x, y);
    setBoard(markWonIfComplete(result.board));
  }

  function handleFlag(event: MouseEvent<HTMLButtonElement>, x: number, y: number): void {
    event.preventDefault();
    setBoard((current) => markWonIfComplete(flagTile(current, x, y)));
  }

  function handleRestart(): void {
    setBoard(buildInitialBoard());
  }

  return (
    <main className="app-shell">
      <header className="header">
        <h1>SIGNAL</h1>
        <p>Left click to reveal. Right click to flag suspected transmitters.</p>
      </header>
      <section className="status-row">
        <strong data-testid="status-text">{statusText}</strong>
        <button type="button" className="restart-btn" onClick={handleRestart}>
          Restart
        </button>
      </section>
      <section
        className="grid-board"
        style={{ gridTemplateColumns: `repeat(${board.width}, minmax(0, 1fr))` }}
        aria-label="signal-grid"
      >
        {board.tiles.map((tile) => {
          const boardTile = getTile(board, tile.x, tile.y);
          const isRevealed = boardTile.state === "revealed";
          const isFlagged = boardTile.state === "flagged";

          let label = "";
          if (isFlagged) {
            label = "F";
          } else if (isRevealed && boardTile.hasTransmitter) {
            label = "X";
          } else if (isRevealed) {
            label = String(boardTile.signalCount);
          }

          return (
            <button
              key={`${tile.x}-${tile.y}`}
              type="button"
              data-testid={`tile-${tile.x}-${tile.y}`}
              aria-label={`tile-${tile.x}-${tile.y}`}
              className={`tile ${isRevealed ? "tile-revealed" : ""} ${isFlagged ? "tile-flagged" : ""}`}
              onClick={() => handleReveal(tile.x, tile.y)}
              onContextMenu={(event) => handleFlag(event, tile.x, tile.y)}
            >
              {label}
            </button>
          );
        })}
      </section>
    </main>
  );
}
