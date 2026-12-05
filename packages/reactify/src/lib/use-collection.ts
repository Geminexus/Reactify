import { useCallback, useEffect, useMemo } from "react";

import {
  DEFAULT_PAGE_SIZE,
  filterItems,
  filtersSignature,
  knownFilters,
  paginateItems,
  sameCollectionState,
  searchItems,
  sortItems,
  type CollectionOptions,
  type CollectionPage,
  type CollectionState,
  type QueryContext,
} from "./collection";
import { warnOnce } from "./dev-warning";
import { useKitDefaults } from "./kit-defaults";
import { useKit } from "./kit-provider";
import { useControllableState } from "./use-controllable-state";
import { useShallowStable } from "./use-shallow-stable";

export interface UseCollectionOptions<R> extends CollectionOptions<R> {
  /** Estado controlado pelo app (o que ele liga à URL). Pede `onStateChange`. */
  state?: CollectionState;
  /**
   * Estado inicial sem controlar: o que falta vem de `{ page: 1, pageSize, filters: {} }`,
   * com o `pageSize` do `KitDefaults` (chave `Collection`, padrão 10).
   */
  defaultState?: Partial<CollectionState>;
  /** Recebe o estado novo a cada troca; o mesmo conteúdo num objeto novo não avisa. */
  onStateChange?: (state: CollectionState) => void;
  /**
   * Só guarda o estado: `items` voltam como vieram (a página que o servidor
   * já ordenou, filtrou e paginou), o `total` vem da opção `total` e o
   * `pageCount` sai de `total / pageSize`. Sem correção de página.
   */
  manual?: boolean;
  /** Com `manual`: o total de itens no servidor. Padrão: `items.length`. */
  total?: number;
  /** O nome nos avisos de dev (troca de modo, controlado sem `onStateChange`). Padrão `"useCollection.state"`. */
  name?: string;
}

export interface CollectionResult<R> extends CollectionPage<R> {
  state: CollectionState;
  setState: (next: CollectionState | ((prev: CollectionState) => CollectionState)) => void;
  setPage: (page: number) => void;
  /** Este e os três seguintes voltam à página 1. */
  setPageSize: (size: number) => void;
  setSort: (sort: CollectionState["sort"]) => void;
  setFilters: (filters: Record<string, unknown>) => void;
  setSearch: (text: string) => void;
}

/**
 * Lista com filtro, busca, ordem e página, com o estado controlado ou não
 * (`state` + `onStateChange`, ou `defaultState`) e o `locale` do
 * `KitProvider`. As etapas ficam em memória uma sobre a outra: trocar de
 * página só pagina; buscar ou filtrar não reordena; trocar a ordem refaz as
 * três. Página além do fim volta à última, mas só com itens: com `items`
 * vazio (carregando), a página do estado fica.
 *
 * `fields`, `filterBy`, `sortBy` e `search` comparam por conteúdo, e as
 * funções dentro deles, por identidade: declare-os fora do render (ou num
 * `useMemo`), porque função nova a cada render refaz tudo.
 *
 * @example
 * const products = useCollection(items, { defaultState: { pageSize: 12 } });
 * // products.items, products.total, products.setSearch("caneca"), products.setPage(2)
 */
export function useCollection<R>(
  items: readonly R[],
  options: UseCollectionOptions<R> = {},
): CollectionResult<R> {
  return useCollectionCore(items, options);
}

/** Ajustes internos do kit sobre o `useCollection` (fora da API pública). */
export interface CollectionCoreOptions {
  /**
   * `"ignore"`: filtro cuja chave não é o `id` de um campo nem tem `filterBy`,
   * e ordem cuja chave não é o `id` de um campo, não valem (na `DataTable`, a
   * coluna é o contrato). Padrão: lê `item[chave]`.
   */
  unknownKeys?: "ignore";
}

/** O corpo do `useCollection`, com os ajustes internos. Uso interno do kit. */
export function useCollectionCore<R>(
  items: readonly R[],
  options: UseCollectionOptions<R>,
  core: CollectionCoreOptions = {},
): CollectionResult<R> {
  const { manual = false, name = "useCollection.state", onStateChange } = options;
  const { locale } = useKit();
  const { pageSize = DEFAULT_PAGE_SIZE } = useKitDefaults("Collection", {
    pageSize: undefined as number | undefined,
  });

  const [state, setRaw] = useControllableState<CollectionState>({
    value: options.state,
    defaultValue: { page: 1, pageSize, filters: {}, ...options.defaultState },
    onChange: onStateChange,
    name,
  });

  const controlledAlone = options.state !== undefined && !onStateChange;
  useEffect(() => {
    if (!controlledAlone) return;
    warnOnce(
      `${name}: \`state\` sem \`onStateChange\` congela a página, a ordem e os filtros. Passe \`onStateChange\` para guardar o estado novo, ou troque \`state\` por \`defaultState\` para o estado ficar aqui dentro.`,
    );
  }, [controlledAlone, name]);

  // Página ou tamanho que não é número (URL velha, `Number("abc")`) esvaziaria
  // a lista em silêncio: o motor usa o padrão, e o dev fica sabendo.
  const invalidKeys = (["page", "pageSize"] as const).filter((key) => !Number.isFinite(state[key]));
  const invalid = invalidKeys.join(",");
  useEffect(() => {
    if (!invalid) return;
    warnOnce(
      `${name}: ${invalid
        .split(",")
        .map((key) => `\`${key}\``)
        .join(
          " e ",
        )} não é um número finito; vale o padrão (página 1, ${DEFAULT_PAGE_SIZE} por página). Converta e valide o valor lido da URL antes de passá-lo.`,
    );
  }, [invalid, name]);

  // O mesmo conteúdo num objeto novo não é troca: devolver o anterior faz o
  // `useControllableState` ignorar (e não avisar o `onStateChange`).
  const setState = useCallback<CollectionResult<R>["setState"]>(
    (next) =>
      setRaw((prev) => {
        const resolved = typeof next === "function" ? next(prev) : next;
        return sameCollectionState(prev, resolved) ? prev : resolved;
      }),
    [setRaw],
  );
  const setters = useMemo(() => {
    // Troca que não é a página volta à página 1; o mesmo valor não troca nada.
    const change = (same: (prev: CollectionState) => boolean, patch: Partial<CollectionState>) =>
      setState((prev) => (same(prev) ? prev : { ...prev, ...patch, page: 1 }));
    return {
      setPage: (page: number) => setState((prev) => ({ ...prev, page })),
      setPageSize: (size: number) => change((prev) => prev.pageSize === size, { pageSize: size }),
      setSort: (sort: CollectionState["sort"]) =>
        change((prev) => prev.sort?.id === sort?.id && prev.sort?.desc === sort?.desc, { sort }),
      setFilters: (filters: Record<string, unknown>) =>
        change((prev) => filtersSignature(prev.filters) === filtersSignature(filters), { filters }),
      setSearch: (search: string) => change((prev) => (prev.search ?? "") === search, { search }),
    };
  }, [setState]);

  const fields = useShallowStable(options.fields);
  const filterBy = useShallowStable(options.filterBy);
  const sortBy = useShallowStable(options.sortBy);
  const search = useShallowStable(options.search);
  const context = useMemo<QueryContext<R>>(
    () => ({ fields, filterBy, sortBy, search, locale }),
    [fields, filterBy, sortBy, search, locale],
  );

  // Ordenar, depois filtrar e buscar a lista já ordenada, depois paginar: cada
  // etapa só refaz quando o que ela lê muda. Os filtros entram pelo conteúdo
  // (o mesmo conteúdo num objeto novo não refaz). Com `unknownKeys:
  // "ignore"`, só as chaves dos campos filtram e ordenam.
  const onlyKnown = core.unknownKeys === "ignore";
  const filters = useShallowStable(
    onlyKnown ? knownFilters(state.filters, fields, filterBy) : state.filters,
  );
  const sortKnown = !onlyKnown || !!fields?.some((field) => field.id === state.sort?.id);
  const sortId = sortKnown ? state.sort?.id : undefined;
  const sortDesc = state.sort?.desc;
  const sorted = useMemo(
    () =>
      manual || sortId === undefined
        ? items
        : sortItems(items, { id: sortId, desc: !!sortDesc }, context),
    [manual, items, sortId, sortDesc, context],
  );
  const filtered = useMemo(
    () =>
      manual ? sorted : searchItems(filterItems(sorted, filters, context), state.search, context),
    [manual, sorted, filters, state.search, context],
  );
  const total = manual ? (options.total ?? items.length) : filtered.length;
  const paged = useMemo(
    () =>
      manual
        ? {
            items: [...items],
            page: state.page,
            pageCount: Math.ceil(
              total /
                (Number.isFinite(state.pageSize) ? Math.max(1, state.pageSize) : DEFAULT_PAGE_SIZE),
            ),
          }
        : paginateItems(filtered, state.page, state.pageSize),
    [manual, items, filtered, total, state.page, state.pageSize],
  );

  // Página além do fim volta à última, só com itens: lista vazia (carregando,
  // ou que ainda não chegou) deixa a página da URL como está.
  const correctedPage =
    !manual && items.length > 0 && paged.page !== state.page ? paged.page : null;
  useEffect(() => {
    if (correctedPage !== null) setState((prev) => ({ ...prev, page: correctedPage }));
  }, [correctedPage, setState]);

  return { ...paged, filtered, total, state, setState, ...setters };
}
