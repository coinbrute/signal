import { ChangeEvent, MouseEvent, useEffect, useMemo, useState } from "react";
import { getTile } from "../core/gridModel";
import { checkWin, flagTile, revealTile } from "../core/gameLogic";
import { useGameTimer } from "../hooks/useGameTimer";
import {
  buildPuzzleShareUrl,
  createPuzzleSession,
  DIFFICULTY_PRESETS,
  DIFFICULTY_PRESET_ORDER,
  DifficultyPresetKey,
  encodePuzzleCode,
  getDefaultSeedForDifficulty,
  PuzzleSession,
  readPuzzleCodeFromUrl
} from "../game";

type CopyStatus = "idle" | "copied" | "error";

interface InitialSelection {
  difficulty: DifficultyPresetKey;
  seed: number;
}

function resolveInitialSelection(): InitialSelection {
  if (typeof window !== "undefined") {
    const decoded = readPuzzleCodeFromUrl(window.location.href);
    if (decoded) {
      return decoded;
    }
  }

  return {
    difficulty: "easy",
    seed: getDefaultSeedForDifficulty("easy")
  };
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
  const [initialSelection] = useState<InitialSelection>(() => resolveInitialSelection());
  const [difficultyKey, setDifficultyKey] = useState<DifficultyPresetKey>(initialSelection.difficulty);
  const [puzzleSeed, setPuzzleSeed] = useState(initialSelection.seed);
  const [session, setSession] = useState<PuzzleSession>(() =>
    createPuzzleSession(initialSelection.difficulty, initialSelection.seed)
  );
  const [moves, setMoves] = useState(0);
  const [hoveredTileKey, setHoveredTileKey] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const { elapsedSeconds, resetTimer } = useGameTimer(session.board.status === "in-progress");
  const board = session.board;
  const activePreset = DIFFICULTY_PRESETS[difficultyKey];
  const puzzleCode = useMemo(
    () =>
      encodePuzzleCode({
        difficulty: difficultyKey,
        seed: puzzleSeed
      }),
    [difficultyKey, puzzleSeed]
  );
  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return "";
    }

    return buildPuzzleShareUrl(window.location.href, {
      difficulty: difficultyKey,
      seed: puzzleSeed
    });
  }, [difficultyKey, puzzleSeed]);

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
    if (typeof window === "undefined") {
      return;
    }

    const url = buildPuzzleShareUrl(window.location.href, {
      difficulty: difficultyKey,
      seed: puzzleSeed
    });
    window.history.replaceState({}, "", url);
  }, [difficultyKey, puzzleSeed]);

  useEffect(() => {
    const payload = {
      note: "origin=(0,0) top-left; +x right; +y down",
      mode: board.status,
      difficulty: difficultyKey,
      seed: puzzleSeed,
      puzzleCode,
      shareUrl,
      targetDeductionDepth: activePreset.deductionDepth,
      generatorAttempts: session.attempts,
      relaxedConstraints: session.relaxedConstraints,
      difficultyScore: session.score,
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
  }, [
    activePreset.deductionDepth,
    board,
    difficultyKey,
    elapsedSeconds,
    moves,
    puzzleCode,
    puzzleSeed,
    session.attempts,
    session.relaxedConstraints,
    session.score,
    shareUrl
  ]);

  function handleReveal(x: number, y: number): void {
    const tileBefore = getTile(board, x, y);
    const result = revealTile(board, x, y);
    const nextBoard = markWonIfComplete(result.board);
    setSession((current) => ({
      ...current,
      board: nextBoard
    }));

    const tileAfter = getTile(nextBoard, x, y);
    if (tileBefore.state !== tileAfter.state || board.status !== nextBoard.status) {
      setMoves((value) => value + 1);
    }
  }

  function handleFlag(event: MouseEvent<HTMLButtonElement>, x: number, y: number): void {
    event.preventDefault();
    setSession((current) => {
      const currentTile = getTile(current.board, x, y);
      const next = markWonIfComplete(flagTile(current.board, x, y));
      const nextTile = getTile(next, x, y);
      if (currentTile.state !== nextTile.state || current.board.status !== next.status) {
        setMoves((value) => value + 1);
      }
      return {
        ...current,
        board: next
      };
    });
  }

  function refreshBoard(nextDifficulty: DifficultyPresetKey, nextSeed: number): void {
    setSession(createPuzzleSession(nextDifficulty, nextSeed));
    setMoves(0);
    resetTimer();
    setHoveredTileKey(null);
    setCopyStatus("idle");
  }

  function handleRestart(): void {
    const nextSeed = (puzzleSeed + 1) >>> 0;
    setPuzzleSeed(nextSeed);
    refreshBoard(difficultyKey, nextSeed);
  }

  function handleDifficultyChange(event: ChangeEvent<HTMLSelectElement>): void {
    const nextDifficulty = event.target.value as DifficultyPresetKey;
    const nextSeed = getDefaultSeedForDifficulty(nextDifficulty);
    setDifficultyKey(nextDifficulty);
    setPuzzleSeed(nextSeed);
    refreshBoard(nextDifficulty, nextSeed);
  }

  async function handleCopyLink(): Promise<void> {
    if (!shareUrl || !navigator.clipboard?.writeText) {
      setCopyStatus("error");
      return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  return (
    <main className="app-shell">
      <header className="header">
        <h1>SIGNAL</h1>
        <p>Left click to reveal. Right click to flag suspected transmitters.</p>
        <div className="difficulty-row">
          <label htmlFor="difficulty-select">Difficulty:</label>
          <select
            id="difficulty-select"
            data-testid="difficulty-select"
            value={difficultyKey}
            onChange={handleDifficultyChange}
          >
            {DIFFICULTY_PRESET_ORDER.map((key) => (
              <option key={key} value={key}>
                {DIFFICULTY_PRESETS[key].label}
              </option>
            ))}
          </select>
          <span data-testid="difficulty-meta">
            {activePreset.width}x{activePreset.height} | {activePreset.transmitters} transmitters | depth{" "}
            {activePreset.deductionDepth}
          </span>
        </div>
        <div className="share-row">
          <span data-testid="puzzle-code">Code: {puzzleCode}</span>
          <button type="button" className="share-btn" data-testid="copy-link-btn" onClick={handleCopyLink}>
            Copy Link
          </button>
          {copyStatus === "copied" ? (
            <span className="share-status" data-testid="copy-link-status">
              Copied
            </span>
          ) : null}
          {copyStatus === "error" ? (
            <span className="share-status share-status-error" data-testid="copy-link-status">
              Clipboard unavailable
            </span>
          ) : null}
        </div>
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
