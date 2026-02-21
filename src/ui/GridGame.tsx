import { MouseEvent, useEffect, useMemo, useState } from "react";
import { Board, createEmptyBoard, getTile } from "../core/gridModel";
import { checkWin, flagTile, revealTile } from "../core/gameLogic";
import { computeSignals, placeTransmitters, Position } from "../core/signalEngine";
import { useGameTimer } from "../hooks/useGameTimer";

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
  const [moves, setMoves] = useState(0);
  const [hoveredTileKey, setHoveredTileKey] = useState<string | null>(null);
  const { elapsedSeconds, resetTimer } = useGameTimer(board.status === "in-progress");

  const statusText = useMemo(() => {
    if (board.status === "lost") {
      return "Game Over: transmitter triggered.";
    }

    if (board.status === "won") {
      return "You Win: all transmitters flagged.";
    }

    return "In Progress";
  }, [board.status]);

  const celebrationText = useMemo(() => {
    if (board.status === "won") {
      return "Signal lock acquired.";
    }

    return "";
  }, [board.status]);

  useEffect(() => {
    const payload = {
      note: "origin=(0,0) top-left; +x right; +y down",
      mode: board.status,
      timerSeconds: elapsedSeconds,
      moves,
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
  }, [board, elapsedSeconds, moves]);

  function handleReveal(x: number, y: number): void {
    const tileBefore = getTile(board, x, y);
    const result = revealTile(board, x, y);
    const nextBoard = markWonIfComplete(result.board);
    setBoard(nextBoard);

    const tileAfter = getTile(nextBoard, x, y);
    if (tileBefore.state !== tileAfter.state || board.status !== nextBoard.status) {
      setMoves((value) => value + 1);
    }
  }

  function handleFlag(event: MouseEvent<HTMLButtonElement>, x: number, y: number): void {
    event.preventDefault();
    setBoard((current) => {
      const currentTile = getTile(current, x, y);
      const next = markWonIfComplete(flagTile(current, x, y));
      const nextTile = getTile(next, x, y);
      if (currentTile.state !== nextTile.state || current.status !== next.status) {
        setMoves((value) => value + 1);
      }
      return next;
    });
  }

  function handleRestart(): void {
    setBoard(buildInitialBoard());
    setMoves(0);
    resetTimer();
    setHoveredTileKey(null);
  }

  return (
    <main className="app-shell">
      <header className="header">
        <h1>SIGNAL</h1>
        <p>Left click to reveal. Right click to flag suspected transmitters.</p>
      </header>
      <section className="status-row">
        <strong data-testid="status-text">{statusText}</strong>
        <div className="meta-row">
          <span data-testid="timer-text">Time: {elapsedSeconds}s</span>
          <span data-testid="moves-text">Moves: {moves}</span>
          <button type="button" className="restart-btn" onClick={handleRestart}>
            Restart
          </button>
        </div>
      </section>
      {board.status === "won" ? (
        <section className="celebration" data-testid="win-celebration">
          <div className="celebration-text">{celebrationText}</div>
          <div className="celebration-sparkles" aria-hidden>
            * * * * *
          </div>
        </section>
      ) : null}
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
            label = "⚑";
          } else if (isRevealed && boardTile.hasTransmitter) {
            label = "X";
          } else if (isRevealed) {
            label = String(boardTile.signalCount);
          }

          const key = `${tile.x}-${tile.y}`;
          const isHovered = hoveredTileKey === key;

          return (
            <button
              key={key}
              type="button"
              data-testid={`tile-${key}`}
              aria-label={`tile-${key}`}
              className={`tile ${isRevealed ? "tile-revealed" : ""} ${isFlagged ? "tile-flagged" : ""} ${
                isHovered ? "tile-hovered" : ""
              }`}
              onClick={() => handleReveal(tile.x, tile.y)}
              onContextMenu={(event) => handleFlag(event, tile.x, tile.y)}
              onMouseEnter={() => setHoveredTileKey(key)}
              onMouseLeave={() => setHoveredTileKey(null)}
            >
              {isFlagged ? <span className="flag-icon">{label}</span> : label}
            </button>
          );
        })}
      </section>
    </main>
  );
}
