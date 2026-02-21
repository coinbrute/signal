import { useCallback, useEffect, useState } from "react";

export interface GameTimerState {
  elapsedSeconds: number;
  resetTimer: () => void;
}

export function useGameTimer(active: boolean): GameTimerState {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const resetTimer = useCallback(() => {
    setElapsedSeconds(0);
  }, []);

  useEffect(() => {
    if (!active) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((value) => value + 1);
    }, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [active]);

  return {
    elapsedSeconds,
    resetTimer
  };
}
