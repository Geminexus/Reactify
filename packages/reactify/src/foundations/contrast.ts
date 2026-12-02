/**
 * Contraste WCAG 2 entre duas cores CSS, para garantir que cada par
 * texto/fundo dos tokens passa AA nos dois temas.
 *
 * Aceita só as duas notações que `tokens.css` usa: `oklch(L C H)` (L em 0–1
 * ou em %) e hex de 3 ou 6 dígitos. Cor com alfa não tem contraste definido
 * sem o fundo de baixo, então falha explícito, como qualquer outra notação.
 */

/** Tokens de cor de `tokens.css` que entram em algum par de contraste. */
export const TOKEN_NAMES = [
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
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "brand",
  "ring",
  "input",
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
] as const;

export type TokenName = (typeof TOKEN_NAMES)[number];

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
  fg: TokenName;
  bg: TokenName;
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
  tintOver?: TokenName;
}

// Selo apagado do `StatusBadge` (preset `muted`): o texto apagado sobre o
// próprio tom a 14% (o `tonal` de cor livre, `color-mix` com transparente),
// sobre o fundo e sobre o cartão (a tabela dentro de um `Card`).
const mutedBadgePairs: ReadonlyArray<ContrastPair> = (
  [
    ["fundo", "background"],
    ["cartão", "card"],
  ] as const
).map(([surface, tintOver]) => ({
  area: "tones" as const,
  name: `selo apagado sobre o ${surface} (texto apagado tingido a 14%)`,
  fg: "muted-foreground" as const,
  bg: "muted-foreground" as const,
  min: 4.5 as const,
  bgTint: { light: 0.14, dark: 0.14 },
  tintOver,
}));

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
  // Item escolhido da List: o fundo `accent` (o da linha marcada da tabela e
  // do destaque do teclado) sob o texto (par "texto sobre accent") e o texto
  // secundário ("texto apagado sobre accent"), com o fio interno em
  // `muted-foreground`, marca de estado que pede 3:1 contra o fundo do item
  // (o fio de campo, `input`, não chega a 3:1 sobre `accent`).
  ...mutedBadgePairs,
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
  {
    area: "tones",
    name: "contorno de aviso sobre fundo",
    fg: "state-warning-foreground",
    bg: "background",
    min: 4.5,
  },
  {
    area: "tones",
    name: "contorno de aviso sobre cartão",
    fg: "state-warning-foreground",
    bg: "card",
    min: 4.5,
  },
  {
    area: "tones",
    name: "contorno de informação sobre fundo",
    fg: "state-info-foreground",
    bg: "background",
    min: 4.5,
  },
  {
    area: "tones",
    name: "contorno de informação sobre cartão",
    fg: "state-info-foreground",
    bg: "card",
    min: 4.5,
  },
  {
    area: "tones",
    name: "contorno de andamento sobre fundo",
    fg: "state-progress-foreground",
    bg: "background",
    min: 4.5,
  },
  {
    area: "tones",
    name: "contorno de andamento sobre cartão",
    fg: "state-progress-foreground",
    bg: "card",
    min: 4.5,
  },
  {
    area: "tones",
    name: "contorno de sucesso sobre fundo",
    fg: "state-success-foreground",
    bg: "background",
    min: 4.5,
  },
  {
    area: "tones",
    name: "contorno de sucesso sobre cartão",
    fg: "state-success-foreground",
    bg: "card",
    min: 4.5,
  },
  {
    area: "tones",
    name: "contorno de erro de estado sobre fundo",
    fg: "state-danger-foreground",
    bg: "background",
    min: 4.5,
  },
  {
    area: "tones",
    name: "contorno de erro de estado sobre cartão",
    fg: "state-danger-foreground",
    bg: "card",
    min: 4.5,
  },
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
