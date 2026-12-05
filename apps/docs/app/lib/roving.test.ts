import { describe, expect, it } from "vitest";

import { rovingStop, rovingTarget } from "./roving";

describe("rovingStop", () => {
  it("mantém a parada no item da vez quando ele está à vista", () => {
    expect(
      rovingStop([
        { visible: true, current: false },
        { visible: true, current: true },
      ]),
    ).toBe(1);
  });

  it("passa a parada ao primeiro item à vista quando o da vez some (breakpoint abaixo de md)", () => {
    expect(
      rovingStop([
        { visible: false, current: false },
        { visible: false, current: true },
        { visible: true, current: false },
        { visible: true, current: false },
      ]),
    ).toBe(2);
  });

  it("dá -1 sem nenhum item à vista", () => {
    expect(rovingStop([{ visible: false, current: true }])).toBe(-1);
  });
});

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
