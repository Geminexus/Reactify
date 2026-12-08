import type { DayPickerLocale } from "react-day-picker";

import type { KitDensity } from "../foundations/vocabulary";
import { kitBreakpoints } from "./breakpoints";
import { warnOnce } from "./dev-warning";
import type { KitIcons } from "./icons";
import type { KitDefaults } from "./kit-defaults";
import type { KitSize, KitVisualConfig } from "./kit-init";
import type { KitProviderProps } from "./kit-provider";
import type { KitMessages, KitMessagesByLocale } from "./messages";
import { kitThemes, type KitTheme } from "./theme";
import type { ToasterProps } from "./toaster-host";

/** As preferências da pessoa: tema, tamanho do texto e densidade. */
export interface KitPreferences {
  theme: KitTheme;
  /** `undefined` segue o app. */
  size: KitSize | undefined;
  /** `undefined` segue o app. */
  density: KitDensity | undefined;
}

export interface KitPreferencesConfig {
  /** Chave do `localStorage` (padrão `"kit"`); `null` não grava nada. */
  storageKey?: string | null;
  /** Valores de quem ainda não escolheu. */
  defaults?: Partial<KitPreferences>;
  /** Forma controlada (use com `storageKey: null`). */
  value?: Partial<KitPreferences>;
  /** Chamada a cada mudança de preferência. */
  onChange?: (preferences: KitPreferences) => void;
}

/**
 * A configuração do kit do app, escrita uma vez. Estende a config visual
 * (`brand`, `brandAccent`, `radius`, `font`, `scale`, `density`) com as chaves
 * do provider.
 */
export interface KitConfig extends KitVisualConfig {
  locale?: string;
  dateLocale?: DayPickerLocale;
  currency?: string;
  messages?: Partial<KitMessages> | KitMessagesByLocale;
  icons?: Partial<KitIcons>;
  defaults?: KitDefaults;
  display?: KitProviderProps["display"];
  toaster?: ToasterProps | false;
  preferences?: KitPreferencesConfig;
}

const breakpointKeys: readonly string[] = ["base", ...kitBreakpoints, "mobile"];
const radiusOptions = ["none", "sm", "md", "lg", "full"];
const densityOptions = ["default", "comfortable", "compact"];
const sizeOptions = ["small", "default", "large", "x-large"];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// Sem `CSS.supports` (servidor, jsdom) não dá para julgar: aceita.
function isCssColor(value: unknown): boolean {
  if (typeof value !== "string" || value.trim() === "") return false;
  const css = (globalThis as { CSS?: { supports?: (property: string, value: string) => boolean } })
    .CSS;
  if (typeof css?.supports !== "function") return true;
  return css.supports("color", value);
}

function inList(value: unknown, list: readonly string[]): boolean {
  return typeof value === "string" && list.includes(value);
}

// Valida um valor por breakpoint ou único; devolve `true` se está tudo certo.
function checkResponsive(
  label: string,
  key: string,
  value: unknown,
  isValid: (item: unknown) => boolean,
  rule: string,
): boolean {
  if (isValid(value)) return true;
  if (!isRecord(value)) {
    warnOnce(`${label}: \`${key}\` inválido (${String(value)}). ${rule}.`);
    return false;
  }
  let ok = true;
  for (const [name, item] of Object.entries(value)) {
    if (!breakpointKeys.includes(name)) {
      warnOnce(
        `${label}: \`${key}\` tem a chave \`${name}\`. As chaves aceitas são ${breakpointKeys.join(", ")}.`,
      );
      ok = false;
    } else if (item !== undefined && !isValid(item)) {
      warnOnce(`${label}: \`${key}.${name}\` inválido (${String(item)}). ${rule}.`);
      ok = false;
    }
  }
  return ok;
}

const isScale = (item: unknown) => typeof item === "number" && item >= 0.5 && item <= 2;

/**
 * Valida a config e devolve uma cópia sem as chaves inválidas. Avisa no
 * console em dev (um aviso por problema) e nunca lança. A remoção vale
 * também em produção; o resolvedor do `<html>` ignoraria a chave de todo modo.
 */
export function validateKitConfig(config: KitConfig, label: string): KitConfig {
  const result: KitConfig = { ...config };

  for (const key of ["brand", "brandAccent"] as const) {
    if (result[key] !== undefined && !isCssColor(result[key])) {
      warnOnce(`${label}: \`${key}\` precisa ser uma cor CSS (recebeu "${String(result[key])}").`);
      delete result[key];
    }
  }

  if (result.radius !== undefined && !inList(result.radius, radiusOptions)) {
    warnOnce(
      `${label}: \`radius\` inválido ("${String(result.radius)}"). As opções são ${radiusOptions.join(", ")}.`,
    );
    delete result.radius;
  }

  if (
    result.scale !== undefined &&
    !checkResponsive(label, "scale", result.scale, isScale, "Use um número entre 0,5 e 2")
  ) {
    delete result.scale;
  }

  if (
    result.density !== undefined &&
    !checkResponsive(
      label,
      "density",
      result.density,
      (item) => inList(item, densityOptions),
      `As opções são ${densityOptions.join(", ")}`,
    )
  ) {
    delete result.density;
  }

  if (result.font !== undefined) {
    if (!isRecord(result.font)) {
      warnOnce(`${label}: \`font\` precisa ser um objeto com \`sans\`, \`mono\` ou \`display\`.`);
      delete result.font;
    } else {
      const font = { ...result.font };
      for (const [name, item] of Object.entries(font)) {
        if (typeof item !== "string") {
          warnOnce(`${label}: \`font.${name}\` precisa ser um texto (a lista de famílias CSS).`);
          delete font[name as keyof typeof font];
        }
      }
      result.font = font;
    }
  }

  const defaults = result.preferences?.defaults;
  if (result.preferences && isRecord(defaults)) {
    const clean: Partial<KitPreferences> = { ...defaults };
    const rules = [
      ["theme", kitThemes],
      ["size", sizeOptions],
      ["density", densityOptions],
    ] as const;
    for (const [name, list] of rules) {
      if (clean[name] !== undefined && !inList(clean[name], list)) {
        warnOnce(
          `${label}: \`preferences.defaults.${name}\` inválido ("${String(clean[name])}"). As opções são ${list.join(", ")}.`,
        );
        delete clean[name];
      }
    }
    result.preferences = { ...result.preferences, defaults: clean };
  }

  return result;
}

/**
 * Declara a configuração do kit do app, com tipos e validação em dev.
 * Devolve a própria config (sem as chaves inválidas) para passar ao provider.
 * Uma prop solta do `KitProvider` vence a chave de mesmo nome daqui.
 *
 * @example
 * export const kit = createKit({ brand: "#e11d48" });
 *
 * As chaves: `brand`, `brandAccent`, `radius`, `font`, `scale`, `density`,
 * `locale`, `dateLocale`, `currency`, `messages`, `icons`, `defaults`,
 * `display`, `toaster` e `preferences`.
 */
export function createKit(config: KitConfig): KitConfig {
  return validateKitConfig(config, "createKit");
}
