import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useReducedMotionPreference } from "../../src/hooks/useReducedMotionPreference";

type MatchMediaController = {
  setMatches: (nextValue: boolean) => void;
};

function installMatchMediaMock(initialMatches: boolean): MatchMediaController {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const media = {
    matches: initialMatches,
    media: "(prefers-reduced-motion: reduce)",
    onchange: null,
    addEventListener: (_event: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.add(listener);
    },
    removeEventListener: (_event: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.delete(listener);
    },
    addListener: (listener: (event: MediaQueryListEvent) => void) => {
      listeners.add(listener);
    },
    removeListener: (listener: (event: MediaQueryListEvent) => void) => {
      listeners.delete(listener);
    },
    dispatchEvent: () => true
  } as unknown as MediaQueryList;

  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => media)
  });

  return {
    setMatches: (nextValue: boolean) => {
      (media as { matches: boolean }).matches = nextValue;
      for (const listener of listeners) {
        listener({ matches: nextValue } as MediaQueryListEvent);
      }
    }
  };
}

describe("useReducedMotionPreference", () => {
  it("returns false when matchMedia is unavailable", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: undefined
    });

    const { result } = renderHook(() => useReducedMotionPreference());
    expect(result.current).toBe(false);
  });

  it("reads initial reduced-motion preference from media query", () => {
    installMatchMediaMock(true);

    const { result } = renderHook(() => useReducedMotionPreference());
    expect(result.current).toBe(true);
  });

  it("updates value when reduced-motion media query changes", () => {
    const media = installMatchMediaMock(false);

    const { result } = renderHook(() => useReducedMotionPreference());
    expect(result.current).toBe(false);

    act(() => {
      media.setMatches(true);
    });

    expect(result.current).toBe(true);
  });
});
