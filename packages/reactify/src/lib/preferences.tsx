import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  type Provider,
} from "react";

import type { KitDensity } from "../foundations/vocabulary";
import {
  kitDensityOptions,
  kitSizeOptions,
  type KitPreferences,
  type KitPreferencesConfig,
} from "./kit-config";
import type { KitSize } from "./kit-init";
import { warnOnce } from "./dev-warning";
import { kitThemes, useThemeState, type KitTheme, type ThemeValue } from "./theme";
import { useControllableState } from "./use-controllable-state";

export interface KitPreferencesValue {
  preferences: KitPreferences;
  /** Troca uma preferência e a grava (ou avisa o `onChange`, no modo controlado). */
  setPreference: <K extends keyof KitPreferences>(key: K, value: KitPreferences[K]) => void;
  /**
   * Volta aos padrões (`preferences.defaults`, ou o tema padrão e `undefined`
   * em `size` e `density` sem eles) e apaga as chaves gravadas: o mesmo estado
   * que um recarregamento dá. Controlado, só avisa o `onChange`.
   */
  resetPreferences: () => void;
}

/** O que o `usePreferencesState` devolve: o valor público mais a visão do tema para o `useTheme()`. */
export interface KitPreferencesState extends KitPreferencesValue {
  /** O `ThemeValue` do `ThemeProvider`; `setTheme` e `toggleTheme` passam pelo `setPreference`. */
  themeValue: ThemeValue;
}

type StorageKeys = { theme: string | null; size: string | null; density: string | null };

/**
 * Chaves do `localStorage` de cada preferência: o prefixo `storageKey` (padrão
 * `kit`) mais `-theme`, `-size` e `-density`. O `themeStorageKey` explícito
 * vence o prefixo só para o tema; `null` não grava. Mesma regra do `kitInit`
 * (o script da primeira pintura), que não pode importar este módulo; o teste
 * confere que os dois leem as mesmas chaves.
 */
export function preferenceStorageKeys(
  storageKey: string | null | undefined,
  themeStorageKey: string | null | undefined,
): StorageKeys {
  const prefix = storageKey === undefined ? "kit" : storageKey;
  const withSuffix = (suffix: string) => (prefix === null ? null : `${prefix}-${suffix}`);
  return {
    theme: themeStorageKey !== undefined ? themeStorageKey : withSuffix("theme"),
    size: withSuffix("size"),
    density: withSuffix("density"),
  };
}

// Valor gravado é dado externo: o que não está na lista conta como ausente.
// Storage bloqueado (modo privado) também.
function readStored<T extends string>(key: string | null, allowed: readonly T[]): T | undefined {
  if (key === null || typeof window === "undefined") return undefined;
  try {
    const stored = window.localStorage.getItem(key);
    return allowed.find((option) => option === stored);
  } catch {
    return undefined;
  }
}

function writeStored(key: string | null, value: string | undefined): void {
  if (key === null || typeof window === "undefined") return;
  try {
    if (value === undefined) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Storage bloqueado: a escolha vale até recarregar a página.
  }
}

function isValidPreference(key: keyof KitPreferences, value: unknown): boolean {
  if (key === "theme") return kitThemes.some((option) => option === value);
  if (value === undefined) return true;
  const list: readonly unknown[] = key === "size" ? kitSizeOptions : kitDensityOptions;
  return list.includes(value);
}

/**
 * Estado das preferências da pessoa, só para o provider da raiz. O tema fica
 * no `useThemeState`; tamanho e densidade seguem o mesmo padrão: o primeiro
 * render usa os padrões (igual ao servidor) e o valor gravado entra num
 * `useLayoutEffect`. Não escreve no `<html>`.
 *
 * Com `config.value` presente, as três preferências são controladas: não lê
 * nem grava storage, cada troca vai ao `onChange` com as preferências inteiras
 * e `size: undefined` dentro do `value` quer dizer "segue o app".
 */
export function usePreferencesState(
  config: KitPreferencesConfig,
  themeProp: KitTheme | undefined,
  themeStorageKey: string | null | undefined,
): KitPreferencesState {
  const { defaults, value: controlled, onChange } = config;
  const isControlled = controlled !== undefined;
  const keys = preferenceStorageKeys(config.storageKey, themeStorageKey);
  const defaultTheme: KitTheme = themeProp ?? defaults?.theme ?? "system";

  // Tema controlado não lê nem grava storage: o valor do pai manda.
  const themeState = useThemeState(
    controlled?.theme ?? defaultTheme,
    isControlled ? null : keys.theme,
  );

  // `null` é o "segue o app" do estado controlado: `undefined` no
  // `useControllableState` quer dizer "não controlado".
  const [sizeState, setSizeState] = useControllableState<KitSize | null>({
    value: isControlled ? (controlled.size ?? null) : undefined,
    defaultValue: defaults?.size ?? null,
    name: "preferences.value",
  });
  const [densityState, setDensityState] = useControllableState<KitDensity | null>({
    value: isControlled ? (controlled.density ?? null) : undefined,
    defaultValue: defaults?.density ?? null,
    name: "preferences.value",
  });
  const size = sizeState ?? undefined;
  const density = densityState ?? undefined;

  const sizeKey = keys.size;
  const densityKey = keys.density;
  const themeKey = keys.theme;

  // O valor gravado entra depois de montar, antes da pintura.
  useLayoutEffect(() => {
    if (isControlled) return;
    const stored = readStored(sizeKey, kitSizeOptions);
    if (stored) setSizeState(stored);
  }, [sizeKey, isControlled, setSizeState]);
  useLayoutEffect(() => {
    if (isControlled) return;
    const stored = readStored(densityKey, kitDensityOptions);
    if (stored) setDensityState(stored);
  }, [densityKey, isControlled, setDensityState]);

  const preferences = useMemo<KitPreferences>(
    () => ({ theme: themeState.theme, size, density }),
    [themeState.theme, size, density],
  );
  const preferencesRef = useRef(preferences);
  preferencesRef.current = preferences;
  // Duas trocas no mesmo tick compõem pelo `pending`, que só vale dentro do
  // tick (limpo no próximo render e em microtask). Fora dele, compõe-se a partir
  // do valor renderizado: o pai controlado que recusou uma troca não a vê voltar.
  const pendingRef = useRef<KitPreferences | null>(null);
  pendingRef.current = null;
  const remember = useCallback((next: KitPreferences) => {
    pendingRef.current = next;
    queueMicrotask(() => {
      if (pendingRef.current === next) pendingRef.current = null;
    });
  }, []);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const { setTheme } = themeState;
  const setPreference = useCallback(
    <K extends keyof KitPreferences>(key: K, next: KitPreferences[K]) => {
      if (!isValidPreference(key, next)) {
        warnOnce(
          `setPreference: valor inválido para \`${key}\` ("${String(next)}"); a troca foi ignorada.`,
        );
        return;
      }
      const result: KitPreferences = {
        ...(pendingRef.current ?? preferencesRef.current),
        [key]: next,
      };
      remember(result);
      if (!isControlled) {
        if (key === "theme") setTheme(next as KitTheme);
        else if (key === "size") {
          setSizeState((next as KitSize | undefined) ?? null);
          writeStored(sizeKey, next);
        } else {
          setDensityState((next as KitDensity | undefined) ?? null);
          writeStored(densityKey, next);
        }
      }
      onChangeRef.current?.(result);
    },
    [isControlled, setTheme, setSizeState, setDensityState, sizeKey, densityKey, remember],
  );

  const defaultSize = defaults?.size;
  const defaultDensity = defaults?.density;
  const resetPreferences = useCallback(() => {
    const result: KitPreferences = {
      theme: defaultTheme,
      size: defaultSize,
      density: defaultDensity,
    };
    remember(result);
    if (!isControlled) {
      setTheme(defaultTheme);
      setSizeState(defaultSize ?? null);
      setDensityState(defaultDensity ?? null);
      // Sem escolha gravada, valem os padrões (também no próximo carregamento).
      writeStored(themeKey, undefined);
      writeStored(sizeKey, undefined);
      writeStored(densityKey, undefined);
    }
    onChangeRef.current?.(result);
  }, [
    isControlled,
    defaultTheme,
    defaultSize,
    defaultDensity,
    setTheme,
    setSizeState,
    setDensityState,
    themeKey,
    sizeKey,
    densityKey,
    remember,
  ]);

  // `useTheme()` é uma visão da preferência `theme`: trocar por ele passa pelo
  // `setPreference`, que respeita o modo controlado.
  const { resolvedTheme } = themeState;
  const themeValue = useMemo<ThemeValue>(
    () => ({
      theme: themeState.theme,
      resolvedTheme,
      setTheme: (next) => setPreference("theme", next),
      toggleTheme: () => setPreference("theme", resolvedTheme === "dark" ? "light" : "dark"),
    }),
    [themeState.theme, resolvedTheme, setPreference],
  );

  return useMemo(
    () => ({ preferences, setPreference, resetPreferences, themeValue }),
    [preferences, setPreference, resetPreferences, themeValue],
  );
}

const PreferencesContext = createContext<KitPreferencesValue | null>(null);

/** Expõe as preferências à árvore; o `KitProvider` da raiz o monta. */
export const PreferencesProvider: Provider<KitPreferencesValue | null> =
  PreferencesContext.Provider;

const outsideProvider: KitPreferencesValue = {
  preferences: { theme: "system", size: undefined, density: undefined },
  setPreference: () =>
    warnOnce("useKitPreferences: `setPreference` precisa do KitProvider num ancestral."),
  resetPreferences: () =>
    warnOnce("useKitPreferences: `resetPreferences` precisa do KitProvider num ancestral."),
};

/**
 * As preferências da pessoa (`theme`, `size`, `density`) e como trocá-las.
 * Fora do `KitProvider` devolve os padrões e setters que avisam em dev e não
 * fazem nada.
 *
 * @example
 * const { preferences, setPreference } = useKitPreferences();
 * <Button onClick={() => setPreference("size", "large")}>Texto maior</Button>
 */
export function useKitPreferences(): KitPreferencesValue {
  return useContext(PreferencesContext) ?? outsideProvider;
}
