# QueryStateSlots

Conteúdo de cada estado, por slot. `loading` troca o esqueleto (o
`renderDefault` dele é o esqueleto já resolvido de `skeleton`); `empty`, o
vazio; `error`, o erro sem dado em tela (com dado, o aviso e o conteúdo
ficam); `forbidden`, o 403.

```tsx
import type { QueryStateSlots } from "@geminexus/reactify";
```

## Definição

```ts
type QueryStateSlots = Slots<{
  loading: Record<string, never>;
  empty: { config: EmptyConfig };
  error: { error: unknown; detail?: string; refetch?: () => unknown };
  forbidden: { error: unknown };
}>;
```

Tipos do kit citados: [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Usado em

- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `slots`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/QueryStateSlots.json](https://geminexus.github.io/Reactify/api/types/QueryStateSlots.json).
