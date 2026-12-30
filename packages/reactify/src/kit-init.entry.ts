/*
 * Entrada do arquivo `kit-init.js`: script clássico (IIFE) para CSP estrita
 * (`script-src 'self'`). Lê as opções dos `data-*` da própria tag e aplica a
 * primeira pintura. Não vai no `exports` como módulo: o build é o
 * `vite.init.config.ts`.
 */
import { applyRootState, kitInit, resolveRootState, type KitInitOptions } from "./lib/kit-init";
import type { KitBreakpoint } from "./lib/breakpoints";
import type { KitSize, KitVisualConfig } from "./lib/kit-init";
import type { KitDensity } from "./foundations/vocabulary";
import type { KitTheme } from "./lib/theme";

// Validação enxuta, sem importar o `kit-config` (que engordaria o arquivo): o que
// não vale conta como ausente e sai calado, pois a IIFE não tem como avisar o dev
// com contexto. O `kitScript` (inline) avisa em dev; aqui só se protege a página.
const breakpoints = ["base", "sm", "md", "lg", "xl"];
// O breakpoint de celular é um dos de cima da `base` (`kitBreakpoints`).
const mobileBreakpoints = ["sm", "md", "lg", "xl"];
const themes = ["light", "dark", "system"];
const sizes = ["small", "default", "large", "x-large"];
const densities = ["default", "comfortable", "compact"];
const radii = ["none", "sm", "md", "lg", "full"];

const oneOf = (list: string[], value: unknown) =>
  typeof value === "string" && list.indexOf(value) !== -1;
const isColor = (value: unknown) =>
  typeof value === "string" &&
  value.trim() !== "" &&
  (typeof CSS === "undefined" ||
    typeof CSS.supports !== "function" ||
    CSS.supports("color", value));
const isScale = (value: unknown) => typeof value === "number" && value >= 0.5 && value <= 2;
const isDensity = (value: unknown) => oneOf(densities, value);

// Valor único ou objeto por breakpoint (`mobile` incluso): fica só com o que vale.
function cleanResponsive(value: unknown, isValid: (item: unknown) => boolean): unknown {
  if (isValid(value)) return value;
  if (typeof value !== "object" || value === null) return undefined;
  const result: Record<string, unknown> = {};
  for (const name of [...breakpoints, "mobile"]) {
    const item = (value as Record<string, unknown>)[name];
    if (isValid(item)) result[name] = item;
  }
  return Object.keys(result).length > 0 ? result : undefined;
}

function cleanConfig(raw: Record<string, unknown>): KitVisualConfig {
  const config: Record<string, unknown> = {};
  if (isColor(raw.brand)) config.brand = raw.brand;
  if (isColor(raw.brandAccent)) config.brandAccent = raw.brandAccent;
  if (isColor(raw.neutral)) config.neutral = raw.neutral;
  if (oneOf(radii, raw.radius)) config.radius = raw.radius;
  if (typeof raw.font === "object" && raw.font !== null) {
    const font: Record<string, string> = {};
    for (const name of ["sans", "mono", "display"]) {
      const item = (raw.font as Record<string, unknown>)[name];
      if (typeof item === "string") font[name] = item;
    }
    if (Object.keys(font).length > 0) config.font = font;
  }
  const scale = cleanResponsive(raw.scale, isScale);
  if (scale !== undefined) config.scale = scale;
  const density = cleanResponsive(raw.density, isDensity);
  if (density !== undefined) config.density = density;
  return config as KitVisualConfig;
}

const script = document.currentScript;
const options: KitInitOptions = {};

if (script) {
  const read = (name: string) => script.getAttribute("data-" + name) ?? undefined;

  const storageKey = read("storage-key");
  if (script.hasAttribute("data-no-storage")) options.storageKey = null;
  else if (storageKey !== undefined) options.storageKey = storageKey;

  const themeStorageKey = read("theme-storage-key");
  if (themeStorageKey !== undefined) options.themeStorageKey = themeStorageKey;

  const defaultTheme = read("default-theme");
  if (oneOf(themes, defaultTheme)) options.defaultTheme = defaultTheme as KitTheme;
  const defaultSize = read("default-size");
  if (oneOf(sizes, defaultSize)) options.defaultSize = defaultSize as KitSize;
  const defaultDensity = read("default-density");
  if (oneOf(densities, defaultDensity)) options.defaultDensity = defaultDensity as KitDensity;
  const mobileBreakpoint = read("mobile-breakpoint");
  if (oneOf(mobileBreakpoints, mobileBreakpoint)) {
    options.mobileBreakpoint = mobileBreakpoint as KitBreakpoint;
  }

  const config = read("config");
  if (config !== undefined) {
    try {
      const parsed: unknown = JSON.parse(config);
      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
        options.config = cleanConfig(parsed as Record<string, unknown>);
      }
    } catch {
      // JSON inválido: ignora a config e segue com o resto.
    }
  }
}

kitInit(options, resolveRootState, applyRootState);
