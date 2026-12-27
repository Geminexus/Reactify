import type { ReactNode } from "react";

/** Um nó da árvore já resolvido: o item do app e o que a peça lê dele. */
export interface TreeNode<T> {
  id: string;
  item: T;
  /** Profundidade, de 1 (raiz). */
  level: number;
  parent: TreeNode<T> | null;
  children: TreeNode<T>[];
  label: ReactNode;
  /** O texto do rótulo: busca, digitar para achar e o texto cortado. */
  text: string;
  /** Tem filhos, ou pode tê-los sob demanda (`needsLoad`). */
  expandable: boolean;
  /** Os filhos ainda não vieram: abrir chama o `loadChildren`. */
  needsLoad: boolean;
  disabled: boolean;
  /** O motivo do desabilitado, quando veio em texto. */
  reason: string | undefined;
  href: string | undefined;
}

/** Como a árvore lê um item do app. */
export interface TreeAccessors<T> {
  id: (item: T) => string;
  label: (item: T) => ReactNode;
  text: (item: T) => string | undefined;
  children: (item: T) => readonly T[] | undefined;
  hasChildren: (item: T) => boolean;
  disabled: (item: T) => boolean | string | undefined;
  href: (item: T) => string | undefined;
}

/**
 * Monta os nós a partir dos itens. `loaded` traz os filhos que chegaram sob
 * demanda, por id: vencem os do item. `lazy` diz se a árvore sabe buscar
 * filhos (sem isso, `hasChildren` sem filhos não abre nada).
 */
export function buildTree<T>(
  items: readonly T[],
  read: TreeAccessors<T>,
  loaded: ReadonlyMap<string, readonly T[]>,
  lazy: boolean,
): TreeNode<T>[] {
  const build = (list: readonly T[], parent: TreeNode<T> | null, level: number): TreeNode<T>[] =>
    list.map((item) => {
      const id = read.id(item);
      const label = read.label(item);
      const own = loaded.get(id) ?? read.children(item) ?? [];
      const needsLoad = lazy && own.length === 0 && !loaded.has(id) && read.hasChildren(item);
      const disabled = read.disabled(item);
      const node: TreeNode<T> = {
        id,
        item,
        level,
        parent,
        children: [],
        label,
        text: read.text(item) ?? (typeof label === "string" ? label : ""),
        expandable: own.length > 0 || needsLoad,
        needsLoad,
        disabled: Boolean(disabled),
        reason: typeof disabled === "string" && disabled !== "" ? disabled : undefined,
        href: read.href(item),
      };
      node.children = build(own, node, level + 1);
      return node;
    });
  return build(items, null, 1);
}

/** Todos os nós, em profundidade, na ordem da tela com tudo aberto. */
export function allNodes<T>(nodes: readonly TreeNode<T>[]): TreeNode<T>[] {
  return nodes.flatMap((node) => [node, ...allNodes(node.children)]);
}

/** Os nós à vista: os filhos de um nó fechado ficam de fora. */
export function visibleNodes<T>(
  nodes: readonly TreeNode<T>[],
  expanded: ReadonlySet<string>,
): TreeNode<T>[] {
  return nodes.flatMap((node) => [
    node,
    ...(expanded.has(node.id) ? visibleNodes(node.children, expanded) : []),
  ]);
}

/** Texto sem caixa nem acento, para a busca e o digitar para achar. */
export function foldText(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/**
 * A árvore filtrada pela busca: fica o nó que casa (com os filhos dele, para
 * a pessoa seguir descendo) e os ancestrais de quem casa. Devolve também os
 * ids que a busca abre: os ancestrais de cada achado.
 */
export function filterTree<T>(
  nodes: readonly TreeNode<T>[],
  query: string,
): { nodes: TreeNode<T>[]; opened: Set<string> } {
  const needle = foldText(query.trim());
  const opened = new Set<string>();
  if (needle === "") return { nodes: [...nodes], opened };
  const keep = (list: readonly TreeNode<T>[]): TreeNode<T>[] =>
    list.flatMap((node) => {
      if (foldText(node.text).includes(needle)) return [node];
      const children = keep(node.children);
      if (children.length === 0) return [];
      opened.add(node.id);
      return [{ ...node, children }];
    });
  return { nodes: keep(nodes), opened };
}

/** O estado da caixa de um nó no modo `checkbox`. */
export type CheckState = boolean | "mixed";

/** As folhas habilitadas abaixo do nó (ele mesmo, se for folha). */
function enabledLeaves<T>(node: TreeNode<T>): TreeNode<T>[] {
  if (node.disabled) return [];
  if (node.children.length === 0) return [node];
  return node.children.flatMap(enabledLeaves);
}

/**
 * O estado da caixa: a folha está marcada se o id está no valor; o pai está
 * marcado quando todas as folhas habilitadas abaixo dele estão, e `mixed`
 * quando só parte delas. Pai sem folha habilitada (filhos por vir, todos
 * desabilitados) vale pelo próprio id.
 */
export function checkStateOf<T>(node: TreeNode<T>, value: ReadonlySet<string>): CheckState {
  const leaves = node.children.length === 0 ? [] : enabledLeaves(node);
  if (leaves.length === 0) return value.has(node.id);
  const checked = leaves.filter((leaf) => value.has(leaf.id)).length;
  if (checked === 0) return false;
  return checked === leaves.length ? true : "mixed";
}

/**
 * O valor depois de alternar a caixa de um nó: marca ou desmarca o nó e tudo
 * o que está abaixo dele (menos o desabilitado), e acerta os ancestrais: o
 * pai entra no valor quando todas as folhas dele estão marcadas e sai quando
 * alguma não está. O valor traz pais e folhas, na ordem da árvore.
 */
export function toggleChecked<T>(
  roots: readonly TreeNode<T>[],
  node: TreeNode<T>,
  value: ReadonlySet<string>,
): string[] {
  const next = new Set(value);
  const check = checkStateOf(node, value) !== true;
  const below = allNodes([node]).filter((each) => !each.disabled);
  for (const each of below) {
    if (check) next.add(each.id);
    else next.delete(each.id);
  }
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (checkStateOf(parent, next) === true) next.add(parent.id);
    else next.delete(parent.id);
  }
  // Na ordem da árvore; o id que a árvore ainda não conhece (filho que não
  // chegou) segue no valor, no fim.
  const known = allNodes(roots).map((each) => each.id);
  const inTree = new Set(known);
  return [...known.filter((id) => next.has(id)), ...[...next].filter((id) => !inTree.has(id))];
}
