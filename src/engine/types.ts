export interface Coord {
  x: number;
  y: number;
}

export interface GridSize {
  width: number;
  height: number;
}

export interface GameConfig {
  size: GridSize;
  transmitters: Coord[];
  blockers?: Coord[];
}

export interface CellState {
  blocked: boolean;
  transmitter: boolean;
  revealed: boolean;
  flagged: boolean;
  signalLines: number;
}

export type GameStatus = "in-progress" | "won" | "lost";

export interface GameState {
  size: GridSize;
  grid: CellState[][];
  hiddenTransmitterCount: number;
  flaggedCount: number;
  status: GameStatus;
}

export type RevealResult =
  | { type: "safe"; signalLines: number }
  | { type: "triggered" }
  | {
      type: "ignored";
      reason: "outcome-set" | "blocked" | "revealed" | "flagged";
    };
