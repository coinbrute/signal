import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useGameTimer } from "../../src/hooks/useGameTimer";

describe("useGameTimer", () => {
  it("increments every second while active", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useGameTimer(true));

    expect(result.current.elapsedSeconds).toBe(0);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(result.current.elapsedSeconds).toBe(3);
    vi.useRealTimers();
  });

  it("stops incrementing when inactive", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ active }) => useGameTimer(active), {
      initialProps: { active: true }
    });

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.elapsedSeconds).toBe(2);

    rerender({ active: false });
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.elapsedSeconds).toBe(2);
    vi.useRealTimers();
  });

  it("resets when resetTimer is called", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useGameTimer(true));

    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(result.current.elapsedSeconds).toBe(4);

    act(() => {
      result.current.resetTimer();
    });
    expect(result.current.elapsedSeconds).toBe(0);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.elapsedSeconds).toBe(1);
    vi.useRealTimers();
  });
});
