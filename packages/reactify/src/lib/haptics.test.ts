import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { haptic } from "./haptics";

// O jsdom não tem `navigator.vibrate`: cada teste do Android põe um no lugar.
function stubVibrate() {
  const vibrate = vi.fn((_pattern: VibratePattern) => true);
  Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
  return vibrate;
}

function removeVibrate() {
  Reflect.deleteProperty(navigator, "vibrate");
}

const iPhoneAgent =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

afterEach(() => {
  removeVibrate();
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.querySelectorAll("[data-kit-haptic]").forEach((node) => node.remove());
});

describe("haptic com a Vibration API (Android, Chrome)", () => {
  it("sem argumento, vibra o toque curto (`tap`)", () => {
    const vibrate = stubVibrate();
    expect(haptic()).toBe(true);
    expect(vibrate).toHaveBeenCalledWith(15);
  });

  it("os nomes do kit viram as séries de vibração e pausa", () => {
    const vibrate = stubVibrate();
    haptic("double");
    haptic("triple");
    haptic("long");
    expect(vibrate.mock.calls).toEqual([[[15, 70, 15]], [[15, 70, 15, 70, 15]], [200]]);
  });

  it("número e série crus passam como vieram", () => {
    const vibrate = stubVibrate();
    haptic(40);
    haptic([30, 40, 30]);
    expect(vibrate.mock.calls).toEqual([[40], [[30, 40, 30]]]);
  });

  it("`patterns` troca o valor de um nome do kit e acrescenta nomes novos", () => {
    const vibrate = stubVibrate();
    const patterns = { tap: 25, heart: [10, 30, 10, 30, 60] };
    haptic("tap", { patterns });
    haptic("heart", { patterns });
    haptic("double", { patterns });
    expect(vibrate.mock.calls).toEqual([[25], [[10, 30, 10, 30, 60]], [[15, 70, 15]]]);
  });

  it("`enabled: false` não vibra", () => {
    const vibrate = stubVibrate();
    expect(haptic("tap", { enabled: false })).toBe(false);
    expect(vibrate).not.toHaveBeenCalled();
  });

  it("nome desconhecido ou série inválida não vibra e avisa em dev", () => {
    const vibrate = stubVibrate();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(haptic("sumiu")).toBe(false);
    expect(haptic([10, -5])).toBe(false);
    expect(vibrate).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(expect.stringContaining('"sumiu"'));
    expect(error).toHaveBeenCalledWith(expect.stringContaining("[10,-5]"));
  });

  it("o navegador que lança na vibração não derruba quem chamou", () => {
    Object.defineProperty(navigator, "vibrate", {
      value: () => {
        throw new Error("bloqueado");
      },
      configurable: true,
    });
    expect(() => haptic("tap")).not.toThrow();
    expect(haptic("tap")).toBe(false);
  });
});

describe("haptic sem suporte (desktop)", () => {
  it("sem `vibrate` e fora do iOS, não faz nada nem lança", () => {
    expect(haptic("triple")).toBe(false);
    expect(document.querySelector("[data-kit-haptic]")).toBeNull();
  });
});

describe("haptic no iOS (switch escondido)", () => {
  beforeEach(() => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(iPhoneAgent);
  });

  // Cada toque no rótulo chega ao switch como um clique nele.
  function countTicks() {
    const ticks = { count: 0 };
    document.addEventListener(
      "click",
      (event) => {
        if ((event.target as Element).matches("[data-kit-haptic] input")) ticks.count += 1;
      },
      { capture: true },
    );
    return ticks;
  }

  it("monta o switch uma vez só e o reaproveita a cada chamada", () => {
    haptic("tap");
    haptic("tap");
    const switches = document.querySelectorAll("[data-kit-haptic]");
    expect(switches).toHaveLength(1);
    const input = switches[0].querySelector("input");
    expect(input).toHaveAttribute("type", "checkbox");
    expect(input).toHaveAttribute("switch");
  });

  it("um toque por trecho de vibração, espaçados pelas pausas", () => {
    vi.useFakeTimers();
    const ticks = countTicks();
    expect(haptic([20, 100, 20, 50, 20])).toBe(true);
    // O primeiro toque sai na hora, dentro do gesto.
    expect(ticks.count).toBe(1);
    vi.advanceTimersByTime(119);
    expect(ticks.count).toBe(1);
    vi.advanceTimersByTime(1);
    expect(ticks.count).toBe(2);
    vi.advanceTimersByTime(70);
    expect(ticks.count).toBe(3);
  });

  it("`long` é um toque só", () => {
    vi.useFakeTimers();
    const ticks = countTicks();
    haptic("long");
    vi.runAllTimers();
    expect(ticks.count).toBe(1);
  });

  it("o clique do switch não chega aos ouvintes do app na subida", () => {
    const onBodyClick = vi.fn();
    document.body.addEventListener("click", onBodyClick);
    haptic("tap");
    document.body.removeEventListener("click", onBodyClick);
    expect(onBodyClick).not.toHaveBeenCalled();
  });
});
