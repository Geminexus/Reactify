import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ComponentProps,
} from "react";

import { cn } from "./utils";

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
  /** Troca a escolha do app (o documento) e a grava. */
  setTheme: (theme: KitTheme) => void;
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
    (next: KitTheme) => {
      setChoice(next);
      storeTheme(storageKey, next);
    },
    [storageKey],
  );

  return useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme, setTheme]);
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
