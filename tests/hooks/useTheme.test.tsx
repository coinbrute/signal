import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useTheme } from "../../src/hooks/useTheme";

describe("useTheme", () => {
  beforeEach(() => {
    document.documentElement.removeAttribute("data-theme");
  });

  it("defaults to mist and syncs document attribute", () => {
    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe("mist");
    expect(document.documentElement.getAttribute("data-theme")).toBe("mist");
  });

  it("toggles theme and persists to localStorage", () => {
    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.toggleTheme();
    });

    expect(result.current.theme).toBe("night");
    expect(document.documentElement.getAttribute("data-theme")).toBe("night");
  });
});
