import { afterEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";

import { KitDefaults } from "./kit-defaults";
import { useHaptic } from "./use-haptic";

function stubVibrate() {
  const vibrate = vi.fn((_pattern: VibratePattern) => true);
  Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
  return vibrate;
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "vibrate");
});

describe("useHaptic", () => {
  it("sem KitDefaults, usa os nomes do kit", () => {
    const vibrate = stubVibrate();
    const { result } = renderHook(() => useHaptic());
    result.current("double");
    expect(vibrate).toHaveBeenCalledWith([15, 70, 15]);
  });

  it("os nomes do KitDefaults.Haptics somam entre os níveis, o mais interno vence por nome", () => {
    const vibrate = stubVibrate();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <KitDefaults value={{ Haptics: { patterns: { tap: 25, heart: [10, 30, 60] } } }}>
        <KitDefaults value={{ Haptics: { patterns: { tap: 40 } } }}>{children}</KitDefaults>
      </KitDefaults>
    );
    const { result } = renderHook(() => useHaptic(), { wrapper });
    result.current();
    result.current("heart");
    expect(vibrate.mock.calls).toEqual([[40], [[10, 30, 60]]]);
  });

  it("`enabled: false` no KitDefaults desliga a vibração da subárvore", () => {
    const vibrate = stubVibrate();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <KitDefaults value={{ Haptics: { enabled: false } }}>{children}</KitDefaults>
    );
    const { result } = renderHook(() => useHaptic(), { wrapper });
    expect(result.current("tap")).toBe(false);
    expect(vibrate).not.toHaveBeenCalled();
  });
});
