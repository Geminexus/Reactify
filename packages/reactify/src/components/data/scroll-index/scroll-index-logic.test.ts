import { describe, expect, it } from "vitest";

import { AZ_INDEX_LABELS, jumpTarget, labelAt, sectionAt, topPosition } from "./scroll-index-logic";

const sections = [
  { label: "A", offset: 0 },
  { label: "C", offset: 12 },
  { label: "F", offset: 30 },
];

describe("sectionAt", () => {
  it("devolve a seção que contém a posição", () => {
    expect(sectionAt(sections, 0)).toBe("A");
    expect(sectionAt(sections, 11)).toBe("A");
    expect(sectionAt(sections, 12)).toBe("C");
    expect(sectionAt(sections, 99)).toBe("F");
    expect(sectionAt(sections, undefined)).toBeUndefined();
  });
});

describe("labelAt", () => {
  it("divide a faixa por igual entre os rótulos e prende nas pontas", () => {
    const labels = ["A", "B", "C", "D"];
    expect(labelAt(labels, 100, 100, 400)).toBe("A");
    expect(labelAt(labels, 350, 100, 400)).toBe("C");
    expect(labelAt(labels, 900, 100, 400)).toBe("D");
    expect(labelAt(labels, 0, 100, 400)).toBe("A");
    expect(labelAt([], 10, 0, 100)).toBeUndefined();
  });
});

describe("jumpTarget", () => {
  it("vai à seção pedida, à próxima com itens ou à última", () => {
    expect(jumpTarget(AZ_INDEX_LABELS, sections, "C")).toEqual({ label: "C", offset: 12 });
    expect(jumpTarget(AZ_INDEX_LABELS, sections, "D")).toEqual({ label: "F", offset: 30 });
    expect(jumpTarget(AZ_INDEX_LABELS, sections, "Z")).toEqual({ label: "F", offset: 30 });
    expect(jumpTarget(AZ_INDEX_LABELS, [], "A")).toBeUndefined();
  });
});

describe("topPosition", () => {
  it("acha o primeiro item cujo fundo passa da linha", () => {
    const root = document.createElement("div");
    for (const [position, bottom] of [
      [40, 50],
      [41, 100],
      [42, 150],
    ]) {
      const mark = document.createElement("div");
      mark.setAttribute("data-index-pos", String(position));
      mark.getBoundingClientRect = () => ({ bottom }) as DOMRect;
      root.append(mark);
    }
    expect(topPosition(root, 60)).toBe(41);
    expect(topPosition(root, 0)).toBe(40);
    // Abaixo de tudo, a última marca.
    expect(topPosition(root, 500)).toBe(42);
  });
});
