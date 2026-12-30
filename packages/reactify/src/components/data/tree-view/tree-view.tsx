import { useCallback, useId, useMemo, type ComponentPropsWithRef, type ReactNode } from "react";

import type { KitDensity } from "../../../foundations/vocabulary";
import { assignRef } from "../../../lib/assign-ref";
import {
  renderSlot,
  type ClassNames,
  type Slot,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Skeleton } from "../../../primitives/skeleton";
import type { TreeNode } from "./tree-model";
import {
  itemReaders,
  nodeState,
  useActiveNodeId,
  useExpandOn,
  useVisibleTree,
  useTreeExpansion,
  useTreeFocus,
  useTreeKeyboard,
  useTreeLoader,
  useTreeNodes,
  useTreeValue,
} from "./tree-view-hooks";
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

const SKELETON_WIDTHS = ["w-40", "w-28", "w-32", "w-24", "w-36"];

// As linhas do esqueleto da primeira carga, com o texto para o leitor de tela.
function TreeSkeletonRows() {
  const { messages } = useKit();
  return (
    <>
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
    </>
  );
}

// A árvore sem nós: o `empty` do app ou, com busca, o "nada encontrado".
function TreeEmpty({
  query,
  empty,
  slot,
  className,
}: {
  query: string;
  empty: ReactNode;
  slot: Slot<{ query: string }> | undefined;
  className: string | undefined;
}) {
  const { messages } = useKit();
  const searching = query.trim() !== "";
  const content = searching ? renderSlot(slot, { query }, () => messages.nothingFound) : empty;
  if (content === undefined || content === null || content === false) return null;
  return (
    <li
      data-slot="tree-view-empty"
      // A busca que esvazia a árvore avisa quem não vê a tela.
      role={searching ? "status" : undefined}
      className={cn("px-2 py-3 text-body text-muted-foreground", className)}
    >
      {content}
    </li>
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
  const baseId = useId();
  const loader = useTreeLoader(loadChildren);
  const { roots, index } = useTreeNodes(props, loader.loaded, loadChildren !== undefined);
  // A página aberta sai da rota; os ancestrais dela abrem no início.
  const activeId = useActiveNodeId(index);
  const { expandedIds, setOpen } = useTreeExpansion({
    expanded: expandedProp,
    defaultExpanded,
    onExpandedChange,
    index,
    activeId,
    loader,
  });
  const { valueSet, select } = useTreeValue({
    selection,
    value: valueProp,
    defaultValue,
    onValueChange,
    roots,
    index,
  });

  const { filtered, openSet, visible } = useVisibleTree(roots, query, expandedIds);
  const expandOn = useExpandOn(expandOnProp, selection, index);
  const { tabStop, setFocusedId, focusNode, rootRef } = useTreeFocus(visible, valueSet, activeId);

  const activate = useCallback(
    (node: TreeNode<T>) => {
      if (node.disabled) return;
      if (expandOn === "row") setOpen(node, !openSet.has(node.id));
      select(node);
      onItemClick?.(node.item);
    },
    [expandOn, onItemClick, openSet, select, setOpen],
  );
  const onKeyDown = useTreeKeyboard({
    visible,
    rootNodes: filtered.nodes,
    openSet,
    selection,
    focusNode,
    setOpen,
    activate,
    select,
  });

  const context: TreeRowContext<T> = {
    baseId,
    selection,
    expandOn,
    tabStop,
    classNames,
    toggleSlot: slots?.toggle,
    stateOf: (node) =>
      nodeState(node, {
        index,
        selection,
        valueSet,
        openSet,
        activeId,
        loadStatus: loader.status,
        query,
      }),
    loadFailed: (node) => loader.status.get(node.id) === "error",
    ...itemReaders({ itemIcon, itemMeta, renderItem }),
    onActivate: activate,
    onToggle: (node) => setOpen(node, !openSet.has(node.id)),
    onSelect: select,
    onKeyDown,
    onFocus: (node) => setFocusedId(node.id),
  };

  const rootProps = {
    ...rest,
    ref: (element: HTMLUListElement | null) => {
      rootRef.current = element;
      assignRef(rest.ref, element);
    },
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

  const busy = loading && items.length === 0;
  const blank = !busy && filtered.nodes.length === 0;
  const multiple = selection === "multiple" || selection === "checkbox";
  return (
    <ul
      {...rootProps}
      role={busy || blank ? undefined : "tree"}
      aria-label={label}
      aria-busy={busy || undefined}
      data-loading={busy || undefined}
      aria-multiselectable={!busy && !blank && multiple ? true : undefined}
    >
      {busy ? (
        <TreeSkeletonRows />
      ) : blank ? (
        <TreeEmpty query={query} empty={empty} slot={slots?.empty} className={classNames?.empty} />
      ) : (
        filtered.nodes.map((node, position) => (
          <TreeRow
            key={node.id}
            node={node}
            position={position}
            setSize={filtered.nodes.length}
            openSet={openSet}
            guides={guides}
            context={context}
          />
        ))
      )}
    </ul>
  );
}
