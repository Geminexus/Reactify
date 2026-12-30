import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";

import { matchActivePath } from "../../../lib/active-path";
import { useAnnounce } from "../../../lib/announcer";
import { useCurrentPath } from "../../../lib/current-path";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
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
import type {
  TreeViewItem,
  TreeViewItemState,
  TreeViewProps,
  TreeViewSelection,
} from "./tree-view";

// O estado e o teclado da `TreeView`, partidos por assunto. Interno da peça.

const NO_VALUE: readonly string[] = [];
const NO_LOADED: ReadonlyMap<string, readonly never[]> = new Map();

export function asItem(item: unknown): Partial<TreeViewItem> {
  return item as Partial<TreeViewItem>;
}

type AccessorProps<T> = Pick<
  TreeViewProps<T>,
  | "getItemId"
  | "getItemLabel"
  | "getItemText"
  | "getItemChildren"
  | "hasItemChildren"
  | "isItemDisabled"
  | "itemHref"
>;

/** Como ler o item: os `getItem…` dados ou, sem eles, os campos do formato padrão. */
export function useAccessors<T>(props: AccessorProps<T>): TreeAccessors<T> {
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

/** Os filhos que chegaram sob demanda e o andamento de cada busca. */
export interface TreeLoader<T> {
  loaded: ReadonlyMap<string, readonly T[]>;
  status: ReadonlyMap<string, "loading" | "error">;
  /** Busca os filhos do nó; na falha, avisa e chama `onFail`. */
  load: (node: TreeNode<T>, onFail: () => void) => void;
}

export function useTreeLoader<T>(
  loadChildren: ((item: T) => Promise<readonly T[]>) | undefined,
): TreeLoader<T> {
  const { messages } = useKit();
  const announce = useAnnounce();
  const [loaded, setLoaded] = useState<ReadonlyMap<string, readonly T[]>>(NO_LOADED);
  const [status, setStatus] = useState<ReadonlyMap<string, "loading" | "error">>(() => new Map());
  const load = useCallback(
    (node: TreeNode<T>, onFail: () => void) => {
      if (!loadChildren) return;
      setStatus((current) => new Map(current).set(node.id, "loading"));
      loadChildren(node.item).then(
        (children) => {
          setLoaded((current) => new Map(current).set(node.id, children));
          setStatus((current) => {
            const next = new Map(current);
            next.delete(node.id);
            return next;
          });
        },
        (error: unknown) => {
          console.error(error);
          setStatus((current) => new Map(current).set(node.id, "error"));
          onFail();
          announce(messages.treeLoadFailed, { politeness: "assertive" });
        },
      );
    },
    [loadChildren, announce, messages.treeLoadFailed],
  );
  return { loaded, status, load };
}

/** A página aberta, pela rota: o nó cujo `href` casa o caminho. */
export function useActiveNodeId<T>(index: ReadonlyMap<string, TreeNode<T>>): string | undefined {
  const path = useCurrentPath();
  return useMemo(() => {
    if (path === undefined) return undefined;
    const candidates = [...index.values()].flatMap((node) =>
      node.href === undefined ? [] : [{ id: node.id, href: node.href, disabled: node.disabled }],
    );
    return candidates.length === 0 ? undefined : matchActivePath(candidates, path);
  }, [index, path]);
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

interface TreeExpansionOptions<T> {
  expanded: readonly string[] | undefined;
  defaultExpanded: readonly string[] | "all" | undefined;
  onExpandedChange: ((expanded: string[]) => void) | undefined;
  index: ReadonlyMap<string, TreeNode<T>>;
  activeId: string | undefined;
  loader: TreeLoader<T>;
}

/** Os nós abertos (controlados ou não) e o abrir e fechar, que busca os filhos quando faltam. */
export function useTreeExpansion<T>({
  expanded,
  defaultExpanded,
  onExpandedChange,
  index,
  activeId,
  loader,
}: TreeExpansionOptions<T>) {
  const [expandedIds, setExpandedIds] = useControllableState<readonly string[]>({
    value: expanded,
    defaultValue: useInitialExpanded(defaultExpanded, index, activeId),
    onChange: (next) => onExpandedChange?.([...next]),
    name: "TreeView.expanded",
  });
  const { load, status } = loader;
  const setOpen = useCallback(
    (node: TreeNode<T>, open: boolean) => {
      if (!node.expandable) return;
      const original = index.get(node.id) ?? node;
      if (open && original.needsLoad && status.get(node.id) !== "loading") {
        // Na falha, o nó volta a fechado: abrir de novo é tentar outra vez.
        load(original, () => setExpandedIds((current) => current.filter((id) => id !== node.id)));
      }
      setExpandedIds((current) => {
        const has = current.includes(node.id);
        if (open === has) return current;
        return open ? [...current, node.id] : current.filter((id) => id !== node.id);
      });
    },
    [index, load, status, setExpandedIds],
  );
  return { expandedIds, setOpen };
}

type TreeValue = string | null | readonly string[] | undefined;

// O valor, sempre em lista por dentro: o `single` guarda zero ou um id.
function toList(value: TreeValue): readonly string[] | undefined {
  if (value === undefined) return undefined;
  if (value === null) return NO_VALUE;
  return typeof value === "string" ? [value] : value;
}

interface TreeValueOptions<T> {
  selection: TreeViewSelection;
  value: TreeValue;
  defaultValue: TreeValue;
  onValueChange: TreeViewProps<T>["onValueChange"];
  roots: readonly TreeNode<T>[];
  index: ReadonlyMap<string, TreeNode<T>>;
}

/** O valor escolhido (controlado ou não) e a escolha de um nó em cada modo de seleção. */
export function useTreeValue<T>({
  selection,
  value: valueProp,
  defaultValue,
  onValueChange,
  roots,
  index,
}: TreeValueOptions<T>) {
  if (process.env.NODE_ENV !== "production" && selection === "none" && valueProp !== undefined) {
    warnOnce(
      'TreeView: `value` sem `selection` não seleciona nada. Passe `selection="single"`, `"multiple"` ou `"checkbox"`.',
    );
  }
  const controlledValue = useMemo(() => toList(valueProp), [valueProp]);
  const initialValue = useMemo(
    () => toList(defaultValue) ?? NO_VALUE,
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
  return { valueSet, select };
}

/** Uma parada de Tab: o nó com o foco, senão o escolhido, a página aberta ou o primeiro. */
export function useTreeFocus<T>(
  visible: readonly TreeNode<T>[],
  valueSet: ReadonlySet<string>,
  activeId: string | undefined,
) {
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
  return { tabStop, setFocusedId, focusNode, rootRef };
}

interface TreeKeyboardOptions<T> {
  visible: readonly TreeNode<T>[];
  /** Os nós da raiz à vista: os irmãos de um nó sem pai. */
  rootNodes: readonly TreeNode<T>[];
  openSet: ReadonlySet<string>;
  selection: TreeViewSelection;
  focusNode: (id: string) => void;
  setOpen: (node: TreeNode<T>, open: boolean) => void;
  activate: (node: TreeNode<T>) => void;
  select: (node: TreeNode<T>) => void;
}

type TypedBuffer = RefObject<{ text: string; at: number }>;

// Digitar acha o próximo nó à vista que começa com o que foi digitado.
function typeAhead<T>(
  key: string,
  typed: TypedBuffer,
  visible: readonly TreeNode<T>[],
  position: number,
): TreeNode<T> | undefined {
  const now = Date.now();
  const buffer = now - typed.current.at > 600 ? "" : typed.current.text;
  typed.current = { text: buffer + foldText(key), at: now };
  const from = buffer === "" ? position + 1 : position;
  const order = [...visible.slice(from), ...visible.slice(0, from)];
  return order.find((each) => foldText(each.text).startsWith(typed.current.text));
}

/** O teclado da árvore: setas, Home e End, `*`, Enter, espaço e digitar para achar. */
export function useTreeKeyboard<T>(options: TreeKeyboardOptions<T>) {
  const typed = useRef({ text: "", at: 0 });
  return (event: KeyboardEvent<HTMLElement>, node: TreeNode<T>) => {
    const { visible, rootNodes, openSet, selection, focusNode, setOpen, activate, select } =
      options;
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
        for (const sibling of node.parent?.children ?? rootNodes) setOpen(sibling, true);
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
    if (event.key.length !== 1) return;
    const match = typeAhead(event.key, typed, visible, position);
    if (match) go(match);
  };
}

interface NodeStateOptions<T> {
  index: ReadonlyMap<string, TreeNode<T>>;
  selection: TreeViewSelection;
  valueSet: ReadonlySet<string>;
  openSet: ReadonlySet<string>;
  activeId: string | undefined;
  loadStatus: ReadonlyMap<string, "loading" | "error">;
  query: string;
}

/** O estado de um nó, como as linhas e os callbacks do app o recebem. */
export function nodeState<T>(
  node: TreeNode<T>,
  { index, selection, valueSet, openSet, activeId, loadStatus, query }: NodeStateOptions<T>,
): TreeViewItemState & { check: CheckState } {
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
}

/** A busca filtra a árvore e abre os ancestrais de cada achado; `visible` são os nós à vista, em ordem. */
export function useVisibleTree<T>(
  roots: readonly TreeNode<T>[],
  query: string,
  expandedIds: readonly string[],
) {
  const filtered = useMemo(() => filterTree(roots, query), [roots, query]);
  const openSet = useMemo(
    () => new Set([...expandedIds, ...filtered.opened]),
    [expandedIds, filtered.opened],
  );
  const visible = useMemo(() => visibleNodes(filtered.nodes, openSet), [filtered.nodes, openSet]);
  return { filtered, openSet, visible };
}

/** O que abre o nó: o `expandOn` dado ou, sem ele, a linha quando ela não seleciona nem navega. */
export function useExpandOn<T>(
  expandOn: "row" | "toggle" | undefined,
  selection: TreeViewSelection,
  index: ReadonlyMap<string, TreeNode<T>>,
): "row" | "toggle" {
  const hasLinks = useMemo(
    () => [...index.values()].some((node) => node.href !== undefined),
    [index],
  );
  return expandOn ?? (selection === "none" && !hasLinks ? "row" : "toggle");
}

interface ItemReaderProps<T> {
  itemIcon: ((item: T, state: TreeViewItemState) => ReactNode) | undefined;
  itemMeta: ((item: T, state: TreeViewItemState) => ReactNode) | undefined;
  renderItem: ((item: T, state: TreeViewItemState) => ReactNode) | undefined;
}

/** O ícone, o fim da linha e o conteúdo de cada nó: os callbacks do app ou os campos do item. */
export function itemReaders<T>({ itemIcon, itemMeta, renderItem }: ItemReaderProps<T>) {
  return {
    iconOf: (node: TreeNode<T>, state: TreeViewItemState): ReactNode =>
      itemIcon
        ? itemIcon(node.item, state)
        : state.expanded
          ? (asItem(node.item).expandedIcon ?? asItem(node.item).icon)
          : asItem(node.item).icon,
    metaOf: (node: TreeNode<T>, state: TreeViewItemState): ReactNode =>
      itemMeta ? itemMeta(node.item, state) : asItem(node.item).meta,
    contentOf: renderItem
      ? (node: TreeNode<T>, state: TreeViewItemState): ReactNode => renderItem(node.item, state)
      : undefined,
  };
}

/** Os nós da árvore (com os filhos que chegaram sob demanda) e o índice deles por id. */
export function useTreeNodes<T>(
  props: AccessorProps<T> & { items: readonly T[] },
  loaded: ReadonlyMap<string, readonly T[]>,
  lazy: boolean,
) {
  const read = useAccessors(props);
  const { items } = props;
  const roots = useMemo(() => buildTree(items, read, loaded, lazy), [items, read, loaded, lazy]);
  const index = useMemo(() => new Map(allNodes(roots).map((node) => [node.id, node])), [roots]);
  return { roots, index };
}
