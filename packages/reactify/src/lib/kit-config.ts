import type { DayPickerLocale } from "react-day-picker";

import { toOklch } from "../foundations/contrast";
import { checkThemeHues, kitThemeValues } from "../foundations/theme-contrast";
import type { KitDensity } from "../foundations/vocabulary";
import { kitBreakpoints } from "./breakpoints";
import { warnOnce } from "./dev-warning";
import type { KitIcons } from "./icons";
import type { KitDefaults } from "./kit-defaults";
import type { KitRadius, KitSize, KitVisualConfig } from "./kit-init";
import type { KitProviderProps } from "./kit-provider";
import type { KitMessages, KitMessagesByLocale } from "./messages";
// Ciclo com `theme.tsx` (que importa daqui): seguro porque `kitThemes` só é lido
// dentro de funções, nunca no topo do módulo. Não o use em constante de topo.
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

/** Como o kit lê e grava as preferências da pessoa: chave de armazenamento, padrões, forma controlada e aviso de mudança. */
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
 * (`brand`, `brandAccent`, `neutral`, `radius`, `font`, `scale`, `density`) com
 * as chaves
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
// `satisfies` mais a checagem de exaustividade abaixo: opção nova no tipo sem a lista quebra a compilação.
const radiusOptions = ["none", "sm", "md", "lg", "full"] as const satisfies readonly KitRadius[];
export const kitDensityOptions = [
  "default",
  "comfortable",
  "compact",
] as const satisfies readonly KitDensity[];
export const kitSizeOptions = [
  "small",
  "default",
  "large",
  "x-large",
] as const satisfies readonly KitSize[];
type MissingOptions = [
  Exclude<KitRadius, (typeof radiusOptions)[number]>,
  Exclude<KitDensity, (typeof kitDensityOptions)[number]>,
  Exclude<KitSize, (typeof kitSizeOptions)[number]>,
];
const optionsComplete: MissingOptions extends [never, never, never] ? true : never = true;
void optionsComplete;

// Texto de um valor para a mensagem; nunca lança (objeto sem protótipo, ciclo).
function show(value: unknown): string {
  try {
    return String(value);
  } catch {
    try {
      return JSON.stringify(value) ?? "[objeto]";
    } catch {
      return "[objeto]";
    }
  }
}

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

/**
 * Confere um valor opcional contra a lista de opções: devolve o valor se
 * valer, ou `undefined` (com aviso em dev) se não. Serve a quem valida opções
 * soltas fora do `validateKitConfig`, como o `kitScript`.
 */
export function pickOption<T extends string>(
  label: string,
  name: string,
  value: T | undefined,
  list: readonly string[],
): T | undefined {
  if (value === undefined || inList(value, list)) return value;
  warnOnce(`${label}: \`${name}\` inválido ("${show(value)}"). As opções são ${list.join(", ")}.`);
  return undefined;
}

// Valida um valor único ou por breakpoint. Devolve o valor limpo (só as
// entradas válidas) ou `undefined` quando nada se aproveita.
function cleanResponsive<T>(
  label: string,
  key: string,
  value: unknown,
  isValid: (item: unknown) => boolean,
  rule: string,
): T | undefined {
  if (isValid(value)) return value as T;
  if (!isRecord(value)) {
    warnOnce(`${label}: \`${key}\` inválido (${show(value)}). ${rule}.`);
    return undefined;
  }
  const clean: Record<string, unknown> = {};
  for (const [name, item] of Object.entries(value)) {
    if (!breakpointKeys.includes(name)) {
      warnOnce(
        `${label}: \`${key}\` tem a chave \`${name}\`. As chaves aceitas são ${breakpointKeys.join(", ")}.`,
      );
    } else if (item === undefined) {
      continue;
    } else if (!isValid(item)) {
      warnOnce(`${label}: \`${key}.${name}\` inválido (${show(item)}). ${rule}.`);
    } else {
      clean[name] = item;
    }
  }
  if ("mobile" in clean && Object.keys(clean).length > 1) {
    warnOnce(
      `${label}: \`${key}\` mistura \`mobile\` com outros breakpoints. \`mobile\` só vale sozinho e foi ignorado; use só \`mobile\` ou só os breakpoints (base, sm, md, lg, xl).`,
    );
    delete clean.mobile;
  }
  return Object.keys(clean).length > 0 ? (clean as T) : undefined;
}

const isScale = (item: unknown) => typeof item === "number" && item >= 0.5 && item <= 2;

// Marcas já avisadas: um aviso por marca, mesmo vindo de `createKit` e do `KitProvider`.
const warnedBrands = new Set<string>();

// Avisa em dev quando a marca fica com o matiz perto do erro (o vermelho é a convenção e não
// tem para onde ir). O andamento não entra: o CSS o afasta da marca sozinho.
// Só confere hex, `rgb()` e `oklch()`; outra notação (nome, `var()`) passa.
function warnBrandHue(label: string, brand: string): void {
  if (warnedBrands.has(brand) || !toOklch(brand)) return;
  const { destructive, "state-progress": progress } = kitThemeValues.light;
  const collision = checkThemeHues({ brand, destructive, "state-progress": progress }).find(
    ({ token }) => token === "destructive",
  );
  if (!collision) return;
  warnedBrands.add(brand);
  warnOnce(
    `${label}: a marca (${brand}) tem o matiz a ${collision.distance}° do erro (tijolo): o botão principal pode ler como ação destrutiva. Escolha outra marca ou redefina \`--destructive\` e \`--state-danger*\` (ver Estilos › Cor).`,
  );
}

/**
 * Valida a config e devolve uma cópia sem as chaves inválidas. Avisa no
 * console em dev (um aviso por problema) e nunca lança. A remoção vale
 * também em produção; o resolvedor do `<html>` ignoraria a chave de todo modo.
 */
export function validateKitConfig(config: KitConfig, label: string): KitConfig {
  const result: KitConfig = { ...config };

  for (const key of ["brand", "brandAccent", "neutral"] as const) {
    if (result[key] !== undefined && !isCssColor(result[key])) {
      warnOnce(`${label}: \`${key}\` precisa ser uma cor CSS (recebeu "${show(result[key])}").`);
      delete result[key];
    }
  }
  // Só em dev: o minificador elimina o ramo (e o import) em produção.
  if (process.env.NODE_ENV !== "production" && typeof result.brand === "string") {
    warnBrandHue(label, result.brand);
  }

  if (result.radius !== undefined && !inList(result.radius, radiusOptions)) {
    warnOnce(
      `${label}: \`radius\` inválido ("${show(result.radius)}"). As opções são ${radiusOptions.join(", ")}.`,
    );
    delete result.radius;
  }

  if (result.scale !== undefined) {
    const scale = cleanResponsive<KitConfig["scale"]>(
      label,
      "scale",
      result.scale,
      isScale,
      "Use um número entre 0,5 e 2",
    );
    if (scale === undefined) delete result.scale;
    else result.scale = scale;
  }

  if (result.density !== undefined) {
    const density = cleanResponsive<KitConfig["density"]>(
      label,
      "density",
      result.density,
      (item) => inList(item, kitDensityOptions),
      `As opções são ${kitDensityOptions.join(", ")}`,
    );
    if (density === undefined) delete result.density;
    else result.density = density;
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

  if (result.display !== undefined && !isRecord(result.display)) {
    warnOnce(`${label}: \`display\` precisa ser um objeto com \`mobileBreakpoint\`.`);
    delete result.display;
  } else if (result.display !== undefined) {
    const mobileBreakpoint = pickOption(
      label,
      "display.mobileBreakpoint",
      result.display.mobileBreakpoint,
      kitBreakpoints,
    );
    if (mobileBreakpoint === undefined) {
      const { mobileBreakpoint: _dropped, ...display } = result.display;
      result.display = display;
    }
  }

  if (result.preferences !== undefined) {
    if (!isRecord(result.preferences)) {
      warnOnce(`${label}: \`preferences\` precisa ser um objeto.`);
      delete result.preferences;
    } else {
      const preferences = { ...result.preferences };
      const { storageKey } = preferences;
      if (storageKey !== undefined && storageKey !== null && typeof storageKey !== "string") {
        warnOnce(`${label}: \`preferences.storageKey\` precisa ser um texto ou \`null\`.`);
        delete preferences.storageKey;
      }
      for (const group of ["defaults", "value"] as const) {
        const input = preferences[group];
        if (input === undefined) continue;
        if (!isRecord(input)) {
          warnOnce(`${label}: \`preferences.${group}\` precisa ser um objeto.`);
          delete preferences[group];
          continue;
        }
        const clean: Partial<KitPreferences> = { ...input };
        const rules = [
          ["theme", kitThemes],
          ["size", kitSizeOptions],
          ["density", kitDensityOptions],
        ] as const;
        for (const [name, list] of rules) {
          if (clean[name] !== undefined && !inList(clean[name], list)) {
            warnOnce(
              `${label}: \`preferences.${group}.${name}\` inválido ("${show(clean[name])}"). As opções são ${list.join(", ")}.`,
            );
            delete clean[name];
          }
        }
        preferences[group] = clean;
      }
      result.preferences = preferences;
    }
  }

  return result;
}

/**
 * Declara a configuração do kit do app, com tipos e validação em dev.
 * Devolve a própria config (sem as chaves inválidas) para passar ao provider.
 * Uma prop solta do `KitProvider` vence a chave de mesmo nome daqui.
 * As chaves: `brand`, `brandAccent`, `neutral`, `radius`, `font`, `scale`, `density`,
 * `locale`, `dateLocale`, `currency`, `messages`, `icons`, `defaults`,
 * `display`, `toaster` e `preferences`.
 *
 * @example
 * export const kit = createKit({ brand: "#16a34a" });
 */
export function createKit(config: KitConfig): KitConfig {
  return validateKitConfig(config, "createKit");
}
