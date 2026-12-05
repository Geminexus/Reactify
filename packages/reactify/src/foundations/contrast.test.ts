import { describe, expect, it } from "vitest";

import tokensCss from "./tokens.css?raw";
import { compositeOver, contrastRatio, kitThemeTokens, type KitThemeToken } from "./contrast";
import { checkThemeContrast, kitThemeValues, type KitThemeValues } from "./theme-contrast";

type Theme = "light" | "dark";

// O claro vale no `:root` e em `.light` (claro numa subárvore dentro de `.dark`).
const THEME_SELECTORS: Record<Theme, string> = { light: ":root,\n.light", dark: ".dark" };

// A marca mora só aqui, com especificidade zero: o `:root` do app a troca, e
// um `.light`/`.dark` dentro dele herda a marca do app em vez de redeclará-la.
const BRAND_SELECTOR = ":where(:root)";

// Marca em hex (a do app) para o mesmo espaço dos tokens: OKLCH de L, C e H.
function hexToOklch(hex: string): [number, number, number] {
  const channel = (start: number) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const [r, g, b] = [channel(1), channel(3), channel(5)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  return [lightness, Math.hypot(a, bb), ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360];
}

function oklchParts(color: string): [number, number, number] {
  if (/^#[0-9a-f]{6}$/i.test(color)) return hexToOklch(color);
  const match = /^oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(color);
  if (!match) throw new Error(`Cor fora da gramática do teste: ${color}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

// Divide no espaço de nível superior: `min(c, 0.2)` e `clamp(...)` ficam inteiros.
function splitTopLevel(text: string, separator: RegExp): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of text) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (depth === 0 && separator.test(char)) {
      if (current) parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  if (current) parts.push(current);
  return parts.map((part) => part.trim());
}

// Luminância relativa (Y do XYZ) de uma cor OKLCH, no gamut sRGB (como o contraste mede).
function relativeLuminanceOf([lightness, chroma, hue]: [number, number, number]): number {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
  const r = clamp01(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
  const g = clamp01(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  const bl = clamp01(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}

// Só a gramática que o `tokens.css` usa nos canais: número, `l`, `c`, `h`, `y`,
// `min(a, b)`, `max(a, b)`, `calc(K * x)` e `clamp(0, (N - l|y) * K, 1)`. O resto falha explícito.
function evaluateChannel(
  expression: string,
  channels: { l: number; c: number; h: number; y: number },
): number {
  if (/^[\d.]+$/.test(expression)) return Number(expression);
  if (["l", "c", "h", "y"].includes(expression)) {
    return channels[expression as "l" | "c" | "h" | "y"];
  }
  const calc = /^calc\(([\d.]+) \* (.+)\)$/.exec(expression);
  if (calc) return Number(calc[1]) * evaluateChannel(calc[2], channels);
  const minMax = /^(min|max)\((.+)\)$/.exec(expression);
  if (minMax) {
    const values = splitTopLevel(minMax[2], /,/).map((part) => evaluateChannel(part, channels));
    return minMax[1] === "min" ? Math.min(...values) : Math.max(...values);
  }
  const clamp = /^clamp\(0, \(([\d.]+) - (l|y)\) \* ([\d.]+), 1\)$/.exec(expression);
  if (clamp) {
    const channel = channels[clamp[2] as "l" | "y"];
    return Math.min(1, Math.max(0, (Number(clamp[1]) - channel) * Number(clamp[3])));
  }
  throw new Error(`Expressão fora da gramática do teste: ${expression}`);
}

const formatNumber = (value: number) => String(Number(value.toFixed(5)));

// `oklch(from var(--x) L C H)` ou `color(from var(--x) xyz-d65 X Y Z)` com os
// canais da cor de `--x` já resolvida. A segunda é o cinza de luminância Y
// (o texto da primária): devolvido em OKLCH, onde o cinza tem L = Y^(1/3).
function evaluateRelativeColor(value: string, resolve: (name: string) => string): string {
  const match = /^(oklch|color)\(from var\(--([\w-]+)\)\s+(xyz-d65\s+)?(.+)\)$/.exec(value);
  if (!match || (match[1] === "color") !== Boolean(match[3])) {
    throw new Error(`Cor relativa fora da gramática do teste: ${value}`);
  }
  const [l, c, h] = oklchParts(resolve(match[2]));
  const channels = splitTopLevel(match[4], /\s/);
  if (channels.length !== 3) throw new Error(`Cor relativa sem 3 canais: ${value}`);
  const source = { l, c, h, y: relativeLuminanceOf([l, c, h]) };
  const [first, second, third] = channels.map((channel) => evaluateChannel(channel, source));
  if (match[1] === "color") {
    // Cinza: X e Z acompanham o Y no branco D65 (0,9505 e 1,089).
    expect(first).toBeCloseTo(0.9505 * second, 4);
    expect(third).toBeCloseTo(1.089 * second, 4);
    return `oklch(${formatNumber(Math.cbrt(second))} 0 0)`;
  }
  return `oklch(${formatNumber(first)} ${formatNumber(second)} ${formatNumber(third)})`;
}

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
    // Valor em várias linhas (cor relativa longa) vira uma linha só.
    declarations.set(
      name,
      value.replace(/\s+/g, " ").replace(/\( /g, "(").replace(/ \)/g, ")").trim(),
    );
  }
  return declarations;
}

const BRAND_BLOCK = readBlock(tokensCss, BRAND_SELECTOR);
const LIGHT_BLOCK = readBlock(tokensCss, THEME_SELECTORS.light);
const BLOCKS: Record<Theme, Map<string, string>> = {
  // A marca chega ao claro como herança do `:where(:root)`.
  light: new Map([...BRAND_BLOCK, ...LIGHT_BLOCK]),
  dark: readBlock(tokensCss, THEME_SELECTORS.dark),
};

// Segue a cascata de quando `.dark` está num ancestral abaixo do `:root`
// (Storybook): o token que o `.dark` não redeclara chega herdado, com o
// `var()` já resolvido no tema claro. Resolver como no mesmo elemento
// esconderia um alias esquecido no `.dark`.
// `brand` troca a marca do `:root` (o app que define `--brand`).
function resolveToken(theme: Theme, name: string, brand?: string, depth = 0): string {
  if (depth > 8) throw new Error(`Referência circular em --${name}`);
  if (name === "brand" && brand) return brand;
  const owner = theme === "dark" && BLOCKS.dark.has(name) ? "dark" : "light";
  const value = BLOCKS[owner].get(name);
  if (!value) throw new Error(`--${name} não está definido no tema ${theme}`);
  const reference = /^var\(--([\w-]+)\)$/.exec(value);
  if (reference) return resolveToken(owner, reference[1], brand, depth + 1);
  if (/^(oklch|color)\(from /.test(value)) {
    return evaluateRelativeColor(value, (source) => resolveToken(owner, source, brand, depth + 1));
  }
  return value;
}

// Os valores resolvidos de um tema do kit, no formato de um tema próprio.
function themeValues(theme: Theme, brand?: string): KitThemeValues {
  return Object.fromEntries(
    kitThemeTokens.map((name) => [name, resolveToken(theme, name, brand)]),
  ) as Record<KitThemeToken, string>;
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
    const failures = (["light", "dark"] as const).flatMap((theme) =>
      checkThemeContrast(themeValues(theme), theme).map(
        ({ pair, ratio }) => `${theme} · ${pair.name}: ${ratio.toFixed(2)} < ${pair.min}`,
      ),
    );
    expect(failures).toEqual([]);
  });

  // O teal da marca (`--brand-accent`) é só marca pequena decorativa, nunca
  // texto: não entra em `CONTRAST_PAIRS` (um tema próprio não precisa
  // defini-lo). O texto teal usa `--brand-accent-foreground`, que passa AA
  // sobre fundo e cartão nos dois temas.
  it("o texto teal da marca passa AA sobre fundo e cartão nos dois temas", () => {
    const failures = (["light", "dark"] as const).flatMap((theme) =>
      (["background", "card"] as const).flatMap((surface) => {
        const ratio = contrastRatio(
          resolveToken(theme, "brand-accent-foreground"),
          resolveToken(theme, surface),
        );
        return ratio < 4.5 ? [`${theme} · teal sobre ${surface}: ${ratio.toFixed(2)} < 4.5`] : [];
      }),
    );
    expect(failures).toEqual([]);
  });
});

describe("marca em uma variável", () => {
  it("`--brand` e `--brand-accent` moram só no `:where(:root)`, nunca em `.light`", () => {
    expect([...BRAND_BLOCK.keys()]).toEqual(["brand", "brand-accent"]);
    expect(LIGHT_BLOCK.has("brand")).toBe(false);
    expect(LIGHT_BLOCK.has("brand-accent")).toBe(false);
  });

  it("`kitThemeValues` é o que o tokens.css resolve nos dois temas", () => {
    expect(themeValues("light")).toEqual(kitThemeValues.light);
    expect(themeValues("dark")).toEqual(kitThemeValues.dark);
  });

  it("a cor relativa fora da gramática falha explícito", () => {
    expect(() =>
      evaluateRelativeColor("oklch(from var(--brand) sqrt(l) c h)", () => "#ffffff"),
    ).toThrow("sqrt(l)");
  });

  // O par com a marca crua (`brand`) depende da marca do app: uma marca clara
  // como o amarelo não dá 3:1 sobre o fundo claro, e isso não se deriva. O que
  // o kit deriva (primária, texto dela, contorno, anel de foco) passa sempre.
  const RAW_BRAND_PAIRS = new Set<string>(["brand"]);

  it.each([
    "#f5c518",
    "#16a34a",
    "#1d4ed8",
    "#7c3aed",
    "#60a5fa",
    "#818cf8",
    "#a78bfa",
    "#f472b6",
    "#fb7185",
    "#c084fc",
    "#f97316",
    "#1f9d55",
  ])("com a marca %s, o tema derivado passa o contraste nos dois temas", (brand) => {
    const failures = (["light", "dark"] as const).flatMap((theme) =>
      checkThemeContrast(themeValues(theme, brand), theme)
        .filter(({ pair }) => !RAW_BRAND_PAIRS.has(pair.fg))
        .map(({ pair, ratio }) => `${theme} · ${pair.name}: ${ratio.toFixed(2)} < ${pair.min}`),
    );
    expect(failures).toEqual([]);
  });
});

describe("checkThemeContrast (tema próprio)", () => {
  it("um tema com texto apagado quase da cor do fundo reprova nos pares desse texto", () => {
    // Cinza #bbbbbb sobre branco: ~1,9:1, abaixo dos 4,5 de texto.
    const values = {
      ...themeValues("light"),
      background: "#ffffff",
      "muted-foreground": "#bbbbbb",
    };
    const failed = checkThemeContrast(values).map(({ pair }) => pair.name);
    expect(failed).toContain("texto apagado sobre fundo");
    expect(failed).not.toContain("texto sobre fundo");
  });

  it("o tingido do fundo segue o tema de baixo", () => {
    // #c00000 sobre ele mesmo tingido no branco: ~5,4:1 com /10 (claro) e
    // ~4,4:1 com /20 (escuro), abaixo dos 4,5.
    const values = { ...themeValues("light"), background: "#ffffff", destructive: "#c00000" };
    const tinted = "erro sobre o próprio tom tingido (botão e badge destrutivos)";
    const names = (base: "light" | "dark") =>
      checkThemeContrast(values, base).map(({ pair }) => pair.name);
    expect(names("light")).not.toContain(tinted);
    expect(names("dark")).toContain(tinted);
  });

  it("token sem valor falha explícito com o nome do token", () => {
    const values = { ...themeValues("light"), ring: "" };
    expect(() => checkThemeContrast(values)).toThrow("--ring");
  });
});
