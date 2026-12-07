# EmptyConfig

O que um estado vazio mostra: o que falta, por quê, e a ação que resolve.

```tsx
import type { EmptyConfig } from "@geminexus/reactify";
```

## Definição

```ts
interface EmptyConfig {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: EmptyAction;
}
```

Tipos do kit citados: [EmptyAction](https://geminexus.github.io/Reactify/api/tipos/EmptyAction.md).

## Usado em

- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `empty`, `emptyFiltered`
- [List](https://geminexus.github.io/Reactify/api/List.md): `empty`
- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `empty`, `slots.empty`

## Citado pelos tipos

[QueryStateSlots](https://geminexus.github.io/Reactify/api/tipos/QueryStateSlots.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/EmptyConfig.json](https://geminexus.github.io/Reactify/api/types/EmptyConfig.json).
