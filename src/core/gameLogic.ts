import { Board, getTile, setTile } from "./gridModel";

export interface RevealTileResult {
  board: Board;
  outcome: "safe" | "game-over" | "ignored";
  signalCount?: number;
}

function setBoardStatus(board: Board, status: Board["status"]): Board {
  if (board.status === status) {
    return board;
  }

  return {
    ...board,
    status
  };
}

export function revealTile(board: Board, x: number, y: number): RevealTileResult {
  if (board.status !== "in-progress") {
    return { board, outcome: "ignored" };
  }

  const tile = getTile(board, x, y);
  if (tile.state === "revealed" || tile.state === "flagged") {
    return { board, outcome: "ignored" };
  }

  const revealedBoard = setTile(board, {
    ...tile,
    state: "revealed"
  });

  if (tile.hasTransmitter) {
    return {
      board: setBoardStatus(revealedBoard, "lost"),
      outcome: "game-over"
    };
  }

  return {
    board: revealedBoard,
    outcome: "safe",
    signalCount: tile.signalCount
  };
}

export function flagTile(board: Board, x: number, y: number): Board {
  if (board.status !== "in-progress") {
    return board;
  }

  const tile = getTile(board, x, y);
  if (tile.state === "revealed") {
    return board;
  }

  const nextState = tile.state === "flagged" ? "hidden" : "flagged";
  return setTile(board, {
    ...tile,
    state: nextState
  });
}

export function checkWin(board: Board): boolean {
  if (board.status === "lost") {
    return false;
  }

  let transmitters = 0;
  let flaggedTransmitters = 0;
  let incorrectFlags = 0;

  for (const tile of board.tiles) {
    if (tile.hasTransmitter) {
      transmitters += 1;
    }
    if (tile.state === "flagged") {
      if (tile.hasTransmitter) {
        flaggedTransmitters += 1;
      } else {
        incorrectFlags += 1;
      }
    }
  }

  return incorrectFlags === 0 && flaggedTransmitters === transmitters;
}
