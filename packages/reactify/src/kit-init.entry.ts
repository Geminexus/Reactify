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
  if (defaultTheme !== undefined) options.defaultTheme = defaultTheme as KitTheme;
  const defaultSize = read("default-size");
  if (defaultSize !== undefined) options.defaultSize = defaultSize as KitSize;
  const defaultDensity = read("default-density");
  if (defaultDensity !== undefined) options.defaultDensity = defaultDensity as KitDensity;
  const mobileBreakpoint = read("mobile-breakpoint");
  if (mobileBreakpoint !== undefined) options.mobileBreakpoint = mobileBreakpoint as KitBreakpoint;

  const config = read("config");
  if (config !== undefined) {
    try {
      const parsed: unknown = JSON.parse(config);
      if (typeof parsed === "object" && parsed !== null && !Array.isArray(parsed)) {
        options.config = parsed as KitVisualConfig;
      }
    } catch {
      // JSON inválido: ignora a config e segue com o resto.
    }
  }
}

kitInit(options, resolveRootState, applyRootState);
