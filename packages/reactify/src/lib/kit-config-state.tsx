import {
  createContext,
  useCallback,
  useContext,
  useInsertionEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { warnOnce } from "./dev-warning";
import { validateKitConfig, type KitConfig } from "./kit-config";
import type { KitVisualConfig } from "./kit-init";
import { deepEqual } from "./deep-equal";
import { useShallowStable } from "./use-shallow-stable";

/** A config em vigor e como trocá-la em tempo de execução. */
export interface KitConfigValue {
  /** A config em vigor: kit, props soltas e trocas (a troca vence a prop, que vence o kit). */
  config: KitConfig;
  /**
   * Mescla o patch por chave sobre a config em vigor. Uma chave com `undefined`
   * remove a troca daquela chave (volta à prop ou ao kit). Chama o
   * `onConfigChange` com a config resultante e as chaves do patch. As chaves
   * visuais só valem no provider da raiz.
   */
  updateConfig: (patch: Partial<KitConfig>) => void;
  /**
   * Descarta todas as trocas e volta ao kit mais as props. Chama o
   * `onConfigChange` com as chaves que tinham troca (nada, se não havia).
   */
  resetConfig: () => void;
}

type Dict = Record<string, unknown>;

// Chaves do `KitConfig` que o provider conhece; `satisfies` barra nome errado.
const configKeys = [
  "brand",
  "brandAccent",
  "neutral",
  "radius",
  "font",
  "scale",
  "density",
  "locale",
  "dateLocale",
  "currency",
  "messages",
  "icons",
  "defaults",
  "display",
  "toaster",
  "preferences",
] as const satisfies ReadonlyArray<keyof KitConfig>;

const visualKeys = [
  "brand",
  "brandAccent",
  "neutral",
  "radius",
  "font",
  "scale",
  "density",
] as const satisfies ReadonlyArray<keyof KitVisualConfig>;

const noVisual: KitVisualConfig = {};

// Config visual em vigor: contexto à parte, fora do `useMemo` do `useKit()`;
// só o efeito que escreve no `<html>` o lê.
const VisualConfigContext = createContext<KitVisualConfig>(noVisual);
const KitConfigContext = createContext<KitConfigValue | null>(null);

export const KitConfigProvider = KitConfigContext.Provider;
export const VisualConfigProvider = VisualConfigContext.Provider;

/** Interno: a config visual (marca, raio, fonte, escala, densidade) em vigor. */
export function useVisualConfig(): KitVisualConfig {
  return useContext(VisualConfigContext);
}

const outsideProvider: KitConfigValue = {
  config: {},
  updateConfig: () =>
    warnOnce("useKitConfig: `updateConfig` precisa do KitProvider num ancestral."),
  resetConfig: () => warnOnce("useKitConfig: `resetConfig` precisa do KitProvider num ancestral."),
};

/**
 * A config do kit em vigor e como trocá-la: `config` (kit, props soltas e
 * trocas), `updateConfig(patch)` e `resetConfig()`. Dentro de um provider
 * aninhado devolve o do provider mais próximo, que só tem as chaves daquele
 * nível; a troca de uma chave é descartada quando muda o valor-base efetivo
 * dela (a prop solta, ou o `kit` quando não há prop); as chaves visuais (`brand`, `radius`…) só valem na raiz. Fora do
 * `KitProvider` devolve uma config vazia e funções que avisam em dev.
 *
 * @example
 * const { updateConfig } = useKitConfig();
 * <Button onClick={() => updateConfig({ brand: "#e11d48" })}>Marca vermelha</Button>
 */
export function useKitConfig(): KitConfigValue {
  return useContext(KitConfigContext) ?? outsideProvider;
}

function warnVisualOutsideRoot(label: string, key: string): void {
  warnOnce(
    `${label}: só o provider da raiz aplica \`${key}\`; numa subárvore, use \`ThemeScope\` com a variável CSS.`,
  );
}

// Só o provider da raiz aplica as chaves visuais e as preferências.
function withoutRootOnly(config: KitConfig, label: string): KitConfig {
  const result: Dict = { ...config };
  for (const key of visualKeys) {
    if (key in result) {
      warnVisualOutsideRoot(label, key);
      delete result[key];
    }
  }
  if ("preferences" in result) {
    warnOnce(
      `${label}: só o provider da raiz guarda as preferências; \`preferences\` num provider aninhado foi ignorado.`,
    );
    delete result.preferences;
  }
  return result as KitConfig;
}

// Prop solta vence a chave do kit.
function resolveBase(kit: KitConfig, props: KitConfig): Dict {
  const base: Dict = {};
  for (const key of configKeys) {
    const value = props[key] ?? kit[key];
    if (value !== undefined) base[key] = value;
  }
  return base;
}

interface ConfigState {
  overrides: Dict;
  // O valor-base (prop ou kit) de cada chave no render anterior.
  bases: Dict;
}

interface ConfigStateInput {
  kit: KitConfig | undefined;
  /** As props soltas do provider que são chaves da config. */
  props: KitConfig;
  onConfigChange:
    ((config: KitConfig, changed: ReadonlyArray<keyof KitConfig>) => void) | undefined;
  isRoot: boolean;
}

/**
 * Estado da config do provider: base (kit e props) mais as trocas do
 * `updateConfig`. Troca é descartada por chave quando o valor-base da chave
 * muda (a mesma regra do tema com a prop `theme`). O valor-base é o efetivo
 * (prop solta, ou o do kit sem ela): mudar o `kit` com a prop presente não
 * descarta nada.
 */
export function useKitConfigState({ kit, props, onConfigChange, isRoot }: ConfigStateInput) {
  const stableKit = useShallowStable(kit);
  const stableProps = useShallowStable(props);
  const cleanKit = useMemo(() => {
    if (!stableKit) return {};
    const valid = validateKitConfig(stableKit, "KitProvider");
    return isRoot ? valid : withoutRootOnly(valid, "KitProvider");
  }, [stableKit, isRoot]);
  const base = useMemo(() => {
    // As props soltas passam pela mesma validação do `kit` (o que já veio limpo
    // do `kit` não avisa de novo).
    const resolved = validateKitConfig(resolveBase(cleanKit, stableProps), "KitProvider");
    return (isRoot ? resolved : withoutRootOnly(resolved, "KitProvider")) as Dict;
  }, [cleanKit, stableProps, isRoot]);

  const [state, setState] = useState<ConfigState>({ overrides: {}, bases: base });
  let overrides = state.overrides;
  // Compara o valor-base efetivo (`prop ?? kit`) de cada chave.
  const stale = configKeys.filter((key) => !deepEqual(state.bases[key], base[key]));
  if (stale.length > 0) {
    overrides = { ...state.overrides };
    for (const key of stale) delete overrides[key];
    // Guardar o valor anterior no estado durante o render é o padrão permitido.
    setState({ overrides, bases: base });
  }

  const effective = useShallowStable<KitConfig>({ ...base, ...overrides });

  // Valores mais recentes para as funções estáveis (e duas trocas no mesmo
  // tick). Atribuído num efeito de inserção: roda no commit antes de todo
  // efeito de layout (os dos filhos inclusive, que veriam a base e as trocas
  // antigas), e um render descartado não deixa valor sem commit na ref.
  const latest = useRef({ base, overrides, onConfigChange, isRoot });
  useInsertionEffect(() => {
    latest.current = { base, overrides, onConfigChange, isRoot };
  });

  const updateConfig = useCallback((patch: Partial<KitConfig>) => {
    const current = latest.current;
    let clean = validateKitConfig(patch, "updateConfig");
    if (!current.isRoot) clean = withoutRootOnly(clean, "updateConfig");
    const changed = configKeys.filter((key) => key in clean);
    if (changed.length === 0) return;
    const apply = (overrides: Dict): Dict => {
      const next: Dict = { ...overrides };
      for (const key of changed) {
        const value = (clean as Dict)[key];
        if (value === undefined) delete next[key];
        else next[key] = value;
      }
      return next;
    };
    const next = apply(current.overrides);
    latest.current = { ...current, overrides: next };
    // Compõe sobre o estado mais novo: uma troca descartada no mesmo commit
    // não ressuscita. O `onConfigChange` fica fora do atualizador (que o
    // StrictMode chama duas vezes).
    setState((previous) => ({ ...previous, overrides: apply(previous.overrides) }));
    current.onConfigChange?.({ ...current.base, ...next } as KitConfig, changed);
  }, []);

  const resetConfig = useCallback(() => {
    const current = latest.current;
    const changed = configKeys.filter((key) => key in current.overrides);
    if (changed.length === 0) return;
    latest.current = { ...current, overrides: {} };
    setState((previous) => ({ ...previous, overrides: {} }));
    current.onConfigChange?.(current.base as KitConfig, changed);
  }, []);

  const value = useMemo<KitConfigValue>(
    () => ({ config: effective, updateConfig, resetConfig }),
    [effective, updateConfig, resetConfig],
  );

  const visual = useShallowStable<KitVisualConfig>(
    isRoot
      ? Object.fromEntries(
          visualKeys
            .filter((key) => effective[key] !== undefined)
            .map((key) => [key, effective[key]]),
        )
      : noVisual,
  );

  return { config: effective, value, visual };
}
