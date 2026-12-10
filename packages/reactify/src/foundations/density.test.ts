import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

// O guarda do `density.css`: as variáveis mapeadas (sem densidade no nome)
// repetem-se em 19 blocos escritos à mão; esquecer uma num bloco só some em
// silêncio no `:root` e aparece numa densidade ou breakpoint específicos.
const css = readFileSync(path.join(import.meta.dirname, "density.css"), "utf8");

interface Block {
  selector: string;
  declarations: Map<string, string>;
}

// Lê os blocos que declaram variáveis mapeadas (`--density-field-height`...),
// com ou sem `@variant` em volta.
function mappedBlocks(): Block[] {
  const blocks: Block[] = [];
  const pattern = /([^{}]+)\{([^{}]*)\}/g;
  for (const match of css.matchAll(pattern)) {
    const declarations = new Map<string, string>();
    for (const declaration of match[2].matchAll(/(--density-[a-z-]+):\s*([^;]+);/g)) {
      declarations.set(declaration[1], declaration[2].trim());
    }
    if (declarations.has("--density-field-height") && declarations.has("--density-row-padding-y")) {
      const selector = match[1]
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .trim()
        .split("\n")
        .pop()!
        .trim();
      blocks.push({ selector, declarations });
    }
  }
  return blocks;
}

const blocks = mappedBlocks();
const reference = blocks.find((block) => block.selector.includes('[data-density="default"]'))!;

describe("density.css", () => {
  it("tem os 19 blocos de variáveis mapeadas", () => {
    // `:root` + 3 globais + 4 breakpoints x 3 + 3 `data-density`.
    expect(blocks).toHaveLength(19);
  });

  it("repete as mesmas variáveis mapeadas em todos os blocos", () => {
    const names = [...reference.declarations.keys()].sort();
    for (const block of blocks) {
      expect([block.selector, [...block.declarations.keys()].sort()]).toEqual([
        block.selector,
        names,
      ]);
    }
  });

  it("mapeia os três papéis novos (item, opção e respiro da opção)", () => {
    const names = [...reference.declarations.keys()];
    expect(names).toEqual(
      expect.arrayContaining([
        "--density-item-height",
        "--density-option-height",
        "--density-option-padding-y",
      ]),
    );
  });

  it.each([
    ["default", "default-field-height", "default-option-height", "compact-row-padding-y"],
    [
      "comfortable",
      "comfortable-field-height",
      "comfortable-option-height",
      "default-row-padding-y",
    ],
    ["compact", "compact-field-height", "compact-option-height", "compact-row-padding-y"],
  ])(
    "o bloco %s aponta item, opção, respiro e linha da lista para a própria densidade",
    (density, item, option, padding) => {
      const block = blocks.find(
        (candidate) => candidate.selector === `[data-density="${density}"]`,
      )!;
      expect(block.declarations.get("--density-item-height")).toBe(`var(--density-${item})`);
      expect(block.declarations.get("--density-option-height")).toBe(`var(--density-${option})`);
      expect(block.declarations.get("--density-option-padding-y")).toBe(
        `var(--density-${padding})`,
      );
      expect(block.declarations.get("--density-list-row-padding-y")).toBe(
        `var(--density-${density}-cell-padding-y)`,
      );
    },
  );

  it("o `:root` padrão mapeia a linha da lista para a célula `default`", () => {
    const root = blocks.find((block) => block.selector === ":root")!;
    expect(root.declarations.get("--density-list-row-padding-y")).toBe(
      "var(--density-default-cell-padding-y)",
    );
  });

  it("define a altura de opção por densidade: toque na base, mesa a partir de `md`", () => {
    const base = css.slice(0, css.indexOf("@variant md"));
    const desk = css.slice(css.indexOf("@variant md"), css.indexOf("/* O padrão do `:root`"));
    expect(base).toContain("--density-compact-option-height: calc(var(--spacing) * 11);");
    expect(base).toContain("--density-default-option-height: calc(var(--spacing) * 11);");
    expect(base).toContain("--density-comfortable-option-height: calc(var(--spacing) * 12);");
    expect(desk).toContain("--density-compact-option-height: calc(var(--spacing) * 7);");
    expect(desk).toContain("--density-default-option-height: calc(var(--spacing) * 8);");
    expect(desk).toContain("--density-comfortable-option-height: calc(var(--spacing) * 9);");
  });
});
