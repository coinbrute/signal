import { ChangeEvent, KeyboardEvent, useEffect, useMemo, useState } from "react";
import { Board, getTile } from "../core/gridModel";
import { checkWin, flagTile, revealTile } from "../core/gameLogic";
import { useGameTimer } from "../hooks/useGameTimer";
import { useReducedMotionPreference } from "../hooks/useReducedMotionPreference";
import { useSoundEffects } from "../hooks/useSoundEffects";
import { useTheme } from "../hooks/useTheme";
import { BoardCanvas, type TileIndex } from "./components/BoardCanvas";
import {
  buildPuzzleShareUrl,
  calculateAccuracy,
  calculateRoundScore,
  createPuzzleSession,
  decodePuzzleCode,
  DIFFICULTY_PRESETS,
  DIFFICULTY_PRESET_ORDER,
  DifficultyPresetKey,
  encodePuzzleCode,
  getDefaultSeedForDifficulty,
  PuzzleSession,
  readPuzzleCodeFromUrl
} from "../game";

type CopyStatus = "idle" | "copied" | "error";
type PuzzleLoadStatus = "idle" | "loaded" | "error";
type PlayMode = "classic" | "endless";

interface RoundStats {
  safeReveals: number;
  flagPlacements: number;
  correctFlags: number;
  hintsUsed: number;
}

interface InitialSelection {
  difficulty: DifficultyPresetKey;
  seed: number;
}

const EMPTY_ROUND_STATS: RoundStats = {
  safeReveals: 0,
  flagPlacements: 0,
  correctFlags: 0,
  hintsUsed: 0
};

const DEFAULT_SELECTED_TILE: TileIndex = { x: 0, y: 0 };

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

interface GameHeaderProps {
  theme: "mist" | "night";
  soundEnabled: boolean;
  playMode: PlayMode;
  onModeChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  difficultyKey: DifficultyPresetKey;
  onDifficultyChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  activePreset: (typeof DIFFICULTY_PRESETS)[DifficultyPresetKey];
  puzzleCode: string;
  copyStatus: CopyStatus;
  onCopyLink: () => Promise<void>;
  manualCodeInput: string;
  onManualCodeInputChange: (value: string) => void;
  onManualCodeLoad: () => void;
  puzzleLoadStatus: PuzzleLoadStatus;
  puzzleLoadMessage: string;
  onToggleTheme: () => void;
  onToggleSound: () => void;
}

function GameHeader({
  theme,
  soundEnabled,
  playMode,
  onModeChange,
  difficultyKey,
  onDifficultyChange,
  activePreset,
  puzzleCode,
  copyStatus,
  onCopyLink,
  manualCodeInput,
  onManualCodeInputChange,
  onManualCodeLoad,
  puzzleLoadStatus,
  puzzleLoadMessage,
  onToggleTheme,
  onToggleSound
}: GameHeaderProps) {
  return (
    <header className="header">
      <h1>SIGNAL</h1>
      <p>Left click to reveal. Right click to flag suspected transmitters.</p>
      <div className="release-controls">
        <button type="button" className="theme-btn" data-testid="theme-toggle-btn" onClick={onToggleTheme}>
          Theme: {theme === "mist" ? "Mist" : "Night"}
        </button>
        <button type="button" className="sound-btn" data-testid="sound-toggle-btn" onClick={onToggleSound}>
          Sound: {soundEnabled ? "On" : "Off"}
        </button>
      </div>
      <div className="mode-row">
        <label htmlFor="mode-select">Mode:</label>
        <select id="mode-select" data-testid="mode-select" value={playMode} onChange={onModeChange}>
          <option value="classic">Classic</option>
          <option value="endless">Endless</option>
        </select>
      </div>
      <div className="difficulty-row">
        <label htmlFor="difficulty-select">Difficulty:</label>
        <select
          id="difficulty-select"
          data-testid="difficulty-select"
          value={difficultyKey}
          onChange={onDifficultyChange}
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
        <button type="button" className="share-btn" data-testid="copy-link-btn" onClick={onCopyLink}>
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
      <div className="code-load-row">
        <label htmlFor="manual-code-input">Load Code:</label>
        <input
          id="manual-code-input"
          data-testid="manual-code-input"
          type="text"
          value={manualCodeInput}
          onChange={(event) => onManualCodeInputChange(event.target.value)}
          placeholder="S1-easy-ABC"
          autoCapitalize="characters"
          spellCheck={false}
        />
        <button
          type="button"
          className="share-btn"
          data-testid="manual-code-load-btn"
          onClick={onManualCodeLoad}
        >
          Load
        </button>
        {puzzleLoadStatus === "loaded" ? (
          <span className="share-status" data-testid="manual-code-status">
            {puzzleLoadMessage}
          </span>
        ) : null}
        {puzzleLoadStatus === "error" ? (
          <span className="share-status share-status-error" data-testid="manual-code-status">
            {puzzleLoadMessage}
          </span>
        ) : null}
      </div>
      <p className="keyboard-help" id="keyboard-controls-hint" data-testid="keyboard-help">
        Keyboard: Arrow keys move selection, Enter/Space reveal, F flag, H hint, R restart.
      </p>
    </header>
  );
}

export function GridGame() {
  const [initialSelection] = useState<InitialSelection>(() => resolveInitialSelection());
  const [playMode, setPlayMode] = useState<PlayMode>("classic");
  const [difficultyKey, setDifficultyKey] = useState<DifficultyPresetKey>(initialSelection.difficulty);
  const [puzzleSeed, setPuzzleSeed] = useState(initialSelection.seed);
  const [session, setSession] = useState<PuzzleSession>(() =>
    createPuzzleSession(initialSelection.difficulty, initialSelection.seed)
  );
  const [roundStats, setRoundStats] = useState<RoundStats>(EMPTY_ROUND_STATS);
  const [endlessRound, setEndlessRound] = useState(1);
  const [endlessScore, setEndlessScore] = useState(0);
  const [lastRoundScore, setLastRoundScore] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const [manualCodeInput, setManualCodeInput] = useState("");
  const [puzzleLoadStatus, setPuzzleLoadStatus] = useState<PuzzleLoadStatus>("idle");
  const [puzzleLoadMessage, setPuzzleLoadMessage] = useState("");
  const [selectedTile, setSelectedTile] = useState<TileIndex>(DEFAULT_SELECTED_TILE);
  const prefersReducedMotion = useReducedMotionPreference();
  const { theme, toggleTheme } = useTheme();
  const { soundEnabled, toggleSound, playEffect } = useSoundEffects();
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
  const roundAccuracy = useMemo(
    () =>
      calculateAccuracy({
        elapsedSeconds,
        ...roundStats
      }),
    [elapsedSeconds, roundStats]
  );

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
    setManualCodeInput(puzzleCode);
  }, [puzzleCode]);

  useEffect(() => {
    setSelectedTile((previous) => ({
      x: Math.min(Math.max(0, previous.x), board.width - 1),
      y: Math.min(Math.max(0, previous.y), board.height - 1)
    }));
  }, [board.height, board.width]);

  useEffect(() => {
    const payload = {
      note: "origin=(0,0) top-left; +x right; +y down",
      mode: board.status,
      playMode,
      theme,
      soundEnabled,
      prefersReducedMotion,
      difficulty: difficultyKey,
      seed: puzzleSeed,
      puzzleCode,
      shareUrl,
      roundStats,
      roundAccuracy,
      endlessRound,
      endlessScore,
      lastRoundScore,
      targetDeductionDepth: activePreset.deductionDepth,
      generatorAttempts: session.attempts,
      relaxedConstraints: session.relaxedConstraints,
      difficultyScore: session.score,
      timerSeconds: elapsedSeconds,
      moves,
      selectedTile,
      board: { width: board.width, height: board.height },
      transmitters: board.tiles
        .filter((tile) => tile.hasTransmitter)
        .map((tile) => ({ x: tile.x, y: tile.y })),
      tiles: board.tiles.map((tile) => ({
        x: tile.x,
        y: tile.y,
        state: tile.state,
        signalCount: tile.signalCount,
        isBlocker: tile.isBlocker,
        contrib: tile.contrib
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
    endlessRound,
    endlessScore,
    elapsedSeconds,
    lastRoundScore,
    playMode,
    prefersReducedMotion,
    moves,
    puzzleCode,
    puzzleSeed,
    selectedTile,
    roundAccuracy,
    roundStats,
    session.attempts,
    session.relaxedConstraints,
    session.score,
    shareUrl,
    soundEnabled,
    theme
  ]);

  function refreshBoard(
    nextDifficulty: DifficultyPresetKey,
    nextSeed: number,
    options?: { keepEndlessProgress?: boolean }
  ): void {
    setSession(createPuzzleSession(nextDifficulty, nextSeed));
    setRoundStats(EMPTY_ROUND_STATS);
    setMoves(0);
    resetTimer();
    setCopyStatus("idle");

    if (!options?.keepEndlessProgress) {
      setEndlessRound(1);
      setEndlessScore(0);
      setLastRoundScore(null);
    }
  }

  function advanceEndlessRound(nextStats: RoundStats): void {
    const roundScore = calculateRoundScore({
      elapsedSeconds,
      ...nextStats
    });
    playEffect("advance");
    setEndlessScore((value) => value + roundScore);
    setLastRoundScore(roundScore);
    setEndlessRound((value) => value + 1);

    const nextSeed = (puzzleSeed + 1) >>> 0;
    setPuzzleSeed(nextSeed);
    refreshBoard(difficultyKey, nextSeed, { keepEndlessProgress: true });
  }

  function shouldAdvanceEndless(nextBoard: Board, nextStats: RoundStats): boolean {
    if (playMode !== "endless") {
      return false;
    }

    if (board.status === "won" || nextBoard.status !== "won") {
      return false;
    }

    advanceEndlessRound(nextStats);
    return true;
  }

  function handleReveal(x: number, y: number): void {
    const tileBefore = getTile(board, x, y);
    const result = revealTile(board, x, y);
    const nextBoard = markWonIfComplete(result.board);
    const tileAfter = getTile(nextBoard, x, y);
    let nextStats = roundStats;
    if (
      tileBefore.state !== tileAfter.state &&
      tileAfter.state === "revealed" &&
      !tileAfter.hasTransmitter
    ) {
      playEffect("reveal");
      nextStats = {
        ...roundStats,
        safeReveals: roundStats.safeReveals + 1
      };
      setRoundStats(nextStats);
    } else if (tileBefore.state !== tileAfter.state && tileAfter.hasTransmitter) {
      playEffect("lose");
    }

    if (board.status !== "won" && nextBoard.status === "won") {
      playEffect("win");
    }

    if (tileBefore.state !== tileAfter.state || board.status !== nextBoard.status) {
      setMoves((value) => value + 1);
    }

    if (shouldAdvanceEndless(nextBoard, nextStats)) {
      return;
    }

    setSession({
      ...session,
      board: nextBoard
    });
  }

  function handleFlag(x: number, y: number): void {
    const tileBefore = getTile(board, x, y);
    const nextBoard = markWonIfComplete(flagTile(board, x, y));
    const tileAfter = getTile(nextBoard, x, y);

    let nextStats = roundStats;
    if (tileBefore.state === "hidden" && tileAfter.state === "flagged") {
      playEffect("flag");
      nextStats = {
        ...roundStats,
        flagPlacements: roundStats.flagPlacements + 1,
        correctFlags: roundStats.correctFlags + (tileBefore.hasTransmitter ? 1 : 0)
      };
      setRoundStats(nextStats);
    } else if (tileBefore.state === "flagged" && tileAfter.state === "hidden") {
      playEffect("flag");
    }

    if (tileBefore.state !== tileAfter.state || board.status !== nextBoard.status) {
      setMoves((value) => value + 1);
    }

    if (shouldAdvanceEndless(nextBoard, nextStats)) {
      return;
    }

    setSession({
      ...session,
      board: nextBoard
    });
  }

  function handleRestart(): void {
    playEffect("ui");
    const nextSeed = (puzzleSeed + 1) >>> 0;
    setPuzzleSeed(nextSeed);
    refreshBoard(difficultyKey, nextSeed);
  }

  function handleDifficultyChange(event: ChangeEvent<HTMLSelectElement>): void {
    playEffect("ui");
    const nextDifficulty = event.target.value as DifficultyPresetKey;
    const nextSeed = getDefaultSeedForDifficulty(nextDifficulty);
    setDifficultyKey(nextDifficulty);
    setPuzzleSeed(nextSeed);
    refreshBoard(nextDifficulty, nextSeed);
  }

  function handleModeChange(event: ChangeEvent<HTMLSelectElement>): void {
    const nextMode = event.target.value as PlayMode;
    if (nextMode === playMode) {
      return;
    }

    playEffect("ui");
    setPlayMode(nextMode);
    const nextSeed = getDefaultSeedForDifficulty(difficultyKey);
    setPuzzleSeed(nextSeed);
    refreshBoard(difficultyKey, nextSeed);
  }

  function handleHint(): void {
    if (board.status !== "in-progress") {
      return;
    }

    const hintTile = board.tiles.find(
      (tile) => tile.state === "hidden" && !tile.hasTransmitter && !tile.isBlocker
    );
    if (!hintTile) {
      return;
    }

    const tileBefore = getTile(board, hintTile.x, hintTile.y);
    const result = revealTile(board, hintTile.x, hintTile.y);
    const nextBoard = markWonIfComplete(result.board);
    const tileAfter = getTile(nextBoard, hintTile.x, hintTile.y);

    let nextStats = roundStats;
    if (tileBefore.state !== tileAfter.state) {
      playEffect("hint");
      nextStats = {
        ...roundStats,
        safeReveals: roundStats.safeReveals + (tileAfter.hasTransmitter ? 0 : 1),
        hintsUsed: roundStats.hintsUsed + 1
      };
      setRoundStats(nextStats);
      setMoves((value) => value + 1);
    }

    if (shouldAdvanceEndless(nextBoard, nextStats)) {
      return;
    }

    setSession({
      ...session,
      board: nextBoard
    });
  }

  async function handleCopyLink(): Promise<void> {
    if (!shareUrl || !navigator.clipboard?.writeText) {
      setCopyStatus("error");
      return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      playEffect("ui");
      setCopyStatus("copied");
    } catch {
      setCopyStatus("error");
    }
  }

  function handleManualCodeLoad(): void {
    const decoded = decodePuzzleCode(manualCodeInput);
    if (!decoded) {
      setPuzzleLoadStatus("error");
      setPuzzleLoadMessage("Invalid puzzle code.");
      return;
    }

    playEffect("ui");
    setDifficultyKey(decoded.difficulty);
    setPuzzleSeed(decoded.seed);
    refreshBoard(decoded.difficulty, decoded.seed);
    setPuzzleLoadStatus("loaded");
    setPuzzleLoadMessage(`Loaded ${encodePuzzleCode(decoded)}`);
  }

  function moveSelection(dx: number, dy: number): void {
    setSelectedTile((previous) => ({
      x: Math.min(Math.max(0, previous.x + dx), board.width - 1),
      y: Math.min(Math.max(0, previous.y + dy), board.height - 1)
    }));
  }

  function handleBoardKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    switch (event.key) {
      case "ArrowUp":
        event.preventDefault();
        moveSelection(0, -1);
        return;
      case "ArrowDown":
        event.preventDefault();
        moveSelection(0, 1);
        return;
      case "ArrowLeft":
        event.preventDefault();
        moveSelection(-1, 0);
        return;
      case "ArrowRight":
        event.preventDefault();
        moveSelection(1, 0);
        return;
      case "Enter":
      case " ":
        event.preventDefault();
        handleReveal(selectedTile.x, selectedTile.y);
        return;
      default:
        break;
    }

    const key = event.key.toLowerCase();
    if (key === "f") {
      event.preventDefault();
      handleFlag(selectedTile.x, selectedTile.y);
    } else if (key === "h") {
      event.preventDefault();
      handleHint();
    } else if (key === "r") {
      event.preventDefault();
      handleRestart();
    }
  }

  return (
    <main className="app-shell">
      <GameHeader
        theme={theme}
        soundEnabled={soundEnabled}
        playMode={playMode}
        onModeChange={handleModeChange}
        difficultyKey={difficultyKey}
        onDifficultyChange={handleDifficultyChange}
        activePreset={activePreset}
        puzzleCode={puzzleCode}
        copyStatus={copyStatus}
        onCopyLink={handleCopyLink}
        manualCodeInput={manualCodeInput}
        onManualCodeInputChange={setManualCodeInput}
        onManualCodeLoad={handleManualCodeLoad}
        puzzleLoadStatus={puzzleLoadStatus}
        puzzleLoadMessage={puzzleLoadMessage}
        onToggleTheme={toggleTheme}
        onToggleSound={toggleSound}
      />
      {playMode === "endless" ? (
        <section className="endless-row" data-testid="endless-panel">
          <span data-testid="endless-round">Round: {endlessRound}</span>
          <span data-testid="endless-score">Score: {endlessScore}</span>
          <span data-testid="endless-accuracy">Accuracy: {Math.round(roundAccuracy * 100)}%</span>
          <span data-testid="endless-hints">Hints: {roundStats.hintsUsed}</span>
          {lastRoundScore !== null ? (
            <span data-testid="endless-last-score">Last Round: +{lastRoundScore}</span>
          ) : null}
        </section>
      ) : null}
      <section className="status-row">
        <strong data-testid="status-text">{statusText}</strong>
        <div className="meta-row">
          <span data-testid="timer-text">Time: {elapsedSeconds}s</span>
          <span data-testid="moves-text">Moves: {moves}</span>
          <button type="button" className="hint-btn" data-testid="hint-btn" onClick={handleHint}>
            Hint
          </button>
          <button type="button" className="restart-btn" onClick={handleRestart}>
            Restart
          </button>
        </div>
      </section>
      {board.status === "won" ? (
        <section
          className={`celebration${prefersReducedMotion ? " celebration-static" : ""}`}
          data-testid="win-celebration"
        >
          <div className="celebration-text">{celebrationText}</div>
          <div className="celebration-sparkles" aria-hidden>
            * * * * *
          </div>
        </section>
      ) : null}
      <div
        className="board-keyboard-frame"
        data-testid="board-keyboard-frame"
        tabIndex={0}
        role="application"
        aria-label="Signal board keyboard controls"
        aria-describedby="keyboard-controls-hint"
        onKeyDown={handleBoardKeyDown}
      >
        <BoardCanvas
          board={board}
          onReveal={handleReveal}
          onFlag={handleFlag}
          selectedTile={selectedTile}
          onSelectedTileChange={setSelectedTile}
          reducedMotion={prefersReducedMotion}
        />
      </div>
    </main>
  );
}
