# TreeViewItemState

O estado de um nó, para o `renderItem` e os `item…` em função.

```tsx
import type { TreeViewItemState } from "@geminexus/reactify";
```

## Definição

```ts
interface TreeViewItemState {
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
```

## Usado em

- [TreeView](https://geminexus.github.io/Reactify/api/TreeView.md): `itemIcon`, `itemMeta`, `renderItem`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TreeViewItemState.json](https://geminexus.github.io/Reactify/api/types/TreeViewItemState.json).
