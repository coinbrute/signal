import { useCallback, useEffect, useRef, useState } from "react";

type BrowserAudioContext = AudioContext;

export type SoundEffect = "reveal" | "flag" | "win" | "lose" | "hint" | "advance" | "ui";

const SFX_STORAGE_KEY = "signal-sfx-enabled";
const REDUCED_AUDIO_QUERY = "(prefers-reduced-motion: reduce)";

type SoundStep = {
  frequency: number;
  duration: number;
  gain: number;
  type: OscillatorType;
};

const SOUND_PATTERNS: Record<SoundEffect, SoundStep[]> = {
  reveal: [
    { frequency: 540, duration: 0.05, gain: 0.045, type: "triangle" },
    { frequency: 660, duration: 0.06, gain: 0.04, type: "triangle" }
  ],
  flag: [{ frequency: 320, duration: 0.08, gain: 0.05, type: "square" }],
  win: [
    { frequency: 520, duration: 0.07, gain: 0.05, type: "sine" },
    { frequency: 660, duration: 0.08, gain: 0.05, type: "sine" },
    { frequency: 840, duration: 0.1, gain: 0.05, type: "sine" }
  ],
  lose: [
    { frequency: 220, duration: 0.1, gain: 0.06, type: "sawtooth" },
    { frequency: 180, duration: 0.12, gain: 0.05, type: "sawtooth" }
  ],
  hint: [
    { frequency: 460, duration: 0.06, gain: 0.04, type: "triangle" },
    { frequency: 580, duration: 0.06, gain: 0.04, type: "triangle" }
  ],
  advance: [
    { frequency: 470, duration: 0.05, gain: 0.045, type: "sine" },
    { frequency: 620, duration: 0.06, gain: 0.045, type: "sine" },
    { frequency: 760, duration: 0.07, gain: 0.045, type: "sine" }
  ],
  ui: [{ frequency: 410, duration: 0.05, gain: 0.035, type: "triangle" }]
};

function readSystemReducedAudioPreference(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  // Browsers do not expose a dedicated reduced-audio media query yet.
  return window.matchMedia(REDUCED_AUDIO_QUERY).matches;
}

function readStoredEnabledState(): boolean {
  if (typeof window === "undefined") {
    return true;
  }

  const storage = window.localStorage;
  if (
    !storage ||
    typeof storage.getItem !== "function" ||
    typeof storage.setItem !== "function"
  ) {
    return true;
  }

  const stored = storage.getItem(SFX_STORAGE_KEY);
  if (stored === null) {
    return !readSystemReducedAudioPreference();
  }

  return stored !== "0";
}

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }

  return (window.AudioContext ?? null) as typeof AudioContext | null;
}

export interface SoundEffectsState {
  soundEnabled: boolean;
  toggleSound: () => void;
  playEffect: (effect: SoundEffect) => void;
}

export function useSoundEffects(): SoundEffectsState {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => readStoredEnabledState());
  const contextRef = useRef<BrowserAudioContext | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const storage = window.localStorage;
    if (storage && typeof storage.setItem === "function") {
      storage.setItem(SFX_STORAGE_KEY, soundEnabled ? "1" : "0");
    }
  }, [soundEnabled]);

  useEffect(
    () => () => {
      if (contextRef.current) {
        void contextRef.current.close();
      }
    },
    []
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((value) => !value);
  }, []);

  const playEffect = useCallback(
    (effect: SoundEffect) => {
      if (!soundEnabled) {
        return;
      }

      const AudioContextCtor = getAudioContextConstructor();
      if (!AudioContextCtor) {
        return;
      }

      const context = contextRef.current ?? new AudioContextCtor();
      contextRef.current = context;

      const pattern = SOUND_PATTERNS[effect];
      if (context.state === "suspended") {
        void context.resume();
      }

      let offset = 0;
      for (const step of pattern) {
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();
        oscillator.type = step.type;
        oscillator.frequency.value = step.frequency;
        gainNode.gain.value = step.gain;
        oscillator.connect(gainNode);
        gainNode.connect(context.destination);

        const startTime = context.currentTime + offset;
        const endTime = startTime + step.duration;
        oscillator.start(startTime);
        oscillator.stop(endTime);
        offset += step.duration + 0.01;
      }
    },
    [soundEnabled]
  );

  return {
    soundEnabled,
    toggleSound,
    playEffect
  };
}
