import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactElement,
} from "react";

import { kitBreakpoints } from "./breakpoints";
import { KitNonceContext } from "./csp-context";
import { warnOnce } from "./dev-warning";
// Ciclo com `kit-config.ts` (que importa `kitThemes` daqui): seguro porque os
// valores dele só são lidos dentro de funções, nunca no topo do módulo.
import {
  kitDensityOptions,
  kitSizeOptions,
  pickOption,
  validateKitConfig,
  type KitConfig,
} from "./kit-config";
import { applyRootState, kitInit, resolveRootState, type KitInitOptions } from "./kit-init";
import { cn } from "./utils";
import { runThemeTransition, type ThemeTransitionOptions } from "./theme-transition";

// Opções do script de inicialização (o `kitScript` e o `KitScript` as aceitam).
export type { KitInitOptions } from "./kit-init";
// Os temas prontos saem pelo mesmo subcaminho do tema (e pela raiz).
export { themePreset, themePresetNames, themePresets } from "./theme-presets";
export type { ThemePreset, ThemePresetConfig, ThemePresetName } from "./theme-presets";

/** Escolha de tema: claro, escuro ou o do sistema (`prefers-color-scheme`). */
export const kitThemes = ["light", "dark", "system"] as const;
export type KitTheme = (typeof kitThemes)[number];

/** Tema em vigor depois de resolver o `system`: a classe que vai no documento. */
export type KitResolvedTheme = Exclude<KitTheme, "system">;

const resolvedThemes = ["light", "dark"] as const satisfies ReadonlyArray<KitResolvedTheme>;

/** Chave padrão da escolha no `localStorage`. */
export const defaultThemeStorageKey = "kit-theme";

export interface ThemeValue {
  /** A escolha: `light`, `dark` ou `system`. */
  theme: KitTheme;
  /** O tema em vigor aqui: o do sistema quando a escolha é `system`, o do `ThemeScope` mais próximo dentro de um. */
  resolvedTheme: KitResolvedTheme;
  /**
   * Troca a escolha do app (o documento) e a grava. Com `options.transition`
   * (`"fade"` ou `"circle"`), a página troca dentro de uma transição de página,
   * onde o navegador tem e sem movimento reduzido; sem ele, na hora.
   */
  setTheme: (theme: KitTheme, options?: ThemeTransitionOptions) => void;
  /** Alterna claro e escuro a partir do `resolvedTheme` do app e grava a escolha. */
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeValue | null>(null);

const DARK_QUERY = "(prefers-color-scheme: dark)";

function hasMatchMedia(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function";
}

function subscribeSystemTheme(onChange: () => void): () => void {
  if (!hasMatchMedia()) return () => {};
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// Fora do navegador (SSR, teste sem `matchMedia`) o sistema conta como claro,
// o mesmo que o CSS do kit mostra sem classe (`:root`).
function systemThemeSnapshot(): KitResolvedTheme {
  return hasMatchMedia() && window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

function serverSystemTheme(): KitResolvedTheme {
  return "light";
}

function isKitTheme(value: unknown): value is KitTheme {
  return kitThemes.some((theme) => theme === value);
}

// Valor gravado é dado externo: o que não é um `KitTheme` conta como ausente
// (vale o tema do provider). Storage bloqueado (modo privado) também.
function readStoredTheme(key: string | null): KitTheme | undefined {
  if (key === null || typeof window === "undefined") return undefined;
  try {
    const stored = window.localStorage.getItem(key);
    return isKitTheme(stored) ? stored : undefined;
  } catch {
    return undefined;
  }
}

function storeTheme(key: string | null, theme: KitTheme): void {
  if (key === null) return;
  try {
    window.localStorage.setItem(key, theme);
  } catch {
    // Storage bloqueado: a escolha vale até recarregar a página.
  }
}

/**
 * Estado do tema do app, para o `KitProvider`: a escolha (gravada ou a da
 * prop), o tema do sistema e a classe `.light`/`.dark` no `<html>`.
 */
export function useThemeState(initialTheme: KitTheme, storageKey: string | null): ThemeValue {
  // O primeiro render usa a prop, igual ao do servidor (que não lê o
  // storage): ler a escolha gravada aqui faria a hidratação divergir.
  const [theme, setChoice] = useState<KitTheme>(initialTheme);
  // Trocar a prop troca a escolha (sem gravar): quem passa a prop manda nela.
  const [previousProp, setPreviousProp] = useState(initialTheme);
  if (previousProp !== initialTheme) {
    setPreviousProp(initialTheme);
    setChoice(initialTheme);
  }

  // A escolha gravada entra depois de montar, antes da pintura. Declarado
  // antes do efeito que aplica a classe: o novo render sai antes de pintar.
  useLayoutEffect(() => {
    const stored = readStoredTheme(storageKey);
    if (stored) setChoice(stored);
  }, [storageKey]);

  const systemTheme = useSyncExternalStore(
    subscribeSystemTheme,
    systemThemeSnapshot,
    serverSystemTheme,
  );
  const resolvedTheme = theme === "system" ? systemTheme : theme;

  // Antes da pintura, para a troca não piscar o tema anterior.
  useLayoutEffect(() => {
    const { classList } = document.documentElement;
    classList.remove(...resolvedThemes);
    classList.add(resolvedTheme);
  }, [resolvedTheme]);

  const setTheme = useCallback(
    (next: KitTheme, options?: ThemeTransitionOptions) => {
      // Sem `transition` pedido, a troca é direta, como sempre foi.
      runThemeTransition(() => setChoice(next), {
        transition: options?.transition ?? "none",
        origin: options?.origin,
      });
      storeTheme(storageKey, next);
    },
    [storageKey],
  );

  // Alterna a partir do tema do app (o documento), não do de um `ThemeScope`.
  const toggleTheme = useCallback(
    () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
    [resolvedTheme, setTheme],
  );

  return useMemo(
    () => ({ theme, resolvedTheme, setTheme, toggleTheme }),
    [theme, resolvedTheme, setTheme, toggleTheme],
  );
}

// U+2028 e U+2029: separadores de linha que terminam um literal de string no JS.
const LINE_SEPARATORS = new RegExp(`[${String.fromCharCode(0x2028, 0x2029)}]`, "g");

/**
 * Script da primeira pintura: devolve o JS (uma função que se chama sozinha)
 * que aplica ao `<html>`, antes do CSS e do React, o tema, o tamanho e a
 * densidade gravados (ou os padrões) e a config visual do app (marca, raio,
 * fonte, escala, densidade). Sem ele, a página pinta no padrão até o
 * `KitProvider` montar. Use as mesmas opções do provider. O kit não injeta
 * script: o app o põe no `<head>` (ou use o `KitScript`, ou o arquivo
 * `@geminexus/reactify/kit-init.js` para uma CSP estrita).
 *
 * @example
 * <head>
 *   <script dangerouslySetInnerHTML={{ __html: kitScript({ config: kit }) }} />
 * </head>
 */
export function kitScript(options: KitScriptOptions = {}): string {
  const label = "kitScript";
  const config =
    options.config === undefined ? undefined : validateKitConfig(options.config, label);
  const preferences = config?.preferences;
  // Preferências controladas (`value`): o provider não lê o storage e usa os
  // valores dela; o script faz o mesmo (sem chave, salvo opção explícita).
  const controlled = preferences?.value;
  const fixed = controlled === undefined ? preferences?.defaults : controlled;
  const pick = <T extends string>(name: string, value: T | undefined, list: readonly string[]) =>
    pickOption(label, name, value, list);

  // A opção explícita vence; sem ela, vale o que a config do kit já diz (a
  // mesma fonte do `KitProvider`), para `config: kit` bastar.
  const clean: KitInitOptions = {
    storageKey:
      options.storageKey !== undefined
        ? options.storageKey
        : controlled !== undefined
          ? null
          : preferences?.storageKey,
    themeStorageKey: options.themeStorageKey,
    defaultTheme:
      pick("defaultTheme", options.defaultTheme, kitThemes) ??
      controlled?.theme ??
      preferences?.defaults?.theme,
    defaultSize: pick("defaultSize", options.defaultSize, kitSizeOptions) ?? fixed?.size,
    defaultDensity:
      pick("defaultDensity", options.defaultDensity, kitDensityOptions) ?? fixed?.density,
    mobileBreakpoint:
      pick("mobileBreakpoint", options.mobileBreakpoint, kitBreakpoints) ??
      config?.display?.mobileBreakpoint,
  };
  if (config !== undefined) {
    // Só a parte visual vai ao script: ícones, mensagens e o resto do provider
    // não se serializam (e engordariam o HTML).
    // A densidade global dos `defaults` vira a densidade visual, como no
    // provider da raiz; a `density` da config vence.
    const { brand, brandAccent, neutral, radius, font, scale } = config;
    const density = config.density ?? config.defaults?.global?.density;
    clean.config = { brand, brandAccent, neutral, radius, font, scale, density };
  }
  // O texto entra num `<script>` inline: `<` (de `</script>`) e os separadores de
  // linha do JS viram escape, que o JS lê como o mesmo caractere.
  const json = JSON.stringify(clean)
    .replace(/</g, "\\u003c")
    .replace(LINE_SEPARATORS, (char) => `\\u${char.charCodeAt(0).toString(16)}`);
  return `(${kitInit})(${json},${resolveRootState},${applyRootState})`;
}

/** As opções do `kitScript`: as da primeira pintura, com a config inteira do kit em `config`. */
export interface KitScriptOptions extends Omit<KitInitOptions, "config"> {
  /** A config do app (`createKit`): o script usa a parte visual, a chave, os padrões e o breakpoint dela. */
  config?: KitConfig;
}

export interface KitScriptProps extends KitScriptOptions {
  /** Nonce da CSP, quando o app a usa com `script-src 'nonce-…'`. */
  nonce?: string;
}

/**
 * O `kitScript` como elemento: ponha no `<head>` (ou no topo do `<body>`)
 * antes de qualquer CSS. Aceita as opções do script e o `nonce` da CSP.
 *
 * @example
 * <head><KitScript nonce={nonce} config={kit} /></head>
 */
export function KitScript({ nonce: nonceProp, ...options }: KitScriptProps): ReactElement {
  // O `nonce` próprio vence o do `KitProvider` de fora.
  const providerNonce = useContext(KitNonceContext);
  const nonce = nonceProp ?? providerNonce;
  // O navegador esconde o `nonce` depois do parse (o atributo lido vira vazio), então
  // o React veria uma diferença que não é erro: sem o `suppressHydrationWarning`, a
  // hidratação avisa em todo app que usa CSP com nonce. Também cobre o corpo do
  // script diferir entre o bundle do servidor e o do cliente (o `Function.toString`
  // de bundles transformados diferentes, o `CSS.supports` ausente no servidor): é
  // esperado e inofensivo, pois o navegador roda o corpo do servidor, o React não
  // reexecuta o script e o provider assume depois.
  return (
    <script
      nonce={nonce}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: kitScript(options) }}
    />
  );
}

/**
 * Script da primeira pintura só do tema: o `kitScript` com a chave e o tema
 * padrão do tema. Use a mesma chave e o mesmo tema padrão do `KitProvider`.
 *
 * @example
 * <head>
 *   <script dangerouslySetInnerHTML={{ __html: themeScript({ storageKey: "pedidos-theme" }) }} />
 * </head>
 */
export function themeScript(
  options: { storageKey?: string; defaultTheme?: KitTheme } = {},
): string {
  const { storageKey = defaultThemeStorageKey } = options;
  let defaultTheme: KitTheme = "system";
  if (options.defaultTheme === undefined || isKitTheme(options.defaultTheme)) {
    defaultTheme = options.defaultTheme ?? "system";
  } else {
    warnOnce("themeScript: `defaultTheme` deve ser light, dark ou system; usando system.");
  }
  return kitScript({ themeStorageKey: storageKey, defaultTheme });
}

/** Expõe o tema do app à árvore; o `KitProvider` o monta. */
export const ThemeProvider = ThemeContext.Provider;

/**
 * O tema do app: a escolha (`theme`), o tema em vigor aqui (`resolvedTheme`)
 * e `setTheme`, que troca e grava a escolha. Pede o `KitProvider`: sem ele,
 * falha (não há onde guardar a escolha).
 *
 * @example
 * const { resolvedTheme, setTheme } = useTheme();
 * <Button onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>Tema</Button>
 */
export function useTheme(): ThemeValue {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme precisa do KitProvider num ancestral.");
  return value;
}

/** O tema do provider, ou `null` sem provider (peças que funcionam sem ele). */
export function useOptionalTheme(): ThemeValue | null {
  return useContext(ThemeContext);
}

export interface ThemeScopeProps extends ComponentProps<"div"> {
  /** Tema da subárvore, independente do tema do app. */
  theme: KitResolvedTheme;
}

/**
 * Aplica um tema a uma subárvore: um painel escuro numa tela clara, um quadro
 * claro dentro do app escuro. Pinta o próprio fundo e a cor do texto com os
 * tokens do tema (a classe sozinha só troca os tokens).
 *
 * Dentro dele, `useTheme().resolvedTheme` é o tema do escopo; `setTheme`
 * continua trocando o app. Aninha: vale o escopo mais interno, e as classes
 * `dark:` do kit acompanham até três níveis (escuro, claro, escuro). O que sai
 * por portal (menus, diálogos, toasts) vai para o `<body>` e segue o tema do
 * app, não o do escopo.
 */
export function ThemeScope({ theme, className, ...props }: ThemeScopeProps) {
  const parent = useContext(ThemeContext);
  const value = useMemo(
    () => (parent ? { ...parent, resolvedTheme: theme } : null),
    [parent, theme],
  );
  return (
    <ThemeContext.Provider value={value}>
      <div className={cn(theme, "bg-background text-foreground", className)} {...props} />
    </ThemeContext.Provider>
  );
}
