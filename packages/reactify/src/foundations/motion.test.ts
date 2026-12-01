import { afterEach, describe, expect, it } from "vitest";

import { EASING, MOTION } from "./motion";

const root = document.documentElement;

// Este arquivo testa a leitura dos tokens, inclusive a falta deles: sai a folha
// com os tokens zerados que o `test/setup.ts` põe para os outros testes.
document.querySelector("style[data-test-motion-tokens]")?.remove();

afterEach(() => {
  root.removeAttribute("style");
});

describe("tokens de movimento", () => {
  it("lê as durações em ms e a curva das variáveis CSS no momento do acesso", () => {
    root.style.setProperty("--duration-base", "180ms");
    root.style.setProperty("--duration-slow", "0.3s");
    root.style.setProperty("--ease-enter", "cubic-bezier(0.16, 1, 0.3, 1)");

    expect(MOTION.base).toBe(180);
    expect(MOTION.slow).toBe(300);
    expect(EASING.enter).toEqual([0.16, 1, 0.3, 1]);

    // Movimento reduzido zera a variável no CSS; a leitura seguinte já vê 0.
    root.style.setProperty("--duration-base", "0ms");
    expect(MOTION.base).toBe(0);
  });

  it("falha explícito quando a variável não existe ou não é uma duração", () => {
    expect(() => MOTION.fast).toThrow(/--duration-fast/);
    root.style.setProperty("--duration-fast", "rápido");
    expect(() => MOTION.fast).toThrow(/Duração inválida/);
  });
});
