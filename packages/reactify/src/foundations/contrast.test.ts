import { describe, expect, it } from "vitest";

import tokensCss from "./tokens.css?raw";
import {
  compositeOver,
  contrastRatio,
  hueDistance,
  kitThemeTokens,
  toOklch,
  type KitThemeToken,
} from "./contrast";
import {
  checkThemeContrast,
  checkThemeHues,
  kitThemeValues,
  type KitThemeValues,
} from "./theme-contrast";
import { themePresets } from "../lib/theme-presets";

type Theme = "light" | "dark";

// O claro vale no `:root` e em `.light` (claro numa subárvore dentro de `.dark`).
const THEME_SELECTORS: Record<Theme, string> = { light: ":root,\n.light", dark: ".dark" };

// A marca mora só aqui, com especificidade zero: o `:root` do app a troca, e
// um `.light`/`.dark` dentro dele herda a marca do app em vez de redeclará-la.
const BRAND_SELECTOR = ":where(:root)";

// Cor resolvida (hex da marca do app ou `oklch(L C H)` dos tokens) em L, C e H.
function oklchParts(color: string): [number, number, number] {
  const parsed =
    /^#[0-9a-f]{6}$/i.test(color) || /^oklch\(/.test(color) ? toOklch(color) : undefined;
  if (!parsed) throw new Error(`Cor fora da gramática do teste: ${color}`);
  return [parsed.l, parsed.c, parsed.h];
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

type Channels = { l: number; c: number; h: number; y: number };

// Avaliador da expressão de um canal da cor relativa, na gramática que o
// `tokens.css` usa: número, `l`, `c`, `h`, `y`, `+ - * /`, parênteses,
// `calc()`, `min()`, `max()` e `clamp()`. O resto falha explícito.
function evaluateChannel(expression: string, channels: Channels): number {
  const fail = (): never => {
    throw new Error(`Expressão fora da gramática do teste: ${expression}`);
  };
  const tokens = expression.match(/\d*\.?\d+|[a-z]+|[-+*/(),]|\S/gi) ?? [];
  let index = 0;
  const peek = () => tokens[index];
  const take = (expected?: string) => {
    const token = tokens[index];
    if (token === undefined || (expected !== undefined && token !== expected)) fail();
    index += 1;
    return token;
  };
  const sum = (): number => {
    let value = product();
    while (peek() === "+" || peek() === "-") {
      value = take() === "+" ? value + product() : value - product();
    }
    return value;
  };
  const product = (): number => {
    let value = factor();
    while (peek() === "*" || peek() === "/") {
      value = take() === "*" ? value * factor() : value / factor();
    }
    return value;
  };
  const args = (): number[] => {
    take("(");
    const values = [sum()];
    while (peek() === ",") {
      take(",");
      values.push(sum());
    }
    take(")");
    return values;
  };
  const factor = (): number => {
    const token = take();
    if (token === "-") return -factor();
    if (/^\d*\.?\d+$/.test(token)) return Number(token);
    if (Object.hasOwn(channels, token) && peek() !== "(") return channels[token as keyof Channels];
    if (token === "(") {
      const value = sum();
      take(")");
      return value;
    }
    if (token === "calc") {
      const values = args();
      return values.length === 1 ? values[0] : fail();
    }
    if (token === "min") return Math.min(...args());
    if (token === "max") return Math.max(...args());
    if (token === "clamp") {
      const values = args();
      if (values.length !== 3) fail();
      const [low, value, high] = values;
      return Math.max(low, Math.min(value, high));
    }
    return fail();
  };
  const result = sum();
  if (index !== tokens.length) fail();
  return result;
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

// As entradas de cor que o app troca no `:root` (`createKit` ou CSS): a marca,
// o acento e o neutro, em hex ou `oklch(L C H)`.
interface ThemeInputs {
  brand?: string;
  brandAccent?: string;
  neutral?: string;
}

// O token de cada entrada, para o `resolveToken` trocar pelo valor do app.
const TOKEN_INPUTS: Readonly<Record<string, keyof ThemeInputs>> = {
  brand: "brand",
  "brand-accent": "brandAccent",
  neutral: "neutral",
};

function inputOverride(name: string, inputs: ThemeInputs): string | undefined {
  const key = Object.hasOwn(TOKEN_INPUTS, name) ? TOKEN_INPUTS[name] : undefined;
  return key ? inputs[key] : undefined;
}

// Segue a cascata de quando `.dark` está num ancestral abaixo do `:root`
// (Storybook): o token que o `.dark` não redeclara chega herdado, com o
// `var()` já resolvido no tema claro. Resolver como no mesmo elemento
// esconderia um alias esquecido no `.dark`.
// `inputs` troca as entradas do `:root` (o app que define `--brand`…).
function resolveToken(theme: Theme, name: string, inputs: ThemeInputs = {}, depth = 0): string {
  if (depth > 8) throw new Error(`Referência circular em --${name}`);
  const override = inputOverride(name, inputs);
  if (override) return override;
  const owner = theme === "dark" && BLOCKS.dark.has(name) ? "dark" : "light";
  const value = BLOCKS[owner].get(name);
  if (!value) throw new Error(`--${name} não está definido no tema ${theme}`);
  const reference = /^var\(--([\w-]+)\)$/.exec(value);
  if (reference) return resolveToken(owner, reference[1], inputs, depth + 1);
  if (/^(oklch|color)\(from /.test(value)) {
    return evaluateRelativeColor(value, (source) => resolveToken(owner, source, inputs, depth + 1));
  }
  return value;
}

// Os valores resolvidos de um tema do kit, no formato de um tema próprio.
function themeValues(theme: Theme, inputs: ThemeInputs = {}): KitThemeValues {
  return Object.fromEntries(
    kitThemeTokens.map((name) => [name, resolveToken(theme, name, inputs)]),
  ) as Record<KitThemeToken, string>;
}

const THEMES = ["light", "dark"] as const;

// Marcas de prova: claras e escuras, por todo o círculo de matiz, com as
// vizinhas do andamento (287°: violeta, índigo, lilás).
const BRANDS = [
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
];

// Acentos de prova: âmbar, rosa, verde, azul, roxo, vermelho, teal e amarelo.
const ACCENTS = [
  "#f59e0b",
  "#ec4899",
  "#22c55e",
  "#3b82f6",
  "#a855f7",
  "#ef4444",
  "#00cbb9",
  "#facc15",
];

// Cada marca com um acento; em metade dos casos o neutro é a própria marca
// (o app com `--neutral: var(--brand)`).
const THEME_CASES = BRANDS.map((brand, index) => ({
  brand,
  brandAccent: ACCENTS[index % ACCENTS.length],
  neutral: index % 2 === 1 ? brand : undefined,
  neutralSource: index % 2 === 1 ? "a marca" : "o padrão",
}));

// O par com a marca crua (`brand`) depende da marca do app: uma marca clara
// como o amarelo não dá 3:1 sobre o fundo claro, e isso não se deriva. O que
// o kit deriva (primária, texto dela, contorno, anel de foco) passa sempre.
const RAW_BRAND_PAIRS = new Set<string>(["brand"]);

// Os tokens do andamento cujo matiz sai da marca (o texto do sólido é neutro).
const PROGRESS_TOKENS = ["state-progress", "state-progress-foreground", "state-progress-solid"];

const hueOf = (color: string) => oklchParts(color)[2];

describe("gramática da cor relativa", () => {
  const channels = { l: 0.6, c: 0.2, h: 293, y: 0.3 };

  it.each([
    ["0.5", 0.5],
    ["c", 0.2],
    ["min(l, 0.5)", 0.5],
    ["max(l, 0.82)", 0.82],
    ["min(calc(0.35 * c), 0.07)", 0.07],
    ["calc((1 - l) / 2)", 0.2],
    ["clamp(0, (0.179 - y) * 999, 1)", 0],
    ["calc(h + clamp(-1, (287.5 - h) * 1000000, 1) * max(30, max(287 - h, h - 287)))", 263],
  ])("%s vale %s", (expression, expected) => {
    expect(evaluateChannel(expression, channels)).toBeCloseTo(expected, 6);
  });

  it("o matiz do andamento fica em 287 longe da marca e a 30° dela por perto", () => {
    const progressHue = (h: number) =>
      evaluateChannel(
        "calc(h + clamp(-1, (287.5 - h) * 1000000, 1) * max(30, max(287 - h, h - 287)))",
        { l: 0.5, c: 0.1, h, y: 0 },
      );
    expect(progressHue(255.42)).toBeCloseTo(287, 6);
    expect(progressHue(270)).toBeCloseTo(300, 6);
    expect(progressHue(30)).toBeCloseTo(287, 6);
    expect(progressHue(350)).toBeCloseTo(287, 6);
  });

  it("a cor relativa fora da gramática falha explícito", () => {
    expect(() =>
      evaluateRelativeColor("oklch(from var(--brand) sqrt(l) c h)", () => "#ffffff"),
    ).toThrow("sqrt(l)");
    expect(() => evaluateChannel("min(l, 0.5", channels)).toThrow("min(l, 0.5");
  });
});

describe("contraste dos tokens", () => {
  it("contrastRatio bate com valores conhecidos", () => {
    expect(contrastRatio("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
    expect(contrastRatio("#FFFFFF", "#087CF0")).toBeGreaterThanOrEqual(4.07);
    expect(contrastRatio("#FFFFFF", "#087CF0")).toBeLessThanOrEqual(4.08);
    expect(contrastRatio("#000000", "#087CF0")).toBeGreaterThanOrEqual(5.14);
    expect(contrastRatio("#000000", "#087CF0")).toBeLessThanOrEqual(5.16);
    expect(compositeOver("#000000", 0.4, "#FFFFFF")).toBe("#999999");
    expect(compositeOver("#087CF0", 1, "#FFFFFF")).toBe("#087cf0");
  });

  it("todo par declarado passa o mínimo nos temas claro e escuro", () => {
    const failures = THEMES.flatMap((theme) =>
      checkThemeContrast(themeValues(theme), theme).map(
        ({ pair, ratio }) => `${theme} · ${pair.name}: ${ratio.toFixed(2)} < ${pair.min}`,
      ),
    );
    expect(failures).toEqual([]);
  });

  it("os pares novos (link, destaque, texto no acento) passam com os valores do kit", () => {
    const failures = THEMES.flatMap((theme) =>
      checkThemeContrast(kitThemeValues[theme], theme).map(
        ({ pair, ratio }) => `${theme} · ${pair.name}: ${ratio.toFixed(2)} < ${pair.min}`,
      ),
    );
    expect(failures).toEqual([]);
  });
});

describe("entradas de cor", () => {
  it("`--brand`, `--brand-accent` e `--neutral` moram só no `:where(:root)`", () => {
    expect([...BRAND_BLOCK.keys()].sort()).toEqual(["brand", "brand-accent", "neutral"]);
    for (const block of [LIGHT_BLOCK, BLOCKS.dark]) {
      for (const input of Object.keys(TOKEN_INPUTS)) expect(block.has(input)).toBe(false);
    }
  });

  it("`kitThemeValues` é o que o tokens.css resolve nos dois temas", () => {
    expect(themeValues("light")).toEqual(kitThemeValues.light);
    expect(themeValues("dark")).toEqual(kitThemeValues.dark);
  });

  it.each(THEME_CASES)(
    "com a marca $brand, o acento $brandAccent e o neutro de $neutralSource, o tema passa o contraste",
    (inputs) => {
      const failures = THEMES.flatMap((theme) =>
        checkThemeContrast(themeValues(theme, inputs), theme)
          .filter(({ pair }) => !RAW_BRAND_PAIRS.has(pair.fg))
          .map(({ pair, ratio }) => `${theme} · ${pair.name}: ${ratio.toFixed(2)} < ${pair.min}`),
      );
      expect(failures).toEqual([]);
    },
  );
});

describe("temas prontos (`themePresets`)", () => {
  // Aqui a marca crua também conta: o tema pronto é escolha do kit, não do app.
  it.each(themePresets.map((preset) => ({ ...preset.config, name: preset.name })))(
    "o tema $name passa o contraste nos temas claro e escuro",
    ({ brand, brandAccent, neutral }) => {
      const failures = THEMES.flatMap((theme) =>
        checkThemeContrast(themeValues(theme, { brand, brandAccent, neutral }), theme).map(
          ({ pair, ratio }) => `${theme} · ${pair.name}: ${ratio.toFixed(2)} < ${pair.min}`,
        ),
      );
      expect(failures).toEqual([]);
    },
  );

  it.each(themePresets.map((preset) => ({ ...preset.config, name: preset.name })))(
    "a marca do tema $name não lembra o erro",
    ({ brand }) => {
      const collisions = checkThemeHues({ ...kitThemeValues.light, brand });
      expect(collisions.filter(({ token }) => token === "destructive")).toEqual([]);
    },
  );
});

describe("neutro dos temas prontos", () => {
  it("o neutro do tema `default` reproduz os neutros do kit sem tema", () => {
    const { neutral } = themePresets[0]!.config;
    expect(themeValues("light", { neutral })).toEqual(kitThemeValues.light);
    expect(themeValues("dark", { neutral })).toEqual(kitThemeValues.dark);
  });

  it.each(themePresets.slice(1).map((preset) => ({ ...preset.config, name: preset.name })))(
    "o neutro do tema $name leva o fundo, o cartão e a borda ao matiz dele nos dois temas",
    ({ neutral }) => {
      const hue = hueOf(neutral);
      for (const theme of THEMES) {
        const values = themeValues(theme, { neutral });
        for (const token of ["background", "card", "border", "muted-foreground"] as const) {
          // O kit gira o matiz até ~16° em cada neutro (papel frio, tinta quente).
          const distance = Math.abs(((hueOf(values[token]) - hue + 540) % 360) - 180);
          expect(distance, `${theme} · ${token}`).toBeLessThanOrEqual(20);
          expect(values[token], `${theme} · ${token}`).not.toBe(kitThemeValues[theme][token]);
        }
      }
    },
  );
});

describe("matiz do andamento e do erro", () => {
  it("com a marca padrão, o andamento fica em 287° nos dois temas", () => {
    for (const theme of THEMES) {
      for (const token of PROGRESS_TOKENS) {
        expect(hueOf(resolveToken(theme, token)), `${theme} · ${token}`).toBeCloseTo(287, 1);
      }
    }
  });

  it("com qualquer marca da lista, o andamento fica a 30° dela nos dois temas", () => {
    const failures = BRANDS.flatMap((brand) =>
      THEMES.flatMap((theme) =>
        PROGRESS_TOKENS.flatMap((token) => {
          const distance = hueDistance(hueOf(brand), hueOf(resolveToken(theme, token, { brand })));
          return distance < 29.9 ? [`${brand} · ${theme} · ${token}: ${distance.toFixed(1)}°`] : [];
        }),
      ),
    );
    expect(failures).toEqual([]);
  });

  it("checkThemeHues acusa a marca que lembra o erro e não acusa a padrão", () => {
    expect(checkThemeHues(kitThemeValues.light)).toEqual([]);
    expect(checkThemeHues(kitThemeValues.dark)).toEqual([]);
    const red = checkThemeHues({ ...kitThemeValues.light, brand: "#e11d48" });
    expect(red).toEqual([{ token: "destructive", brandHue: 17.6, tokenHue: 40, distance: 22.4 }]);
  });

  it("checkThemeHues acusa o andamento perto da marca e ignora a marca quase cinza", () => {
    const violet = checkThemeHues({ ...kitThemeValues.light, brand: "#7c3aed" });
    expect(violet.map(({ token }) => token)).toEqual(["state-progress"]);
    expect(checkThemeHues({ ...kitThemeValues.light, brand: "oklch(0.5 0.02 30)" })).toEqual([]);
    expect(() => checkThemeHues({ ...kitThemeValues.light, brand: "tomato" })).toThrow("--brand");
  });

  it("toOklch lê hex, rgb() e oklch() no mesmo espaço e devolve undefined fora deles", () => {
    const fromHex = toOklch("#087cf0");
    expect(fromHex?.l).toBeCloseTo(0.5965, 3);
    expect(fromHex?.c).toBeCloseTo(0.1962, 3);
    expect(fromHex?.h).toBeCloseTo(255.42, 1);
    for (const notation of ["#08f", "rgb(8 124 240)", "rgba(8, 124, 240, 0.5)"]) {
      expect(toOklch(notation)?.h, notation).toBeGreaterThan(250);
    }
    expect(toOklch("rgb(8 124 240)")).toEqual(fromHex);
    expect(toOklch("oklch(59.65% 0.1962 255.42deg / 0.8)")).toEqual({
      l: 0.5965,
      c: 0.1962,
      h: 255.42,
    });
    // Vírgula e espaço misturados não são `rgb()` válido.
    expect(toOklch("rgb(8, 124 240)")).toBeUndefined();
    expect(toOklch("rgb(8 124 240, 0.5)")).toBeUndefined();
    expect(toOklch("rgb(8, 124, 240 / 0.5)")).toBeUndefined();
    expect(toOklch("tomato")).toBeUndefined();
    expect(toOklch("var(--brand)")).toBeUndefined();
    expect(hueDistance(350, 10)).toBe(20);
  });
});

describe("checkThemeContrast (tema próprio)", () => {
  it("um tema com texto apagado quase da cor do fundo reprova nos pares desse texto", () => {
    // Cinza #bbbbbb sobre branco: ~1,9:1, abaixo dos 4,5 de texto.
    const values = {
      ...kitThemeValues.light,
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
    const values = { ...kitThemeValues.light, background: "#ffffff", destructive: "#c00000" };
    const tinted = "erro sobre o próprio tom tingido (botão e badge destrutivos)";
    const names = (base: "light" | "dark") =>
      checkThemeContrast(values, base).map(({ pair }) => pair.name);
    expect(names("light")).not.toContain(tinted);
    expect(names("dark")).toContain(tinted);
  });

  it("token sem valor falha explícito com o nome do token", () => {
    const values = { ...kitThemeValues.light, ring: "" };
    expect(() => checkThemeContrast(values)).toThrow("--ring");
  });
});
