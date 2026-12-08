/*
 * Resolvedor do `<html>`: calcula o que vai no documento (variáveis CSS e
 * atributos) a partir da config visual do app e das preferências da pessoa.
 *
 * AUTOCONTENÇÃO: `resolveRootState`, `applyRootState` e `kitInit` não leem
 * nada de fora do próprio corpo em tempo de execução (só `import type`). O
 * script de primeira pintura as serializa com `Function.prototype.toString`,
 * então constantes (fatores, ordem dos breakpoints) são declaradas dentro de
 * cada função, mesmo repetidas.
 */
import type { KitDensity } from "../foundations/vocabulary";
import type { KitBreakpoint, Responsive } from "./breakpoints";
import type { KitResolvedTheme, KitTheme } from "./theme";

export type KitRadius = "none" | "sm" | "md" | "lg" | "full";
export type KitSize = "small" | "default" | "large" | "x-large";

export interface KitFontConfig {
  sans?: string;
  mono?: string;
  display?: string;
}

/** O subconjunto visual da config do app: o que chega ao `<html>`. */
export interface KitVisualConfig {
  brand?: string;
  brandAccent?: string;
  radius?: KitRadius;
  font?: KitFontConfig;
  scale?: Responsive<number>;
  density?: Responsive<KitDensity>;
}

export interface RootStateInput {
  config?: KitVisualConfig;
  mobileBreakpoint?: KitBreakpoint;
  /** Preferências da pessoa, já resolvidas. */
  theme?: KitResolvedTheme;
  size?: KitSize;
  density?: KitDensity;
}

export interface RootState {
  theme?: KitResolvedTheme;
  vars: Record<string, string>;
  attrs: Record<string, string>;
}

/**
 * Calcula as variáveis e os atributos do `<html>`. Sem entrada, não escreve
 * nada: vale o CSS padrão. Quando escreve a escala, escreve as cinco
 * `--kit-scale-*` já resolvidas.
 */
export function resolveRootState(input: RootStateInput): RootState {
  const order = ["base", "sm", "md", "lg", "xl"] as const;
  const radiusFactors: Record<string, string> = {
    none: "0",
    sm: "0.66",
    md: "1",
    lg: "1.5",
    full: "2.5",
  };
  const config = input.config ?? {};
  // O breakpoint de celular é um dos de cima da `base`; fora disso, `md`.
  const mobileBreakpoint =
    input.mobileBreakpoint !== undefined && order.indexOf(input.mobileBreakpoint) > 0
      ? input.mobileBreakpoint
      : "md";
  const vars: Record<string, string> = {};
  const attrs: Record<string, string> = {};

  // Preenche base…xl andando na ordem e herdando o anterior. `mobile` só vale
  // quando é a única chave: vira a base e volta a `neutral` a partir do
  // `mobileBreakpoint`. Forma ou valor inválido conta como ausente (undefined).
  const fill = <T>(
    value: unknown,
    neutral: T,
    isValid: (item: unknown) => boolean,
  ): T[] | undefined => {
    if (isValid(value)) return order.map(() => value as T);
    if (typeof value !== "object" || value === null) return undefined;
    const map: Record<string, unknown> = {};
    for (const name of [...order, "mobile"]) {
      const item = (value as Record<string, unknown>)[name];
      if (isValid(item)) map[name] = item;
    }
    if (Object.keys(map).length === 0) return undefined;
    const raw = value as Record<string, unknown>;
    const defined = Object.keys(raw).filter((name) => raw[name] !== undefined);
    const mobileAt = order.indexOf(mobileBreakpoint);
    const onlyMobile = defined.length === 1 && defined[0] === "mobile";
    const result: T[] = [];
    let previous: T = neutral;
    order.forEach((name, index) => {
      let current = map[name] as T | undefined;
      if (onlyMobile) {
        if (index === 0) current = map.mobile as T;
        else if (index === mobileAt) current = neutral;
      }
      previous = current === undefined ? previous : current;
      result.push(previous);
    });
    return result;
  };
  const isScale = (item: unknown) => typeof item === "number" && Number.isFinite(item);
  // Cor que o navegador recusa não vai ao `<html>`: uma `--brand` inválida apagaria
  // a `--primary` (derivada dela). Sem `CSS.supports` (servidor), vale a string.
  const isColor = (item: unknown) => {
    if (typeof item !== "string" || item.trim() === "") return false;
    const css = (
      globalThis as { CSS?: { supports?: (property: string, value: string) => boolean } }
    ).CSS;
    return typeof css?.supports !== "function" || css.supports("color", item);
  };
  const isDensity = (item: unknown) =>
    item === "default" || item === "comfortable" || item === "compact";

  let scales = fill<number>(config.scale, 1, isScale);
  if (scales === undefined && mobileBreakpoint !== "md") {
    scales = fill<number>({ mobile: 1.0667 }, 1, isScale);
  }
  if (scales !== undefined) {
    scales.forEach((value, index) => {
      vars["--kit-scale-" + order[index]] = String(value);
    });
  }

  if (isColor(config.brand)) vars["--brand"] = config.brand as string;
  if (isColor(config.brandAccent)) vars["--brand-accent"] = config.brandAccent as string;
  if (config.font?.sans !== undefined) vars["--font-sans"] = config.font.sans;
  if (config.font?.mono !== undefined) vars["--font-mono"] = config.font.mono;
  if (config.font?.display !== undefined) vars["--font-display"] = config.font.display;
  if (
    config.radius !== undefined &&
    Object.prototype.hasOwnProperty.call(radiusFactors, config.radius)
  ) {
    vars["--kit-radius-factor"] = radiusFactors[config.radius];
    attrs["data-radius"] = config.radius;
  }

  const densities = fill<string>(config.density, "default", isDensity);
  if (densities !== undefined) {
    attrs["data-kit-density"] = densities[0];
    if (typeof config.density === "object") {
      order.slice(1).forEach((name, index) => {
        attrs["data-kit-density-" + name] = densities[index + 1];
      });
    }
  }

  if (input.size !== undefined) attrs["data-size"] = input.size;
  if (input.density !== undefined) attrs["data-density"] = input.density;

  const state: RootState = { vars, attrs };
  if (input.theme !== undefined) state.theme = input.theme;
  return state;
}

/**
 * Tudo o que `resolveRootState` pode escrever no `<html>` (valores vazios): o
 * `previous` da primeira aplicação do provider, que assim assume o documento e
 * tira o que o script da primeira pintura escreveu e a config do cliente não
 * tem (uma cor que o navegador recusa, um valor que saiu). Fora das três
 * funções autocontidas: só o provider o lê.
 */
export const rootStateFootprint: RootState = {
  vars: Object.fromEntries(
    [
      ...["base", "sm", "md", "lg", "xl"].map((name) => "--kit-scale-" + name),
      "--brand",
      "--brand-accent",
      "--font-sans",
      "--font-mono",
      "--font-display",
      "--kit-radius-factor",
    ].map((name) => [name, ""]),
  ),
  attrs: Object.fromEntries(
    [
      "data-radius",
      "data-kit-density",
      ...["sm", "md", "lg", "xl"].map((name) => "data-kit-density-" + name),
      "data-size",
      "data-density",
    ].map((name) => [name, ""]),
  ),
};

/**
 * Aplica o estado ao `<html>`: tira o que estava no `previous` e saiu do novo,
 * escreve o resto e só troca a classe do tema quando o estado tem tema.
 */
export function applyRootState(
  state: RootState,
  previous: RootState | undefined,
  root: HTMLElement,
): void {
  if (previous) {
    for (const name of Object.keys(previous.vars)) {
      if (!(name in state.vars)) root.style.removeProperty(name);
    }
    for (const name of Object.keys(previous.attrs)) {
      if (!(name in state.attrs)) root.removeAttribute(name);
    }
  }
  for (const name of Object.keys(state.vars)) root.style.setProperty(name, state.vars[name]);
  for (const name of Object.keys(state.attrs)) root.setAttribute(name, state.attrs[name]);
  if (state.theme) {
    root.classList.remove("light", "dark");
    root.classList.add(state.theme);
  }
}

export interface KitInitOptions {
  storageKey?: string | null;
  themeStorageKey?: string | null;
  defaultTheme?: KitTheme;
  defaultSize?: KitSize;
  defaultDensity?: KitDensity;
  mobileBreakpoint?: KitBreakpoint;
  config?: KitVisualConfig;
}

/**
 * Inicialização da primeira pintura: lê as preferências gravadas (valor
 * inválido ou storage bloqueado contam como ausentes), cai nos padrões e
 * aplica o estado ao `<html>`. Recebe o resolvedor e o aplicador por
 * parâmetro para serializar as três funções juntas.
 */
export function kitInit(
  options: KitInitOptions,
  resolve: typeof resolveRootState,
  apply: typeof applyRootState,
): void {
  const prefix = options.storageKey === undefined ? "kit" : options.storageKey;
  const themeKey =
    options.themeStorageKey !== undefined
      ? options.themeStorageKey
      : prefix === null
        ? null
        : prefix + "-theme";
  const read = (key: string | null, allowed: string[]): string | undefined => {
    if (key === null) return undefined;
    try {
      const value = localStorage.getItem(key);
      return value !== null && allowed.indexOf(value) !== -1 ? value : undefined;
    } catch {
      return undefined;
    }
  };

  const themes = ["light", "dark", "system"];
  const sizes = ["small", "default", "large", "x-large"];
  const densities = ["default", "comfortable", "compact"];

  let theme = read(themeKey, themes);
  if (theme === undefined)
    theme = themes.indexOf(options.defaultTheme as string) !== -1 ? options.defaultTheme : "system";
  if (theme === "system") {
    theme =
      typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
  }
  const size =
    read(prefix === null ? null : prefix + "-size", sizes) ??
    (sizes.indexOf(options.defaultSize as string) !== -1 ? options.defaultSize : undefined);
  const density =
    read(prefix === null ? null : prefix + "-density", densities) ??
    (densities.indexOf(options.defaultDensity as string) !== -1
      ? options.defaultDensity
      : undefined);

  const state = resolve({
    config: options.config,
    mobileBreakpoint: options.mobileBreakpoint,
    theme: theme as KitResolvedTheme,
    size: size as KitSize | undefined,
    density: density as KitDensity | undefined,
  });
  apply(state, undefined, document.documentElement);
}
