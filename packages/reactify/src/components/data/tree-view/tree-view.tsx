import {
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import type { KitDensity } from "../../../foundations/vocabulary";
import { matchActivePath } from "../../../lib/active-path";
import { useAnnounce } from "../../../lib/announcer";
import { useCurrentPath } from "../../../lib/current-path";
import {
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import { Skeleton } from "../../../primitives/skeleton";
import {
  allNodes,
  buildTree,
  checkStateOf,
  filterTree,
  foldText,
  toggleChecked,
  visibleNodes,
  type CheckState,
  type TreeAccessors,
  type TreeNode,
} from "./tree-model";
import { TreeRow, type TreeRowContext } from "./tree-view-row";

/**
 * As partes da `TreeView` que aceitam classe em `classNames`: `item` (o `li`
 * de cada nó, com a linha e os filhos), `row` (a linha: o item da árvore),
 * `toggle` (a casa da seta), `checkbox` (a caixa do modo `checkbox`), `icon`,
 * `label`, `reason` (o motivo do desabilitado ou a falha ao carregar), `meta`
 * (o fim da linha), `group` (a lista dos filhos) e `empty`. A raiz é o
 * `className`.
 */
export const treeViewParts = [
  "item",
  "row",
  "toggle",
  "checkbox",
  "icon",
  "label",
  "reason",
  "meta",
  "group",
  "empty",
] as const;
export type TreeViewPart = (typeof treeViewParts)[number];

/** Os atributos `data-*` estáveis da `TreeView`, para o CSS e os testes de quem usa. */
export const treeViewStates = [
  {
    part: "root",
    attr: "data-selection",
    values: ["none", "single", "multiple", "checkbox"],
    when: "O modo de seleção em vigor (`selection`).",
  },
  { part: "root", attr: "data-guides", when: "Com as linhas-guia dos níveis (`guides`)." },
  {
    part: "root",
    attr: "data-density",
    values: ["compact", "default", "comfortable"],
    when: "A densidade pedida (`density`); sem ela, segue a do ancestral.",
  },
  { part: "root", attr: "data-loading", when: "Carregando os itens (`loading`)." },
  { part: "row", attr: "data-level", when: "A profundidade do nó, de 1 (raiz)." },
  { part: "row", attr: "data-expanded", when: "O nó está aberto." },
  { part: "row", attr: "data-leaf", when: "O nó não tem filhos." },
  { part: "row", attr: "data-selected", when: "O nó está escolhido (`single`, `multiple`)." },
  {
    part: "row",
    attr: "data-checked",
    values: ["true", "mixed"],
    when: "A caixa do nó: marcada, ou `mixed` com só parte dos filhos marcada.",
  },
  { part: "row", attr: "data-active", when: "O nó é a página aberta (`itemHref` e a rota)." },
  { part: "row", attr: "data-disabled", when: "O nó está desabilitado." },
  { part: "row", attr: "data-loading", when: "Buscando os filhos do nó (`loadChildren`)." },
  { part: "row", attr: "data-load-error", when: "A busca dos filhos do nó falhou." },
] as const satisfies readonly StateAttribute<TreeViewPart | "root">[];

/** Um nó no formato padrão da árvore. Com outro formato, use os `getItem…`. */
export interface TreeViewItem {
  /** Chave estável do nó, única na árvore inteira. */
  id: string;
  /** O nome do nó. Em nó que não é texto, passe `textValue`. */
  label: ReactNode;
  /** O texto do `label` quando ele é nó: a busca, o digitar para achar e o corte. */
  textValue?: string | undefined;
  /** Os filhos. */
  children?: readonly TreeViewItem[] | undefined;
  /** Tem filhos que ainda não vieram: abrir chama o `loadChildren`. */
  hasChildren?: boolean | undefined;
  /** Ícone antes do nome (elemento de qualquer biblioteca). */
  icon?: ReactNode;
  /** Ícone do nó aberto (a pasta aberta); sem ele, vale o `icon`. */
  expandedIcon?: ReactNode;
  /** O fim da linha: uma contagem, um selo, um tamanho. */
  meta?: ReactNode;
  /** `true` desabilita. Um texto desabilita e diz o porquê, abaixo do nome. */
  disabled?: boolean | string | undefined;
  /** Destino: o nó vira um link de verdade (pelo `linkRenderer`). */
  href?: string | undefined;
}

/** O estado de um nó, para o `renderItem` e os `item…` em função. */
export interface TreeViewItemState {
  /** Profundidade, de 1 (raiz). */
  level: number;
  expanded: boolean;
  /** Escolhido (`single`, `multiple`) ou marcado (`checkbox`). */
  selected: boolean;
  /** No `checkbox`: só parte dos filhos está marcada. */
  indeterminate: boolean;
  /** A página aberta (`itemHref` e a rota). */
  active: boolean;
  disabled: boolean;
  /** Buscando os filhos. */
  loading: boolean;
  /** Sem filhos. */
  leaf: boolean;
  /** O termo da busca em vigor (`query`), para destacar no desenho próprio. */
  query: string;
}

/** O que a árvore seleciona. */
export type TreeViewSelection = "none" | "single" | "multiple" | "checkbox";

type SelectionProps =
  | {
      /**
       * O que a árvore seleciona. `none` (padrão): nada, o clique abre o nó
       * e chama o `onItemClick`. `single`: um nó por vez. `multiple`: vários,
       * o clique alterna. `checkbox`: caixa em cada nó; marcar o pai marca
       * os filhos, e o pai com só parte marcada fica em traço.
       */
      selection?: "none" | undefined;
      value?: undefined;
      defaultValue?: undefined;
      onValueChange?: undefined;
    }
  | {
      selection: "single";
      /** O nó escolhido (controlado). `null`: nenhum. */
      value?: string | null | undefined;
      /** O nó escolhido no início (não controlado). Padrão: `null`. */
      defaultValue?: string | null | undefined;
      /** Chamado com o id do nó escolhido. */
      onValueChange?: ((value: string | null) => void) | undefined;
    }
  | {
      selection: "multiple" | "checkbox";
      /**
       * Os nós escolhidos (controlado), por id. No `checkbox`, traz as
       * folhas marcadas e os pais com todas as folhas marcadas.
       */
      value?: readonly string[] | undefined;
      /** Os nós escolhidos no início (não controlado). Padrão: nenhum. */
      defaultValue?: readonly string[] | undefined;
      /** Chamado com os ids escolhidos, na ordem da árvore. */
      onValueChange?: ((value: string[]) => void) | undefined;
    };

interface TreeViewOwnProps<T> {
  /** Os nós da raiz. No formato padrão (`TreeViewItem`), cada um traz os `children`. */
  items: readonly T[];
  /** Nome acessível da árvore. */
  label?: string | undefined;
  /** O id do nó. Padrão: `item.id`. */
  getItemId?: ((item: T) => string) | undefined;
  /** O nome do nó. Padrão: `item.label`. */
  getItemLabel?: ((item: T) => ReactNode) | undefined;
  /** O texto do nome, quando ele é nó. Padrão: `item.textValue`. */
  getItemText?: ((item: T) => string | undefined) | undefined;
  /** Os filhos do nó. Padrão: `item.children`. */
  getItemChildren?: ((item: T) => readonly T[] | undefined) | undefined;
  /** Se o nó tem filhos por buscar (`loadChildren`). Padrão: `item.hasChildren`. */
  hasItemChildren?: ((item: T) => boolean) | undefined;
  /** O ícone do nó, pelo estado (aberto, folha). Padrão: `item.icon` e `item.expandedIcon`. */
  itemIcon?: ((item: T, state: TreeViewItemState) => ReactNode) | undefined;
  /** O fim da linha do nó. Padrão: `item.meta`. */
  itemMeta?: ((item: T, state: TreeViewItemState) => ReactNode) | undefined;
  /** Se o nó está desabilitado; um texto diz o porquê. Padrão: `item.disabled`. */
  isItemDisabled?: ((item: T) => boolean | string | undefined) | undefined;
  /**
   * O destino do nó: ele vira um link de verdade (o `linkRenderer` do
   * `KitProvider`), e o nó da página aberta sai da rota (`currentPath`), com
   * os ancestrais dele abertos no início. Padrão: `item.href`.
   */
  itemHref?: ((item: T) => string | undefined) | undefined;
  /** Chamado ao ativar um nó (clique, Enter). Não roda no desabilitado. */
  onItemClick?: ((item: T) => void) | undefined;
  /** Desenha o conteúdo do nome no lugar do `label` (a seta, a caixa e o ícone seguem do kit). */
  renderItem?: ((item: T, state: TreeViewItemState) => ReactNode) | undefined;
  /** Os nós abertos (controlado), por id. */
  expanded?: readonly string[] | undefined;
  /** Os nós abertos no início (não controlado); `"all"` abre todos. Padrão: nenhum. */
  defaultExpanded?: readonly string[] | "all" | undefined;
  /** Chamado com os ids abertos a cada mudança. */
  onExpandedChange?: ((expanded: string[]) => void) | undefined;
  /**
   * O que abre e fecha o nó com filhos: `row`, o clique na linha inteira, ou
   * `toggle`, só a seta (a linha fica para escolher). Padrão: `row` sem
   * seleção e sem link; `toggle` com seleção ou com `href` no nó.
   */
  expandOn?: "row" | "toggle" | undefined;
  /**
   * Busca os filhos de um nó na primeira vez que ele abre (o nó precisa
   * dizer que os tem: `hasChildren`). Enquanto a promessa não termina, a
   * seta vira o indicador; se rejeitar, a linha diz que falhou e abrir de
   * novo tenta outra vez. Sem estado no app.
   *
   * @example
   * <TreeView items={folders} loadChildren={(folder) => api.listFolder(folder.id)} />
   */
  loadChildren?: ((item: T) => Promise<readonly T[]>) | undefined;
  /**
   * O termo da busca: ficam os nós que casam (sem caixa nem acento) e os
   * ancestrais deles, já abertos, com o trecho em destaque. Vazio mostra a
   * árvore inteira. O campo de busca é do app (o `SearchField`).
   */
  query?: string | undefined;
  /** Linhas verticais que ligam os filhos ao pai. Padrão: `false`. */
  guides?: boolean | undefined;
  /** A altura das linhas: `compact`, `default` ou `comfortable`. Sem ela, segue a do ancestral. */
  density?: KitDensity | undefined;
  /** Carregando os itens da raiz: desenha linhas de esqueleto. */
  loading?: boolean | undefined;
  /** O que mostrar sem nenhum item (fora da busca). Padrão: nada. */
  empty?: ReactNode;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`treeViewParts`); somam às do kit. */
  classNames?: ClassNames<TreeViewPart> | undefined;
  /**
   * Conteúdo das partes: `toggle` (a seta) recebe `{ expanded, loading }` e
   * o padrão; `empty`, o que aparece quando a busca não acha nada.
   */
  slots?: Slots<{ toggle: { expanded: boolean; loading: boolean }; empty: { query: string } }>;
}

export type TreeViewProps<T = TreeViewItem> = TreeViewOwnProps<T> &
  SelectionProps &
  KitCommonProps &
  Omit<
    ComponentPropsWithRef<"ul">,
    keyof TreeViewOwnProps<T> | "children" | "defaultValue" | "onChange"
  >;

const NO_VALUE: readonly string[] = [];
const NO_LOADED: ReadonlyMap<string, readonly never[]> = new Map();
const SKELETON_WIDTHS = ["w-40", "w-28", "w-32", "w-24", "w-36"];

function asItem(item: unknown): Partial<TreeViewItem> {
  return item as Partial<TreeViewItem>;
}

/** Como ler o item: os `getItem…` dados ou, sem eles, os campos do formato padrão. */
function useAccessors<T>(props: TreeViewOwnProps<T>): TreeAccessors<T> {
  const {
    getItemId,
    getItemLabel,
    getItemText,
    getItemChildren,
    hasItemChildren,
    isItemDisabled,
    itemHref,
  } = props;
  return useMemo(
    () => ({
      id: getItemId ?? ((item) => String(asItem(item).id)),
      label: getItemLabel ?? ((item) => asItem(item).label),
      text: getItemText ?? ((item) => asItem(item).textValue),
      children: getItemChildren ?? ((item) => asItem(item).children as readonly T[] | undefined),
      hasChildren: hasItemChildren ?? ((item) => asItem(item).hasChildren === true),
      disabled: isItemDisabled ?? ((item) => asItem(item).disabled),
      href: itemHref ?? ((item) => asItem(item).href),
    }),
    [
      getItemId,
      getItemLabel,
      getItemText,
      getItemChildren,
      hasItemChildren,
      isItemDisabled,
      itemHref,
    ],
  );
}

/**
 * Árvore de itens aninhados: categorias de produto, pastas e arquivos, plano
 * de contas, permissões por módulo. Abre e fecha os nós, seleciona um ou
 * vários (com caixa e pai em traço no `checkbox`), busca os filhos sob
 * demanda (`loadChildren`), vira navegação com `href` no nó e filtra pela
 * busca (`query`). É uma árvore de verdade para o teclado e o leitor de
 * tela: uma parada de Tab, ↑ e ↓ entre os nós à vista, → abre ou desce, ←
 * fecha ou sobe, Home e End, `*` abre os irmãos e digitar acha pelo nome.
 *
 * Os filhos de um nó fechado não são desenhados. `expandOn`, `guides`,
 * `density`, `className`, `classNames` e `slots` aceitam padrão pelo
 * `KitDefaults` (chave `TreeView`).
 *
 * Para uma lista sem níveis, use a `List`; para o menu do app, a `Nav`.
 *
 * @example
 * <TreeView
 *   label="Categorias"
 *   items={[
 *     { id: "bebidas", label: "Bebidas", children: [{ id: "cafes", label: "Cafés" }] },
 *     { id: "limpeza", label: "Limpeza" },
 *   ]}
 * />
 */
export function TreeView<T = TreeViewItem>(allProps: TreeViewProps<T>) {
  const props = useKitDefaults("TreeView", allProps as TreeViewProps<unknown>) as TreeViewProps<T>;
  const {
    items,
    label,
    getItemId: _getItemId,
    getItemLabel: _getItemLabel,
    getItemText: _getItemText,
    getItemChildren: _getItemChildren,
    hasItemChildren: _hasItemChildren,
    isItemDisabled: _isItemDisabled,
    itemHref: _itemHref,
    itemIcon,
    itemMeta,
    onItemClick,
    renderItem,
    expanded: expandedProp,
    defaultExpanded,
    onExpandedChange,
    expandOn: expandOnProp,
    loadChildren,
    query = "",
    guides = false,
    density,
    loading = false,
    empty,
    selection = "none",
    value: valueProp,
    defaultValue,
    onValueChange,
    className,
    classNames,
    slots,
    ...rest
  } = props;
  const { messages } = useKit();
  const announce = useAnnounce();
  const read = useAccessors(props);
  const baseId = useId();

  // Os filhos que chegaram sob demanda e o andamento de cada busca.
  const [loaded, setLoaded] = useState<ReadonlyMap<string, readonly T[]>>(NO_LOADED);
  const [loadStatus, setLoadStatus] = useState<ReadonlyMap<string, "loading" | "error">>(
    () => new Map(),
  );
  const roots = useMemo(
    () => buildTree(items, read, loaded, loadChildren !== undefined),
    [items, read, loaded, loadChildren],
  );
  const index = useMemo(() => new Map(allNodes(roots).map((node) => [node.id, node])), [roots]);

  // A página aberta sai da rota; os ancestrais dela abrem no início.
  const path = useCurrentPath();
  const activeId = useMemo(() => {
    if (path === undefined) return undefined;
    const candidates = [...index.values()].flatMap((node) =>
      node.href === undefined ? [] : [{ id: node.id, href: node.href, disabled: node.disabled }],
    );
    return candidates.length === 0 ? undefined : matchActivePath(candidates, path);
  }, [index, path]);

  const [expandedIds, setExpandedIds] = useControllableState<readonly string[]>({
    value: expandedProp,
    defaultValue: useInitialExpanded(defaultExpanded, index, activeId),
    onChange: (next) => onExpandedChange?.([...next]),
    name: "TreeView.expanded",
  });

  // O valor, sempre em lista por dentro: o `single` guarda zero ou um id.
  const controlledValue = useMemo(
    () =>
      valueProp === undefined
        ? undefined
        : valueProp === null
          ? NO_VALUE
          : typeof valueProp === "string"
            ? [valueProp]
            : valueProp,
    [valueProp],
  );
  const initialValue = useMemo(
    () =>
      defaultValue === undefined || defaultValue === null
        ? NO_VALUE
        : typeof defaultValue === "string"
          ? [defaultValue]
          : defaultValue,
    // Só o valor da montagem conta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const [value, setValue] = useControllableState<readonly string[]>({
    value: controlledValue,
    defaultValue: initialValue,
    onChange: (next) => {
      if (selection === "single") {
        (onValueChange as ((value: string | null) => void) | undefined)?.(next[0] ?? null);
      } else {
        (onValueChange as ((value: string[]) => void) | undefined)?.([...next]);
      }
    },
    name: "TreeView.value",
  });
  const valueSet = useMemo(() => new Set(value), [value]);

  // A busca filtra a árvore e abre os ancestrais de cada achado.
  const filtered = useMemo(() => filterTree(roots, query), [roots, query]);
  const openSet = useMemo(
    () => new Set([...expandedIds, ...filtered.opened]),
    [expandedIds, filtered.opened],
  );
  const visible = useMemo(() => visibleNodes(filtered.nodes, openSet), [filtered.nodes, openSet]);

  const hasLinks = useMemo(
    () => [...index.values()].some((node) => node.href !== undefined),
    [index],
  );
  const expandOn = expandOnProp ?? (selection === "none" && !hasLinks ? "row" : "toggle");

  // Uma parada de Tab: o nó com o foco, senão o escolhido, a página aberta ou o primeiro.
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const tabStop =
    visible.find((node) => node.id === focusedId)?.id ??
    visible.find((node) => valueSet.has(node.id) || node.id === activeId)?.id ??
    visible[0]?.id;
  const rootRef = useRef<HTMLUListElement | null>(null);
  const focusNode = useCallback((id: string) => {
    setFocusedId(id);
    // O id é do app e pode ter qualquer caractere: compara o atributo, sem seletor montado.
    const rows = rootRef.current?.querySelectorAll<HTMLElement>("[data-tree-id]") ?? [];
    const row = [...rows].find((each) => each.dataset.treeId === id);
    row?.focus();
  }, []);

  const load = useCallback(
    (node: TreeNode<T>) => {
      if (!loadChildren) return;
      setLoadStatus((current) => new Map(current).set(node.id, "loading"));
      loadChildren(node.item).then(
        (children) => {
          setLoaded((current) => new Map(current).set(node.id, children));
          setLoadStatus((current) => {
            const next = new Map(current);
            next.delete(node.id);
            return next;
          });
        },
        (error: unknown) => {
          console.error(error);
          setLoadStatus((current) => new Map(current).set(node.id, "error"));
          // O nó volta a fechado: abrir de novo é tentar outra vez.
          setExpandedIds((current) => current.filter((id) => id !== node.id));
          announce(messages.treeLoadFailed, { politeness: "assertive" });
        },
      );
    },
    [loadChildren, announce, messages.treeLoadFailed, setExpandedIds],
  );

  const setOpen = useCallback(
    (node: TreeNode<T>, open: boolean) => {
      if (!node.expandable) return;
      const original = index.get(node.id) ?? node;
      if (open && original.needsLoad && loadStatus.get(node.id) !== "loading") load(original);
      setExpandedIds((current) => {
        const has = current.includes(node.id);
        if (open === has) return current;
        return open ? [...current, node.id] : current.filter((id) => id !== node.id);
      });
    },
    [index, load, loadStatus, setExpandedIds],
  );

  const select = useCallback(
    (node: TreeNode<T>) => {
      if (selection === "none") return;
      const original = index.get(node.id) ?? node;
      if (selection === "single") setValue([node.id]);
      else if (selection === "multiple") {
        setValue((current) =>
          current.includes(node.id)
            ? current.filter((id) => id !== node.id)
            : allNodes(roots)
                .map((each) => each.id)
                .filter((id) => id === node.id || current.includes(id)),
        );
      } else setValue((current) => toggleChecked(roots, original, new Set(current)));
    },
    [index, roots, selection, setValue],
  );

  const activate = useCallback(
    (node: TreeNode<T>) => {
      if (node.disabled) return;
      if (expandOn === "row") setOpen(node, !openSet.has(node.id));
      select(node);
      onItemClick?.(node.item);
    },
    [expandOn, onItemClick, openSet, select, setOpen],
  );

  const typed = useRef({ text: "", at: 0 });
  const onKeyDown = (event: KeyboardEvent<HTMLElement>, node: TreeNode<T>) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const position = visible.findIndex((each) => each.id === node.id);
    const open = openSet.has(node.id);
    const go = (target: TreeNode<T> | undefined) => {
      event.preventDefault();
      if (target) focusNode(target.id);
    };
    switch (event.key) {
      case "ArrowDown":
        return go(visible[position + 1]);
      case "ArrowUp":
        return go(visible[position - 1]);
      case "Home":
        return go(visible[0]);
      case "End":
        return go(visible.at(-1));
      case "ArrowRight":
        event.preventDefault();
        if (node.expandable && !open) setOpen(node, true);
        else if (open) go(visible[position + 1]);
        return;
      case "ArrowLeft":
        event.preventDefault();
        if (node.expandable && open) setOpen(node, false);
        else if (node.parent) focusNode(node.parent.id);
        return;
      case "*":
        event.preventDefault();
        for (const sibling of node.parent?.children ?? filtered.nodes) setOpen(sibling, true);
        return;
      case "Enter":
        // O link segue o clique nativo do Enter; o resto ativa por aqui.
        if (node.href !== undefined && !node.disabled) return;
        event.preventDefault();
        activate(node);
        return;
      case " ":
        event.preventDefault();
        if (node.disabled) return;
        if (selection === "none") activate(node);
        else select(node);
        return;
      default:
        break;
    }
    // Digitar acha o próximo nó à vista que começa com o que foi digitado.
    if (event.key.length !== 1) return;
    const now = Date.now();
    const buffer = now - typed.current.at > 600 ? "" : typed.current.text;
    typed.current = { text: buffer + foldText(event.key), at: now };
    const from = buffer === "" ? position + 1 : position;
    const order = [...visible.slice(from), ...visible.slice(0, from)];
    const match = order.find((each) => foldText(each.text).startsWith(typed.current.text));
    if (match) go(match);
  };

  if (process.env.NODE_ENV !== "production" && selection === "none" && valueProp !== undefined) {
    warnOnce(
      'TreeView: `value` sem `selection` não seleciona nada. Passe `selection="single"`, `"multiple"` ou `"checkbox"`.',
    );
  }

  const stateOf = (node: TreeNode<T>): TreeViewItemState & { check: CheckState } => {
    const original = index.get(node.id) ?? node;
    const check = selection === "checkbox" ? checkStateOf(original, valueSet) : false;
    return {
      level: node.level,
      expanded: node.expandable && openSet.has(node.id),
      selected: selection === "checkbox" ? check === true : valueSet.has(node.id),
      indeterminate: check === "mixed",
      active: node.id === activeId,
      disabled: node.disabled,
      loading: loadStatus.get(node.id) === "loading",
      leaf: !node.expandable,
      query,
      check,
    };
  };

  const context: TreeRowContext<T> = {
    baseId,
    selection,
    expandOn,
    tabStop,
    classNames,
    toggleSlot: slots?.toggle,
    stateOf,
    loadFailed: (node) => loadStatus.get(node.id) === "error",
    iconOf: (node, state) =>
      itemIcon
        ? itemIcon(node.item, state)
        : state.expanded
          ? (asItem(node.item).expandedIcon ?? asItem(node.item).icon)
          : asItem(node.item).icon,
    metaOf: (node, state) => (itemMeta ? itemMeta(node.item, state) : asItem(node.item).meta),
    contentOf: renderItem ? (node, state) => renderItem(node.item, state) : undefined,
    onActivate: activate,
    onToggle: (node) => setOpen(node, !openSet.has(node.id)),
    onSelect: select,
    onKeyDown,
    onFocus: (node) => setFocusedId(node.id),
  };

  const setRoot = (element: HTMLUListElement | null) => {
    rootRef.current = element;
    const { ref } = rest;
    if (typeof ref === "function") ref(element);
    else if (ref) ref.current = element;
  };
  const rootProps = {
    ...rest,
    ref: setRoot,
    "data-slot": "tree-view",
    "data-selection": selection,
    "data-guides": guides || undefined,
    "data-density": density,
    className: cn(
      "m-0 flex min-w-0 list-none flex-col p-0 text-ui text-foreground [--tree-indent:1.25rem] [--tree-toggle:1.5rem]",
      // Só a seta abre: no toque, a casa dela tem a largura do alvo inteiro (44px).
      expandOn === "toggle" && "pointer-coarse:[--tree-toggle:2.75rem]",
      className,
    ),
  };

  if (loading && items.length === 0) {
    return (
      <ul {...rootProps} aria-label={label} aria-busy data-loading>
        {SKELETON_WIDTHS.map((width, position) => (
          <li
            key={width}
            aria-hidden
            className="flex min-h-(--density-item-height) items-center gap-2 px-2"
            style={{ paddingInlineStart: position % 3 === 0 ? undefined : "1.75rem" }}
          >
            <Skeleton className="size-4 shrink-0 rounded-xs" />
            <Skeleton className={cn("h-3 rounded-xs", width)} />
          </li>
        ))}
        <li className="sr-only">{messages.loading}</li>
      </ul>
    );
  }

  if (filtered.nodes.length === 0) {
    const searching = query.trim() !== "";
    const content = searching
      ? renderSlot(slots?.empty, { query }, () => messages.nothingFound)
      : empty;
    return (
      <ul {...rootProps} aria-label={label}>
        {content !== undefined && content !== null && content !== false && (
          <li
            data-slot="tree-view-empty"
            // A busca que esvazia a árvore avisa quem não vê a tela.
            role={searching ? "status" : undefined}
            className={cn("px-2 py-3 text-body text-muted-foreground", classNames?.empty)}
          >
            {content}
          </li>
        )}
      </ul>
    );
  }

  return (
    <ul
      {...rootProps}
      role="tree"
      aria-label={label}
      aria-multiselectable={selection === "multiple" || selection === "checkbox" ? true : undefined}
    >
      {filtered.nodes.map((node, position) => (
        <TreeRow
          key={node.id}
          node={node}
          position={position}
          setSize={filtered.nodes.length}
          openSet={openSet}
          guides={guides}
          context={context}
        />
      ))}
    </ul>
  );
}

/**
 * Os nós abertos na montagem: os ids dados, todos os que têm filhos
 * (`"all"`) ou, sem nada, os ancestrais da página aberta. Só o primeiro
 * render conta.
 */
function useInitialExpanded<T>(
  defaultExpanded: readonly string[] | "all" | undefined,
  index: ReadonlyMap<string, TreeNode<T>>,
  activeId: string | undefined,
): readonly string[] {
  const [initial] = useState<readonly string[]>(() => {
    if (defaultExpanded === "all") {
      return [...index.values()].filter((node) => node.children.length > 0).map((node) => node.id);
    }
    if (defaultExpanded !== undefined) return defaultExpanded;
    const ancestors: string[] = [];
    for (let node = activeId ? index.get(activeId)?.parent : null; node; node = node.parent) {
      ancestors.push(node.id);
    }
    return ancestors;
  });
  return initial;
}
