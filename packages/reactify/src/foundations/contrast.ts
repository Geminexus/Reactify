/**
 * Contraste WCAG 2 entre duas cores CSS, para garantir que cada par
 * texto/fundo dos tokens passa AA nos dois temas.
 *
 * Aceita só as duas notações que `tokens.css` usa: `oklch(L C H)` (L em 0–1
 * ou em %) e hex de 3 ou 6 dígitos. Cor com alfa não tem contraste definido
 * sem o fundo de baixo, então falha explícito, como qualquer outra notação.
 * O `toOklch` (matiz da marca) lê também `rgb()`.
 */

import {
  mutedBadgePairs,
  raisedSurfacePairs,
  progressPairs,
  selectedRowPairs,
  toastIconPairs,
  toneOutlinePairs,
} from "./contrast-groups";

/**
 * Tokens de cor que um tema precisa definir: os que entram em algum par de
 * contraste (`CONTRAST_PAIRS`). Um tema próprio (`[data-theme="nome"]`)
 * redefine estes; os demais tokens de cor (`chart-*`, `sidebar-border`,
 * `sidebar-ring`, `skeleton`, sombras) são opcionais e, sem redefinição,
 * chegam herdados do tema de baixo. O `skeleton` deriva do `foreground`:
 * herdado, vem calculado com a tinta do tema de baixo; redefina-o com a do
 * tema próprio. `checkThemeContrast` confere os valores.
 *
 * O link (`link`), o destaque de texto (`text-highlight` e o texto sobre ele)
 * e o texto no acento da marca (`brand-accent-foreground`) entram nos pares:
 * um tema próprio que parte de `kitThemeValues` já os traz.
 */
export const kitThemeTokens = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "secondary",
  "secondary-foreground",
  "secondary-raised",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "accent-raised",
  "destructive",
  "destructive-foreground",
  "brand",
  "ring",
  "input",
  "border",
  "sidebar",
  "sidebar-foreground",
  "sidebar-accent",
  "sidebar-accent-foreground",
  "sidebar-primary",
  "sidebar-primary-foreground",
  "state-warning",
  "state-warning-foreground",
  "state-info",
  "state-info-foreground",
  "state-progress",
  "state-progress-foreground",
  "state-success",
  "state-success-foreground",
  "state-danger",
  "state-danger-foreground",
  "primary-outline",
  "state-warning-solid",
  "state-warning-solid-foreground",
  "state-info-solid",
  "state-info-solid-foreground",
  "state-progress-solid",
  "state-progress-solid-foreground",
  "state-success-solid",
  "state-success-solid-foreground",
  "state-danger-solid",
  "state-danger-solid-foreground",
  "link",
  "text-highlight",
  "text-highlight-foreground",
  "brand-accent-foreground",
] as const;

export type KitThemeToken = (typeof kitThemeTokens)[number];

/**
 * Áreas em que a página de Cor agrupa os pares, na ordem em que aparecem lá.
 * O rótulo de cada uma fica na página; aqui só a chave.
 */
export const CONTRAST_AREAS = [
  "surfaces",
  "action",
  "focus",
  "sidebar",
  "states",
  "tones",
] as const;

export type ContrastArea = (typeof CONTRAST_AREAS)[number];

export interface ContrastPair {
  area: ContrastArea;
  name: string;
  fg: KitThemeToken;
  bg: KitThemeToken;
  /** 4,5 para texto; 3 para texto grande e para marcas não textuais (foco, acento). */
  min: 4.5 | 3;
  /**
   * Fundo tingido: `bg` pintado com esta opacidade sobre `--background`, como
   * `bg-destructive/10` no claro e `/20` no escuro.
   */
  bgTint?: { light: number; dark: number };
  /**
   * Base do fundo tingido quando não é `--background` (o selo apagado sobre
   * o `--card`, dentro de um cartão). Padrão: `background`.
   */
  tintOver?: KitThemeToken;
}

export const CONTRAST_PAIRS: ReadonlyArray<ContrastPair> = [
  { area: "surfaces", name: "texto sobre fundo", fg: "foreground", bg: "background", min: 4.5 },
  { area: "surfaces", name: "texto sobre cartão", fg: "card-foreground", bg: "card", min: 4.5 },
  {
    area: "surfaces",
    name: "texto sobre popover",
    fg: "popover-foreground",
    bg: "popover",
    min: 4.5,
  },
  // Link: a tinta do texto (`--link`) sobre as superfícies de leitura; o
  // sublinhado é o `--ring`, que já tem os 3:1 de foco.
  { area: "surfaces", name: "link sobre fundo", fg: "link", bg: "background", min: 4.5 },
  { area: "surfaces", name: "link sobre cartão", fg: "link", bg: "card", min: 4.5 },
  // Destaque de texto (`mark` da camada base, busca): a tinta clara da marca.
  {
    area: "surfaces",
    name: "texto sobre o destaque de texto",
    fg: "text-highlight-foreground",
    bg: "text-highlight",
    min: 4.5,
  },
  // Texto no acento da marca (rótulo de seção, número de destaque): o
  // `--brand-accent` escurecido (claro) ou clareado (escuro) no mesmo matiz.
  {
    area: "surfaces",
    name: "texto no acento da marca sobre fundo",
    fg: "brand-accent-foreground",
    bg: "background",
    min: 4.5,
  },
  {
    area: "surfaces",
    name: "texto no acento da marca sobre cartão",
    fg: "brand-accent-foreground",
    bg: "card",
    min: 4.5,
  },
  {
    area: "surfaces",
    name: "texto apagado sobre fundo",
    fg: "muted-foreground",
    bg: "background",
    min: 4.5,
  },
  {
    area: "surfaces",
    name: "texto apagado sobre cartão",
    fg: "muted-foreground",
    bg: "card",
    min: 4.5,
  },
  {
    area: "surfaces",
    name: "texto apagado sobre muted",
    fg: "muted-foreground",
    bg: "muted",
    min: 4.5,
  },
  // Campo `filled`: fundo `muted` com texto, placeholder (par acima) e o fio de
  // baixo em `muted-foreground`, que passa os 3:1 de componente (WCAG 1.4.11)
  // com folga; o fio de campo (`input`) não chega a 3:1 sobre `muted`.
  {
    area: "surfaces",
    name: "texto sobre muted (campo filled)",
    fg: "foreground",
    bg: "muted",
    min: 4.5,
  },
  // Campo `tonal`: o mesmo fundo `muted` do `filled`, com o fio em volta em
  // `muted-foreground`, que passa os 3:1 de componente sobre o próprio fundo e
  // sobre o fundo da página (o `border` não chega lá).
  {
    area: "surfaces",
    name: "fio do campo tonal sobre muted",
    fg: "muted-foreground",
    bg: "muted",
    min: 3,
  },
  {
    area: "surfaces",
    name: "fio do campo tonal sobre o fundo",
    fg: "muted-foreground",
    bg: "background",
    min: 3,
  },
  {
    area: "surfaces",
    name: "texto apagado sobre accent",
    fg: "muted-foreground",
    bg: "accent",
    min: 4.5,
  },
  {
    area: "surfaces",
    name: "texto apagado sobre popover",
    fg: "muted-foreground",
    bg: "popover",
    min: 4.5,
  },
  {
    area: "sidebar",
    name: "texto apagado na barra lateral",
    fg: "muted-foreground",
    bg: "sidebar",
    min: 4.5,
  },
  {
    area: "sidebar",
    name: "texto apagado no item ativo da barra lateral",
    fg: "muted-foreground",
    bg: "sidebar-accent",
    min: 4.5,
  },
  {
    area: "action",
    name: "texto da primária sobre a primária",
    fg: "primary-foreground",
    bg: "primary",
    min: 4.5,
  },
  {
    area: "surfaces",
    name: "texto sobre secundária",
    fg: "secondary-foreground",
    bg: "secondary",
    min: 4.5,
  },
  { area: "surfaces", name: "texto sobre accent", fg: "accent-foreground", bg: "accent", min: 4.5 },
  { area: "action", name: "erro sobre fundo", fg: "destructive", bg: "background", min: 4.5 },
  { area: "action", name: "erro sobre cartão", fg: "destructive", bg: "card", min: 4.5 },
  { area: "action", name: "erro sobre popover", fg: "destructive", bg: "popover", min: 4.5 },
  { area: "action", name: "erro sobre accent", fg: "destructive", bg: "accent", min: 4.5 },
  { area: "action", name: "erro sobre muted", fg: "destructive", bg: "muted", min: 4.5 },
  {
    area: "action",
    name: "erro sobre o próprio tom tingido (botão e badge destrutivos)",
    fg: "destructive",
    bg: "destructive",
    min: 4.5,
    bgTint: { light: 0.1, dark: 0.2 },
  },
  {
    area: "action",
    name: "texto sobre erro sólido",
    fg: "destructive-foreground",
    bg: "destructive",
    min: 4.5,
  },
  {
    area: "focus",
    name: "marca sobre fundo (acento, marca pequena)",
    fg: "brand",
    bg: "background",
    min: 3,
  },
  { area: "focus", name: "anel de foco sobre fundo", fg: "ring", bg: "background", min: 3 },
  { area: "focus", name: "anel de foco sobre cartão", fg: "ring", bg: "card", min: 3 },
  // Borda de campo é componente de interface (WCAG 1.4.11): 3:1 contra o que a cerca.
  { area: "focus", name: "borda de campo sobre fundo", fg: "input", bg: "background", min: 3 },
  { area: "focus", name: "borda de campo sobre cartão", fg: "input", bg: "card", min: 3 },
  {
    area: "focus",
    name: "anel de foco sobre muted (campo filled)",
    fg: "ring",
    bg: "muted",
    min: 3,
  },
  {
    area: "sidebar",
    name: "texto da barra lateral",
    fg: "sidebar-foreground",
    bg: "sidebar",
    min: 4.5,
  },
  {
    area: "sidebar",
    name: "item ativo da barra lateral",
    fg: "sidebar-accent-foreground",
    bg: "sidebar-accent",
    min: 4.5,
  },
  {
    area: "sidebar",
    name: "primária da barra lateral",
    fg: "sidebar-primary-foreground",
    bg: "sidebar-primary",
    min: 4.5,
  },
  {
    area: "states",
    name: "estado aviso",
    fg: "state-warning-foreground",
    bg: "state-warning",
    min: 4.5,
  },
  {
    area: "states",
    name: "estado informação",
    fg: "state-info-foreground",
    bg: "state-info",
    min: 4.5,
  },
  {
    area: "states",
    name: "estado andamento",
    fg: "state-progress-foreground",
    bg: "state-progress",
    min: 4.5,
  },
  {
    area: "states",
    name: "estado sucesso",
    fg: "state-success-foreground",
    bg: "state-success",
    min: 4.5,
  },
  {
    area: "states",
    name: "estado erro",
    fg: "state-danger-foreground",
    bg: "state-danger",
    min: 4.5,
  },
  // Tons do vocabulário (`vocabulary.ts`). `flat`: texto sobre o sólido do tom.
  {
    area: "tones",
    name: "texto sobre aviso sólido",
    fg: "state-warning-solid-foreground",
    bg: "state-warning-solid",
    min: 4.5,
  },
  {
    area: "tones",
    name: "texto sobre informação sólida",
    fg: "state-info-solid-foreground",
    bg: "state-info-solid",
    min: 4.5,
  },
  {
    area: "tones",
    name: "texto sobre andamento sólido",
    fg: "state-progress-solid-foreground",
    bg: "state-progress-solid",
    min: 4.5,
  },
  {
    area: "tones",
    name: "texto sobre sucesso sólido",
    fg: "state-success-solid-foreground",
    bg: "state-success-solid",
    min: 4.5,
  },
  {
    area: "tones",
    name: "texto sobre erro de estado sólido",
    fg: "state-danger-solid-foreground",
    bg: "state-danger-solid",
    min: 4.5,
  },
  // `outlined`, `text` e `plain`: a cor do tom é texto e contorno sobre fundo e
  // cartão. Passar 4,5:1 como texto cobre também os 3:1 do contorno.
  {
    area: "action",
    name: "contorno da primária sobre fundo",
    fg: "primary-outline",
    bg: "background",
    min: 4.5,
  },
  {
    area: "action",
    name: "contorno da primária sobre cartão",
    fg: "primary-outline",
    bg: "card",
    min: 4.5,
  },
  {
    area: "action",
    name: "primária sobre o próprio tom tingido (tonal da primária)",
    fg: "primary-outline",
    bg: "primary",
    min: 4.5,
    bgTint: { light: 0.1, dark: 0.2 },
  },
  {
    area: "action",
    name: "primária sobre o tom tingido no hover (tonal da primária)",
    fg: "primary-outline",
    bg: "primary",
    min: 4.5,
    bgTint: { light: 0.15, dark: 0.25 },
  },
  ...mutedBadgePairs,
  ...raisedSurfacePairs,
  ...toastIconPairs,
  ...progressPairs,
  ...selectedRowPairs,
  // Item atual da List (`aria-current`, um só): o fundo `accent` (o do
  // destaque do teclado; a linha marcada da tabela usa a primária tingida,
  // `selectedRowPairs`) sob o texto (par "texto sobre accent") e o texto secundário
  // ("texto apagado sobre accent"), com o fio interno em `muted-foreground`,
  // marca de estado que pede 3:1 contra o fundo do item (o fio de campo,
  // `input`, não chega a 3:1 sobre `accent`).
  {
    area: "focus",
    name: "fio do item escolhido da List sobre accent",
    fg: "muted-foreground",
    bg: "accent",
    min: 3,
  },
  {
    area: "action",
    name: "erro sobre o tom tingido no hover (tonal destrutivo)",
    fg: "destructive",
    bg: "destructive",
    min: 4.5,
    bgTint: { light: 0.15, dark: 0.25 },
  },
  ...toneOutlinePairs,
];

type LinearRgb = readonly [number, number, number];

function srgbToLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function parseHex(hex: string): LinearRgb {
  const digits = hex.slice(1);
  const full =
    digits.length === 3
      ? digits
          .split("")
          .map((d) => d + d)
          .join("")
      : digits;
  if (!/^[0-9a-f]{6}$/i.test(full)) throw new Error(`Hex inválido: ${hex}`);
  const channel = (i: number) => srgbToLinear(parseInt(full.slice(i, i + 2), 16) / 255);
  return [channel(0), channel(2), channel(4)];
}

// OKLCH → OKLab → LMS → sRGB linear, com as matrizes da especificação do
// OKLab. Fora do gamut sRGB o canal é cortado em [0, 1], que é o que a tela
// mostra.
function parseOklch(value: string): LinearRgb {
  const match = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*\)$/i.exec(value);
  if (!match) throw new Error(`OKLCH inválido ou com alfa: ${value}`);
  const lightness = Number(match[1]) / (match[2] === "%" ? 100 : 1);
  const chroma = Number(match[3]);
  const hue = (Number(match[4]) * Math.PI) / 180;
  const a = chroma * Math.cos(hue);
  const b = chroma * Math.sin(hue);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

function toLinearRgb(color: string): LinearRgb {
  const value = color.trim();
  if (value.startsWith("#")) return parseHex(value);
  if (value.toLowerCase().startsWith("oklch(")) return parseOklch(value);
  throw new Error(`Notação de cor não suportada: ${value}`);
}

function relativeLuminance(color: string): number {
  const [r, g, b] = toLinearRgb(color);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razão de contraste WCAG 2 (1 a 21) entre duas cores CSS em OKLCH ou hex. */
export function contrastRatio(fg: string, bg: string): number {
  const a = relativeLuminance(fg);
  const b = relativeLuminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

function linearToSrgb(channel: number): number {
  return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
}

/**
 * Cor resultante de `top` com opacidade `alpha` pintada sobre `bottom`, em hex.
 * A mistura é no sRGB codificado, que é como o navegador compõe camadas.
 */
export function compositeOver(top: string, alpha: number, bottom: string): string {
  const upper = toLinearRgb(top).map(linearToSrgb);
  const lower = toLinearRgb(bottom).map(linearToSrgb);
  return `#${upper
    .map((channel, i) => alpha * channel + (1 - alpha) * lower[i])
    .map((channel) =>
      Math.round(channel * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/** Cor em OKLCH: luminosidade (0–1), croma e matiz em graus (0–360). */
export interface OklchColor {
  l: number;
  c: number;
  h: number;
}

// sRGB linear → LMS → OKLab → OKLCH, com as matrizes da especificação do OKLab.
function linearRgbToOklch([r, g, b]: LinearRgb): OklchColor {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360,
  };
}

// Matiz em [0, 360), sem mexer no valor que já está nesse intervalo.
const normalizeHue = (hue: number) => (hue >= 0 && hue < 360 ? hue : ((hue % 360) + 360) % 360);

const NUMBER = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)`;
// Alfa opcional, ignorado: o matiz não depende dele. A sintaxe moderna o
// separa com `/`; a legada (`rgb()` com vírgulas), com vírgula.
const SLASH_ALPHA = String.raw`(?:\s*/\s*${NUMBER}%?)?`;
const COMMA_ALPHA = String.raw`(?:\s*,\s*${NUMBER}%?)?`;
const RGB_CHANNEL = String.raw`(${NUMBER})(%?)`;
// Ou os três canais com vírgula, ou os três com espaço: nunca misturados.
const RGB_PATTERNS = [
  new RegExp(
    String.raw`^rgba?\(\s*${RGB_CHANNEL}\s*,\s*${RGB_CHANNEL}\s*,\s*${RGB_CHANNEL}${COMMA_ALPHA}\s*\)$`,
    "i",
  ),
  new RegExp(
    String.raw`^rgba?\(\s*${RGB_CHANNEL}\s+${RGB_CHANNEL}\s+${RGB_CHANNEL}${SLASH_ALPHA}\s*\)$`,
    "i",
  ),
];
const OKLCH_PATTERN = new RegExp(
  String.raw`^oklch\(\s*(${NUMBER})(%?)\s+(${NUMBER})(%?)\s+(${NUMBER})(?:deg)?${SLASH_ALPHA}\s*\)$`,
  "i",
);

/**
 * Converte uma cor CSS em hex (3 ou 6 dígitos), `rgb()`/`rgba()` ou `oklch()`
 * para OKLCH. Outra notação (nome de cor, `hsl()`, `var()`, cor relativa)
 * devolve `undefined`: quem chama decide se pula a conferência.
 *
 * Interno do kit (o `checkThemeHues` e o aviso de marca do `createKit`); não
 * sai por `helpers`.
 *
 * @internal
 * @example
 * toOklch("#087cf0"); // { l: 0.5965…, c: 0.1962…, h: 255.4… }
 */
export function toOklch(color: string): OklchColor | undefined {
  const value = color.trim();
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return linearRgbToOklch(parseHex(value));
  const rgb = RGB_PATTERNS.map((pattern) => pattern.exec(value)).find(Boolean);
  if (rgb) {
    const channel = (number: string, percent: string) =>
      srgbToLinear(Math.min(1, Math.max(0, Number(number) / (percent ? 100 : 255))));
    return linearRgbToOklch([
      channel(rgb[1], rgb[2]),
      channel(rgb[3], rgb[4]),
      channel(rgb[5], rgb[6]),
    ]);
  }
  const oklch = OKLCH_PATTERN.exec(value);
  if (oklch) {
    // No `oklch()`, 100% de croma vale 0,4 (CSS Color 4).
    return {
      l: Number(oklch[1]) / (oklch[2] ? 100 : 1),
      c: oklch[4] ? (Number(oklch[3]) / 100) * 0.4 : Number(oklch[3]),
      h: normalizeHue(Number(oklch[5])),
    };
  }
  return undefined;
}

/**
 * Distância entre dois matizes no círculo, em graus (0 a 180).
 *
 * @internal
 */
export function hueDistance(a: number, b: number): number {
  const delta = Math.abs(a - b) % 360;
  return delta > 180 ? 360 - delta : delta;
}
