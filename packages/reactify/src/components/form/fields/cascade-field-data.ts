import { useCallback, useState } from "react";

import type { CascadeOption, FieldConfig, FieldOptionValue } from "../field-types";
import { optionKey, sameOptionValue } from "../field-options";
import { useAnnounce } from "../../../lib/announcer";
import { useKit } from "../../../lib/kit-provider";

// O modelo do campo de cascata, sem React na parte pura: o caminho de chaves,
// os filhos de cada opção (os da própria opção ou os que chegaram sob
// demanda) e as colunas abertas. Interno.

export type CascadeFieldConfig = Extract<FieldConfig, { type: "cascade" }>;

/** A chave de um caminho: as chaves das opções (`optionKey`), da raiz à opção. */
export function pathKeyOf(keys: readonly string[]): string {
  return keys.join("\u0000");
}

/** Os filhos que chegaram sob demanda e o andamento de cada busca, por caminho. */
export interface CascadeLoader {
  /** O campo sabe buscar filhos (`loadChildren`). */
  lazy: boolean;
  loaded: ReadonlyMap<string, readonly CascadeOption[]>;
  status: ReadonlyMap<string, "loading" | "error">;
  /**
   * Busca os filhos da opção do caminho e chama `onLoaded` com eles; na
   * falha, avisa o leitor de tela.
   */
  load: (
    option: CascadeOption,
    pathKey: string,
    onLoaded?: (children: readonly CascadeOption[]) => void,
  ) => void;
}

const NO_LOADED: ReadonlyMap<string, readonly CascadeOption[]> = new Map();

/**
 * A carga sob demanda do campo: mora no renderizador (o painel desmonta ao
 * fechar), então o que já veio segue valendo na próxima abertura e no texto
 * do gatilho.
 */
export function useCascadeLoader(
  loadChildren: ((option: CascadeOption) => Promise<readonly CascadeOption[]>) | undefined,
): CascadeLoader {
  const { messages } = useKit();
  const announce = useAnnounce();
  const [loaded, setLoaded] = useState(NO_LOADED);
  const [status, setStatus] = useState<ReadonlyMap<string, "loading" | "error">>(() => new Map());
  const load = useCallback(
    (
      option: CascadeOption,
      pathKey: string,
      onLoaded?: (children: readonly CascadeOption[]) => void,
    ) => {
      if (!loadChildren) return;
      setStatus((current) => new Map(current).set(pathKey, "loading"));
      loadChildren(option).then(
        (children) => {
          setLoaded((current) => new Map(current).set(pathKey, children));
          onLoaded?.(children);
          setStatus((current) => {
            const next = new Map(current);
            next.delete(pathKey);
            return next;
          });
        },
        (error: unknown) => {
          console.error(error);
          setStatus((current) => new Map(current).set(pathKey, "error"));
          announce(messages.treeLoadFailed, { politeness: "assertive" });
        },
      );
    },
    [loadChildren, announce, messages.treeLoadFailed],
  );
  return { lazy: loadChildren !== undefined, loaded, status, load };
}

/** Os filhos da opção do caminho: os que chegaram sob demanda vencem os da opção. */
export function childrenOf(
  option: CascadeOption,
  pathKey: string,
  loader: Pick<CascadeLoader, "loaded">,
): readonly CascadeOption[] {
  return loader.loaded.get(pathKey) ?? option.children ?? [];
}

/** A opção diz ter filhos que ainda não vieram (e o campo sabe buscá-los). */
export function needsLoad(
  option: CascadeOption,
  pathKey: string,
  loader: Pick<CascadeLoader, "lazy" | "loaded">,
): boolean {
  return (
    loader.lazy &&
    option.hasChildren === true &&
    !loader.loaded.has(pathKey) &&
    (option.children ?? []).length === 0
  );
}

/** A opção tem nível seguinte: filhos à mão ou por buscar. Sem isso, é folha. */
export function canExpand(
  option: CascadeOption,
  pathKey: string,
  loader: Pick<CascadeLoader, "lazy" | "loaded">,
): boolean {
  return childrenOf(option, pathKey, loader).length > 0 || needsLoad(option, pathKey, loader);
}

/**
 * As opções do caminho guardado, da raiz em diante, até onde a árvore as
 * conhece: o valor que parou num nível ainda não carregado devolve só o
 * começo.
 */
export function resolvePath(
  roots: readonly CascadeOption[],
  values: readonly FieldOptionValue[],
  loader: Pick<CascadeLoader, "loaded">,
): CascadeOption[] {
  const found: CascadeOption[] = [];
  const keys: string[] = [];
  let list = roots;
  for (const value of values) {
    const option = list.find((item) => sameOptionValue(item.value, value));
    if (!option) break;
    found.push(option);
    keys.push(optionKey(option.value));
    list = childrenOf(option, pathKeyOf(keys), loader);
  }
  return found;
}

/** Uma coluna do painel: as opções de um nível e a opção de onde elas saem. */
export interface CascadeColumn {
  level: number;
  /** As chaves do caminho até a opção de onde a coluna sai (vazio na raiz). */
  path: readonly string[];
  /** A opção de onde a coluna sai; `undefined` na raiz. */
  parent: CascadeOption | undefined;
  options: readonly CascadeOption[];
}

/**
 * As colunas abertas: a da raiz e uma por opção de `expanded` (as chaves das
 * opções abertas, nível a nível) que existe e tem filhos à mão.
 */
export function buildColumns(
  roots: readonly CascadeOption[],
  expanded: readonly string[],
  loader: Pick<CascadeLoader, "loaded">,
): CascadeColumn[] {
  const columns: CascadeColumn[] = [{ level: 0, path: [], parent: undefined, options: roots }];
  const keys: string[] = [];
  let list = roots;
  for (const key of expanded) {
    const option = list.find((item) => optionKey(item.value) === key);
    if (!option) break;
    keys.push(key);
    const children = childrenOf(option, pathKeyOf(keys), loader);
    if (children.length === 0) break;
    columns.push({ level: keys.length, path: [...keys], parent: option, options: children });
    list = children;
  }
  return columns;
}

/** Texto sem caixa nem acento, para a busca por letra do painel. */
export function foldText(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
}
