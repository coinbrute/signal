import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useSoundEffects } from "../../src/hooks/useSoundEffects";

type MockAudioEnvironment = {
  createOscillator: ReturnType<typeof vi.fn>;
  createGain: ReturnType<typeof vi.fn>;
};

function installAudioContextMock(): MockAudioEnvironment {
  const createOscillator = vi.fn(() => ({
    type: "sine",
    frequency: { value: 0 },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn()
  }));
  const createGain = vi.fn(() => ({
    gain: { value: 0 },
    connect: vi.fn()
  }));

  class MockAudioContext {
    currentTime = 0;
    state: AudioContextState = "running";
    destination = {};

    createOscillator = createOscillator;
    createGain = createGain;
    resume = vi.fn().mockResolvedValue(undefined);
    close = vi.fn().mockResolvedValue(undefined);
  }

  Object.defineProperty(window, "AudioContext", {
    value: MockAudioContext,
    configurable: true
  });

  return {
    createOscillator,
    createGain
  };
}

function installMatchMediaMock(matches: boolean): void {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn(() => ({
      matches,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn()
    }))
  });
}

function installLocalStorageMock(initial: Record<string, string> = {}): void {
  const values = new Map<string, string>(Object.entries(initial));

  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, String(value));
      },
      removeItem: (key: string) => {
        values.delete(key);
      },
      clear: () => {
        values.clear();
      }
    }
  });
}

describe("useSoundEffects", () => {
  it("defaults to disabled when reduced-motion preference is enabled and no override exists", () => {
    installMatchMediaMock(true);
    installLocalStorageMock();
    window.localStorage.removeItem("signal-sfx-enabled");

    const { result } = renderHook(() => useSoundEffects());
    expect(result.current.soundEnabled).toBe(false);
  });

  it("plays oscillator-based effects when enabled", () => {
    installMatchMediaMock(false);
    const audio = installAudioContextMock();
    installLocalStorageMock();
    window.localStorage.setItem("signal-sfx-enabled", "1");
    const { result } = renderHook(() => useSoundEffects());

    act(() => {
      result.current.playEffect("reveal");
    });

    expect(audio.createOscillator).toHaveBeenCalled();
    expect(audio.createGain).toHaveBeenCalled();
  });

  it("does not play effects when disabled", () => {
    installMatchMediaMock(false);
    const audio = installAudioContextMock();
    installLocalStorageMock();
    window.localStorage.setItem("signal-sfx-enabled", "1");
    const { result } = renderHook(() => useSoundEffects());

    act(() => {
      result.current.toggleSound();
    });

    act(() => {
      result.current.playEffect("reveal");
    });

    expect(result.current.soundEnabled).toBe(false);
    expect(audio.createOscillator).not.toHaveBeenCalled();
  });
});
