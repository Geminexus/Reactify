import { describe, expect, it } from "vitest";

import tokensCss from "./tokens.css?raw";
import { CONTRAST_PAIRS, compositeOver, contrastRatio } from "./contrast";

type Theme = "light" | "dark";

const THEME_SELECTORS: Record<Theme, string> = { light: ":root", dark: ".dark" };

// Lê as declarações `--nome: valor;` do bloco de nível superior com o seletor
// pedido. Os blocos de tema não têm chaves aninhadas, então a primeira `}`
// fecha o bloco.
function readBlock(css: string, selector: string): Map<string, string> {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp(`(^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(withoutComments);
  if (!match) throw new Error(`Bloco ${selector} não encontrado em tokens.css`);
  const declarations = new Map<string, string>();
  for (const [, name, value] of match[2].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    declarations.set(name, value.trim());
  }
  return declarations;
}

const BLOCKS: Record<Theme, Map<string, string>> = {
  light: readBlock(tokensCss, THEME_SELECTORS.light),
  dark: readBlock(tokensCss, THEME_SELECTORS.dark),
};

// Segue a cascata de quando `.dark` está num ancestral abaixo do `:root`
// (Storybook): o token que o `.dark` não redeclara chega herdado, com o
// `var()` já resolvido no tema claro. Resolver como no mesmo elemento
// esconderia um alias esquecido no `.dark`.
function resolveToken(theme: Theme, name: string, depth = 0): string {
  if (depth > 8) throw new Error(`Referência circular em --${name}`);
  const owner = theme === "dark" && BLOCKS.dark.has(name) ? "dark" : "light";
  const value = BLOCKS[owner].get(name);
  if (!value) throw new Error(`--${name} não está definido no tema ${theme}`);
  const reference = /^var\(--([\w-]+)\)$/.exec(value);
  return reference ? resolveToken(owner, reference[1], depth + 1) : value;
}

describe("contraste dos tokens", () => {
  it("contrastRatio bate com valores conhecidos", () => {
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
    expect(contrastRatio("#FFFFFF", "#EC1940")).toBeGreaterThanOrEqual(4.39);
    expect(contrastRatio("#FFFFFF", "#EC1940")).toBeLessThanOrEqual(4.41);
    expect(contrastRatio("#000000", "#EC1940")).toBeGreaterThanOrEqual(4.77);
    expect(contrastRatio("#000000", "#EC1940")).toBeLessThanOrEqual(4.79);
    expect(compositeOver("#000000", 0.4, "#FFFFFF")).toBe("#999999");
    expect(compositeOver("#EC1940", 1, "#FFFFFF")).toBe("#ec1940");
  });

  it("todo par declarado passa o mínimo nos temas claro e escuro", () => {
    const failures: string[] = [];
    for (const theme of ["light", "dark"] as const) {
      for (const pair of CONTRAST_PAIRS) {
        const solidBg = resolveToken(theme, pair.bg);
        const bg = pair.bgTint
          ? compositeOver(
              solidBg,
              pair.bgTint[theme],
              resolveToken(theme, pair.tintOver ?? "background"),
            )
          : solidBg;
        const ratio = contrastRatio(resolveToken(theme, pair.fg), bg);
        if (ratio < pair.min) {
          failures.push(`${theme} · ${pair.name}: ${ratio.toFixed(2)} < ${pair.min}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });
});
