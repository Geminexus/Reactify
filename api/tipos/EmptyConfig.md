# EmptyConfig

O vazio de uma busca (`QueryState`, `List`, `DataTable`): o que falta, por
quê, a ação e a forma (`layout: "inline"` para uma linha apagada no lugar
do quadro).

```tsx
import type { EmptyConfig } from "@geminexus/reactify";
```

## Definição

```ts
type EmptyConfig = Pick<
  EmptyStateProps,
  "icon" | "title" | "description" | "action" | "layout"
>;
```

Tipos do kit citados: [EmptyStateProps](https://geminexus.github.io/Reactify/api/tipos/EmptyStateProps.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `empty`, `emptyFiltered`
- [List](https://geminexus.github.io/Reactify/api/List.md): `empty`
- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `empty`, `emptyFiltered`, `slots.empty`

## Citado pelos tipos

[QueryStateProps](https://geminexus.github.io/Reactify/api/tipos/QueryStateProps.md), [QueryStateSlots](https://geminexus.github.io/Reactify/api/tipos/QueryStateSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/EmptyConfig.json](https://geminexus.github.io/Reactify/api/types/EmptyConfig.json).
