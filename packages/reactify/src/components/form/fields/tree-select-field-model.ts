import { checkStateOf, type TreeNode } from "../../data/tree-view/tree-model";

// As contas do `TreeSelectField` sobre os nós da `TreeView`, sem React. Interno.

/** O valor guardado como lista de ids, nos dois modos; `undefined`, `null` e `""` são vazio. */
export function storedIds(value: unknown, multiple: boolean): string[] {
  if (multiple) return Array.isArray(value) ? value.map(String) : [];
  return value === undefined || value === null || value === "" ? [] : [String(value)];
}

/**
 * O que o gatilho mostra no `multiple`: os nós marcados mais altos, na ordem
 * da árvore. O pai com todas as folhas marcadas entra sozinho, no lugar dos
 * filhos; o pai em traço dá lugar aos filhos marcados dele. Vale com o valor
 * inteiro (pais e folhas) e com o de `leafOnly` (só folhas): a conta é pelas
 * folhas.
 */
export function collapsedSelection<T>(
  roots: readonly TreeNode<T>[],
  value: ReadonlySet<string>,
): TreeNode<T>[] {
  const chosen: TreeNode<T>[] = [];
  const walk = (nodes: readonly TreeNode<T>[]) => {
    for (const node of nodes) {
      const state = checkStateOf(node, value);
      if (state === true) chosen.push(node);
      else if (state === "mixed") walk(node.children);
    }
  };
  walk(roots);
  return chosen;
}

/** Os ancestrais dos nós dados, por id: o que precisa estar aberto para eles aparecerem. */
export function ancestorIds<T>(
  index: ReadonlyMap<string, TreeNode<T>>,
  ids: readonly string[],
): string[] {
  const open = new Set<string>();
  for (const id of ids) {
    for (let node = index.get(id)?.parent; node; node = node.parent) open.add(node.id);
  }
  return [...open];
}

/** Só as folhas de um valor do modo `checkbox`; o id que a árvore não conhece fica. */
export function leavesOnly<T>(
  index: ReadonlyMap<string, TreeNode<T>>,
  ids: readonly string[],
): string[] {
  return ids.filter((id) => {
    const node = index.get(id);
    return node === undefined || !node.expandable;
  });
}
