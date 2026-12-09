/*
 * Escrita em camadas no `<html>` (interno). Várias peças escrevem no mesmo
 * elemento: o `KitProvider` (config visual e preferências) e a casca
 * (`--shell-*`). Cada uma reivindica uma camada; por chave (variável CSS ou
 * atributo), vale a camada montada por último que tem a chave, e sem camada
 * volta o valor que estava no `<html>` antes do kit escrevê-la (o original).
 *
 * A classe do tema fica fora daqui: é do `ThemeProvider`.
 */

/**
 * Onde o `kitInit` (script da primeira pintura) registra o que escreveu no
 * `<html>`. O `kitInit` é autocontido e repete a chave por extenso: os dois
 * precisam bater (o teste do `kitInit` confere).
 */
export const KIT_INIT_RECORD = Symbol.for("@geminexus/reactify/init");

/** O que uma camada escreve: variáveis CSS (`--nome`) e atributos (`data-*`). */
export interface RootLayerState {
  vars?: Record<string, string>;
  attrs?: Record<string, string>;
}

/** Uma camada reivindicada com {@link claimRootLayer}. */
export interface RootLayer {
  /**
   * Troca as chaves desta camada pelas do `state`: a chave que saiu devolve o
   * valor da camada de baixo (ou o original), a que entrou ocupa o lugar desta
   * camada na pilha. Depois do `release`, não faz nada.
   */
  apply(state: RootLayerState): void;
  /** Tira a camada da pilha, em qualquer ordem, e recalcula as chaves dela. */
  release(): void;
}

/** Valor de uma chave no elemento; a prioridade (`"important"`) só vale em variável. */
interface Value {
  value: string;
  priority: string;
}

interface Entry {
  /** O valor antes do kit; `null` é ausente. */
  original: Value | null;
  /** Camadas com a chave, em ordem de montagem: vale a última. */
  stack: Array<{ layer: LayerRecord; value: string }>;
}

interface LayerRecord {
  owner: string;
  seq: number;
  keys: Set<string>;
}

interface Registry {
  entries: Map<string, Entry>;
  layers: Set<LayerRecord>;
  seq: number;
}

const registries = new WeakMap<HTMLElement, Registry>();

// Chave interna: "v:" para variável, "a:" para atributo.
const read = (root: HTMLElement, key: string): Value | null => {
  const name = key.slice(2);
  if (key.startsWith("v:")) {
    const value = root.style.getPropertyValue(name);
    return value === "" ? null : { value, priority: root.style.getPropertyPriority(name) };
  }
  const value = root.getAttribute(name);
  return value === null ? null : { value, priority: "" };
};

const write = (root: HTMLElement, key: string, value: Value | null): void => {
  const name = key.slice(2);
  if (key.startsWith("v:")) {
    if (value === null) root.style.removeProperty(name);
    else root.style.setProperty(name, value.value, value.priority);
  } else if (value === null) root.removeAttribute(name);
  else root.setAttribute(name, value.value);
};

const keysOf = (state: RootLayerState | undefined): Map<string, string> => {
  const keys = new Map<string, string>();
  for (const [name, value] of Object.entries(state?.vars ?? {})) keys.set("v:" + name, value);
  for (const [name, value] of Object.entries(state?.attrs ?? {})) keys.set("a:" + name, value);
  return keys;
};

// Escreve a camada de cima; sem camada, devolve o original e esquece a chave
// (a próxima camada relê o `<html>`, que o app pode ter mudado nesse meio).
const recompute = (root: HTMLElement, registry: Registry, key: string): void => {
  const entry = registry.entries.get(key);
  if (!entry) return;
  const top = entry.stack[entry.stack.length - 1];
  if (top) {
    write(root, key, { value: top.value, priority: "" });
    return;
  }
  write(root, key, entry.original);
  registry.entries.delete(key);
};

// O registro do script: as chaves dele têm original "ausente". Consumido na
// primeira escrita de uma camada com `consumeInit` (a do provider); o que
// nenhuma camada escrever sai.
const consumeInitRecord = (root: HTMLElement, registry: Registry): string[] => {
  const holder = root as unknown as Record<symbol, RootLayerState | undefined>;
  const record = holder[KIT_INIT_RECORD];
  if (record === undefined) return [];
  delete holder[KIT_INIT_RECORD];
  const consumed: string[] = [];
  for (const key of keysOf(record).keys()) {
    const entry = registry.entries.get(key);
    if (entry) entry.original = null;
    else registry.entries.set(key, { original: null, stack: [] });
    consumed.push(key);
  }
  return consumed;
};

const registryOf = (root: HTMLElement): Registry => {
  let registry = registries.get(root);
  if (!registry) {
    registry = { entries: new Map(), layers: new Set(), seq: 0 };
    registries.set(root, registry);
  }
  return registry;
};

/** Opções de {@link claimRootLayer}. */
export interface ClaimRootLayerOptions {
  /** O elemento onde a camada escreve. Padrão: o `<html>`. */
  root?: HTMLElement;
  /**
   * Na primeira `apply`, consome o registro do `kitInit` (as chaves que o
   * script escreveu passam a ter original "ausente", e as que nenhuma camada
   * escreve saem). Só a camada do `KitProvider` liga.
   */
  consumeInit?: boolean;
}

/**
 * Reivindica uma camada de escrita no `<html>` (ou no `root` dado). Chame num
 * efeito (nunca no render nem no servidor) e solte no cleanup.
 *
 * Por chave, vale a camada reivindicada por último: a ordem é a das chamadas
 * de `claimRootLayer`, e atualizar uma camada de baixo não a põe em cima.
 * Soltar, em qualquer ordem, devolve o valor da camada de baixo e, sem
 * camada, o que estava no elemento antes do kit (com a prioridade).
 *
 * No React, os efeitos do filho rodam antes dos do pai no mesmo commit: uma
 * peça que reivindica no efeito de montagem fica **embaixo** do ancestral que
 * reivindica no mesmo commit. Se filha e ancestral escrevem a mesma chave,
 * vale a do ancestral; use chaves próprias por dono (ex.: `--shell-*` só da
 * casca) para não depender dessa ordem.
 *
 * @param owner Nome do dono (ex.: `"KitProvider"`, `"AppShell"`), contado por
 *   {@link countRootLayers}.
 *
 * @example
 * ```ts
 * useLayoutEffect(() => {
 *   const layer = claimRootLayer("AppShell");
 *   layer.apply({ vars: { "--shell-top": "64px" } });
 *   return () => layer.release();
 * }, []);
 * ```
 */
export function claimRootLayer(owner: string, options: ClaimRootLayerOptions = {}): RootLayer {
  const root = options.root ?? document.documentElement;
  const registry = registryOf(root);
  registry.seq += 1;
  const layer: LayerRecord = { owner, seq: registry.seq, keys: new Set() };
  registry.layers.add(layer);
  let released = false;

  const removeKey = (key: string) => {
    const entry = registry.entries.get(key);
    if (entry) entry.stack = entry.stack.filter((item) => item.layer !== layer);
    layer.keys.delete(key);
    recompute(root, registry, key);
  };

  return {
    apply(state) {
      if (released) return;
      const consumed = options.consumeInit ? consumeInitRecord(root, registry) : [];
      const next = keysOf(state);
      for (const key of [...layer.keys]) {
        if (!next.has(key)) removeKey(key);
      }
      for (const [key, value] of next) {
        let entry = registry.entries.get(key);
        if (!entry) {
          entry = { original: read(root, key), stack: [] };
          registry.entries.set(key, entry);
        }
        const own = entry.stack.find((item) => item.layer === layer);
        if (own) own.value = value;
        else {
          // Entra no lugar da ordem de montagem, não no topo.
          const at = entry.stack.findIndex((item) => item.layer.seq > layer.seq);
          const item = { layer, value };
          if (at === -1) entry.stack.push(item);
          else entry.stack.splice(at, 0, item);
        }
        layer.keys.add(key);
        recompute(root, registry, key);
      }
      for (const key of consumed) {
        if (!next.has(key)) recompute(root, registry, key);
      }
    },
    release() {
      if (released) return;
      released = true;
      for (const key of [...layer.keys]) removeKey(key);
      registry.layers.delete(layer);
    },
  };
}

/** Quantas camadas do `owner` estão vivas no `root` (padrão: o `<html>`). */
export function countRootLayers(
  owner: string,
  root: HTMLElement = document.documentElement,
): number {
  let count = 0;
  for (const layer of registries.get(root)?.layers ?? []) {
    if (layer.owner === owner) count += 1;
  }
  return count;
}

const concurrentOwners = new Set<string>();

/**
 * Marca o `owner` como dono que pode ter várias camadas vivas ao mesmo tempo
 * sem engano (ex.: o Storybook monta um root React por story na página de
 * docs, cada um com o seu `KitProvider`). Quem avisa de camadas simultâneas
 * consulta {@link concurrentRootLayersAllowed}. Interno: só os blocos de
 * `storybook/` chamam.
 */
export function allowConcurrentRootLayers(owner: string, allowed = true): void {
  if (allowed) concurrentOwners.add(owner);
  else concurrentOwners.delete(owner);
}

/** Se o `owner` pode ter várias camadas vivas sem aviso. */
export function concurrentRootLayersAllowed(owner: string): boolean {
  return concurrentOwners.has(owner);
}
