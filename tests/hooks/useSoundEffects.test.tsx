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

describe("useSoundEffects", () => {
  it("plays oscillator-based effects when enabled", () => {
    const audio = installAudioContextMock();
    const { result } = renderHook(() => useSoundEffects());

    act(() => {
      result.current.playEffect("reveal");
    });

    expect(audio.createOscillator).toHaveBeenCalled();
    expect(audio.createGain).toHaveBeenCalled();
  });

  it("does not play effects when disabled", () => {
    const audio = installAudioContextMock();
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
