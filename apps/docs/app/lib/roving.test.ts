import { describe, expect, it } from "vitest";

import { rovingTarget } from "./roving";

describe("rovingTarget", () => {
  it("anda com as setas e dá a volta nas pontas", () => {
    expect(rovingTarget(0, 4, "ArrowRight")).toBe(1);
    expect(rovingTarget(3, 4, "ArrowRight")).toBe(0);
    expect(rovingTarget(0, 4, "ArrowLeft")).toBe(3);
    expect(rovingTarget(2, 4, "ArrowLeft")).toBe(1);
  });

  it("vai à primeira com Home e à última com End", () => {
    expect(rovingTarget(2, 4, "Home")).toBe(0);
    expect(rovingTarget(1, 4, "End")).toBe(3);
  });

  it("ignora outra tecla e a barra sem item", () => {
    expect(rovingTarget(1, 4, "Enter")).toBeUndefined();
    expect(rovingTarget(0, 4, "ArrowDown")).toBeUndefined();
    expect(rovingTarget(-1, 0, "ArrowRight")).toBeUndefined();
  });

  it("começa da primeira quando o foco está fora dos itens", () => {
    expect(rovingTarget(-1, 3, "ArrowRight")).toBe(0);
  });
});
