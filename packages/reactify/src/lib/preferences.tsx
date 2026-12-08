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
import type { KitPreferences, KitPreferencesConfig } from "./kit-config";
import type { KitSize } from "./kit-init";
import { warnOnce } from "./dev-warning";
import { useThemeState, type KitTheme } from "./theme";
import { useControllableState } from "./use-controllable-state";

export interface KitPreferencesValue {
  preferences: KitPreferences;
  /** Troca uma preferência e a grava (ou avisa o `onChange`, no modo controlado). */
  setPreference: <K extends keyof KitPreferences>(key: K, value: KitPreferences[K]) => void;
  /** `size` e `density` voltam a seguir o app (`undefined`); o tema volta ao padrão. */
  resetPreferences: () => void;
}

const sizes = ["small", "default", "large", "x-large"] as const satisfies readonly KitSize[];
const densities = ["default", "comfortable", "compact"] as const satisfies readonly KitDensity[];

type StorageKeys = { theme: string | null; size: string | null; density: string | null };

/**
 * Chaves do `localStorage` de cada preferência: o prefixo `storageKey` (padrão
 * `kit`) mais `-theme`, `-size` e `-density`. O `themeStorageKey` explícito
 * vence o prefixo só para o tema; `null` não grava. Mesma regra do `kitInit`
 * (o script da primeira pintura), que não pode importar este módulo.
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

/**
 * Estado das preferências da pessoa, só para o provider da raiz. O tema fica
 * no `useThemeState`; tamanho e densidade seguem o mesmo padrão: o primeiro
 * render usa os padrões (igual ao servidor) e o valor gravado entra num
 * `useLayoutEffect`. Não escreve no `<html>`.
 *
 * Com `value` para uma chave, ela é controlada: não lê nem grava storage e
 * cada troca vai ao `onChange` com as preferências inteiras.
 */
export function usePreferencesState(
  config: KitPreferencesConfig,
  themeProp: KitTheme | undefined,
  themeStorageKey: string | null | undefined,
): KitPreferencesValue {
  const { defaults, value: controlled, onChange } = config;
  const keys = preferenceStorageKeys(config.storageKey, themeStorageKey);
  const defaultTheme: KitTheme = themeProp ?? defaults?.theme ?? "system";

  const themeControlled = controlled?.theme !== undefined;
  // Tema controlado não lê nem grava storage: o valor do pai manda.
  const themeState = useThemeState(
    controlled?.theme ?? defaultTheme,
    themeControlled ? null : keys.theme,
  );

  const [size, setSizeState] = useControllableState<KitSize | undefined>({
    value: controlled?.size,
    defaultValue: defaults?.size,
    name: "preferences.value.size",
  });
  const [density, setDensityState] = useControllableState<KitDensity | undefined>({
    value: controlled?.density,
    defaultValue: defaults?.density,
    name: "preferences.value.density",
  });

  const sizeControlled = controlled?.size !== undefined;
  const densityControlled = controlled?.density !== undefined;
  const sizeKey = keys.size;
  const densityKey = keys.density;

  // O valor gravado entra depois de montar, antes da pintura.
  useLayoutEffect(() => {
    if (sizeControlled) return;
    const stored = readStored(sizeKey, sizes);
    if (stored) setSizeState(stored);
  }, [sizeKey, sizeControlled, setSizeState]);
  useLayoutEffect(() => {
    if (densityControlled) return;
    const stored = readStored(densityKey, densities);
    if (stored) setDensityState(stored);
  }, [densityKey, densityControlled, setDensityState]);

  const preferences = useMemo<KitPreferences>(
    () => ({ theme: themeState.theme, size, density }),
    [themeState.theme, size, density],
  );
  const preferencesRef = useRef(preferences);
  preferencesRef.current = preferences;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const { setTheme } = themeState;
  const setPreference = useCallback(
    <K extends keyof KitPreferences>(key: K, next: KitPreferences[K]) => {
      const result: KitPreferences = { ...preferencesRef.current, [key]: next };
      if (key === "theme") {
        if (!themeControlled) setTheme(next as KitTheme);
      } else if (key === "size") {
        if (!sizeControlled) {
          setSizeState(next as KitSize | undefined);
          writeStored(sizeKey, next);
        }
      } else if (!densityControlled) {
        setDensityState(next as KitDensity | undefined);
        writeStored(densityKey, next);
      }
      onChangeRef.current?.(result);
    },
    [
      themeControlled,
      sizeControlled,
      densityControlled,
      setTheme,
      setSizeState,
      setDensityState,
      sizeKey,
      densityKey,
    ],
  );

  const themeKey = keys.theme;
  const resetPreferences = useCallback(() => {
    if (!themeControlled) {
      setTheme(defaultTheme);
      // Sem escolha gravada, vale o padrão (também no próximo carregamento).
      writeStored(themeKey, undefined);
    }
    if (!sizeControlled) {
      setSizeState(undefined);
      writeStored(sizeKey, undefined);
    }
    if (!densityControlled) {
      setDensityState(undefined);
      writeStored(densityKey, undefined);
    }
    onChangeRef.current?.({ theme: defaultTheme, size: undefined, density: undefined });
  }, [
    themeControlled,
    sizeControlled,
    densityControlled,
    defaultTheme,
    setTheme,
    setSizeState,
    setDensityState,
    themeKey,
    sizeKey,
    densityKey,
  ]);

  return useMemo(
    () => ({ preferences, setPreference, resetPreferences }),
    [preferences, setPreference, resetPreferences],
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
