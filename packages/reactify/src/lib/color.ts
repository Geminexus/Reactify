/**
 * Cor em partes e as conversões entre as notações que uma pessoa digita
 * (hex, `rgb()` e `hsl()`). Funções puras, sem DOM: servem ao campo de cor e
 * a quem precisa ler, escrever ou comparar cores no app.
 */

/** Uma cor em vermelho, verde e azul (0 a 255) e alfa (0 a 1). */
export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

/** Uma cor em matiz (0 a 360), saturação e brilho (0 a 1) e alfa (0 a 1). */
export interface HsvaColor {
  h: number;
  s: number;
  v: number;
  a: number;
}

/** A notação em que a cor é escrita. */
export type ColorFormat = "hex" | "rgb" | "hsl";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const HEX = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
// `rgb(29 78 216)`, `rgb(29, 78, 216)`, `rgba(29, 78, 216, 0.5)`, `rgb(29 78 216 / 50%)`.
const FUNCTION = /^(rgb|hsl)a?\(\s*([^)]+?)\s*\)$/i;

function readAlpha(text: string | undefined): number | undefined {
  if (text === undefined) return 1;
  const value = text.endsWith("%") ? Number(text.slice(0, -1)) / 100 : Number(text);
  return Number.isFinite(value) ? clamp(value, 0, 1) : undefined;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const sector = (((h % 360) + 360) % 360) / 60;
  const second = chroma * (1 - Math.abs((sector % 2) - 1));
  const base = l - chroma / 2;
  const [r, g, b] =
    sector < 1
      ? [chroma, second, 0]
      : sector < 2
        ? [second, chroma, 0]
        : sector < 3
          ? [0, chroma, second]
          : sector < 4
            ? [0, second, chroma]
            : sector < 5
              ? [second, 0, chroma]
              : [chroma, 0, second];
  return [(r + base) * 255, (g + base) * 255, (b + base) * 255];
}

/**
 * Lê uma cor escrita em hex (`#1d4ed8`, `1D4ED8`, `#18f`, com alfa em
 * `#1d4ed880`), em `rgb()`/`rgba()` ou em `hsl()`/`hsla()` (com vírgulas ou
 * espaços, alfa em número ou porcentagem). Texto que não é uma dessas
 * notações devolve `undefined`: nome de cor (`red`), `oklch()` e `var()` são
 * do navegador, não desta função.
 *
 * @example
 * parseColor("#1d4ed8"); // { r: 29, g: 78, b: 216, a: 1 }
 */
export function parseColor(text: string): RgbaColor | undefined {
  const value = text.trim();
  const hex = HEX.exec(value);
  if (hex) {
    let digits = hex[1]!;
    if (digits.length <= 4) digits = [...digits].map((digit) => digit + digit).join("");
    const part = (start: number) => Number.parseInt(digits.slice(start, start + 2), 16);
    return { r: part(0), g: part(2), b: part(4), a: digits.length === 8 ? part(6) / 255 : 1 };
  }
  const call = FUNCTION.exec(value);
  if (!call) return undefined;
  const [channels, alphaText] = call[2]!.split("/").map((piece) => piece.trim());
  const parts = channels!.split(/[\s,]+/).filter(Boolean);
  // Com vírgulas, o alfa é a quarta parte; com barra, vem depois dela.
  const alpha = readAlpha(alphaText ?? parts[3]);
  if (alpha === undefined || parts.length < 3 || parts.length > (alphaText ? 3 : 4)) {
    return undefined;
  }
  const number = (piece: string) => Number(piece.replace(/(%|deg)$/, ""));
  const [first, second, third] = [number(parts[0]!), number(parts[1]!), number(parts[2]!)];
  if (![first, second, third].every(Number.isFinite)) return undefined;
  if (call[1]!.toLowerCase() === "rgb") {
    return { r: clamp(first, 0, 255), g: clamp(second, 0, 255), b: clamp(third, 0, 255), a: alpha };
  }
  const [r, g, b] = hslToRgb(first, clamp(second, 0, 100) / 100, clamp(third, 0, 100) / 100);
  return { r, g, b, a: alpha };
}

const hexPair = (value: number) =>
  Math.round(clamp(value, 0, 255))
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();

// Duas casas no alfa: o bastante para a tela, sem ruído no texto.
const alphaText = (alpha: number) => String(Math.round(clamp(alpha, 0, 1) * 100) / 100);

function rgbToHsl({ r, g, b }: RgbaColor): [number, number, number] {
  const [red, green, blue] = [r / 255, g / 255, b / 255];
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const lightness = (max + min) / 2;
  const delta = max - min;
  if (delta === 0) return [0, 0, lightness];
  const saturation = delta / (1 - Math.abs(2 * lightness - 1));
  const hue =
    max === red
      ? ((green - blue) / delta) % 6
      : max === green
        ? (blue - red) / delta + 2
        : (red - green) / delta + 4;
  return [(hue * 60 + 360) % 360, saturation, lightness];
}

/**
 * Escreve a cor na notação pedida: hex em maiúsculas (`#1D4ED8`), `rgb(29 78
 * 216)` ou `hsl(224 76% 48%)`. O alfa só entra com `alpha: true` e quando é
 * menor que 1 (`#1D4ED880`, `rgb(29 78 216 / 0.5)`); sem ele, a cor sai opaca.
 *
 * @example
 * formatColor({ r: 29, g: 78, b: 216, a: 1 }, "hex"); // "#1D4ED8"
 */
export function formatColor(
  color: RgbaColor,
  format: ColorFormat = "hex",
  options: { alpha?: boolean } = {},
): string {
  const translucent = options.alpha === true && color.a < 1;
  if (format === "hex") {
    const base = `#${hexPair(color.r)}${hexPair(color.g)}${hexPair(color.b)}`;
    return translucent ? `${base}${hexPair(color.a * 255)}` : base;
  }
  const tail = translucent ? ` / ${alphaText(color.a)}` : "";
  if (format === "rgb") {
    const [r, g, b] = [color.r, color.g, color.b].map((value) => Math.round(clamp(value, 0, 255)));
    return `rgb(${r} ${g} ${b}${tail})`;
  }
  const [h, s, l] = rgbToHsl(color);
  return `hsl(${Math.round(h) % 360} ${Math.round(s * 100)}% ${Math.round(l * 100)}%${tail})`;
}

/** A cor em matiz, saturação e brilho: o que a área e o trilho do seletor movem. */
export function rgbaToHsva({ r, g, b, a }: RgbaColor): HsvaColor {
  const [red, green, blue] = [r / 255, g / 255, b / 255];
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);
  const hue =
    delta === 0
      ? 0
      : max === red
        ? ((green - blue) / delta) % 6
        : max === green
          ? (blue - red) / delta + 2
          : (red - green) / delta + 4;
  return { h: (hue * 60 + 360) % 360, s: max === 0 ? 0 : delta / max, v: max, a };
}

/** O caminho de volta do `rgbaToHsva`. */
export function hsvaToRgba({ h, s, v, a }: HsvaColor): RgbaColor {
  const lightness = v * (1 - s / 2);
  const saturation =
    lightness === 0 || lightness === 1 ? 0 : (v - lightness) / Math.min(lightness, 1 - lightness);
  const [r, g, b] = hslToRgb(h, saturation, lightness);
  return { r, g, b, a };
}

/** A luminância relativa da WCAG 2 (0 é preto, 1 é branco); o alfa não entra. */
function luminance({ r, g, b }: RgbaColor): number {
  const channel = (value: number) => {
    const unit = clamp(value, 0, 255) / 255;
    return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * O contraste WCAG 2 entre duas cores opacas, de 1 (iguais) a 21 (preto no
 * branco); 4,5 é o AA do texto comum e 3, o do texto grande e dos controles.
 * Aceita a cor em partes ou em texto (`parseColor`); texto que não é cor
 * devolve `undefined`. O alfa é ignorado: cor translúcida não tem contraste
 * sem o fundo de baixo.
 *
 * @example
 * colorContrast("#1D4ED8", "#FFFFFF"); // 6.7
 */
export function colorContrast(
  first: RgbaColor | string,
  second: RgbaColor | string,
): number | undefined {
  const a = typeof first === "string" ? parseColor(first) : first;
  const b = typeof second === "string" ? parseColor(second) : second;
  if (!a || !b) return undefined;
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}
