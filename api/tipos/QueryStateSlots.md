# QueryStateSlots

Conteúdo de cada estado, por slot. `loading` troca o esqueleto (o
`renderDefault` dele é o esqueleto já resolvido de `skeleton`); `empty`, o
vazio (com `filtered`, a `config` já é a do vazio de busca); `error`, o erro
sem dado em tela (com dado, o aviso e o conteúdo ficam), com o tipo da falha em `kind`; `forbidden`, o 403 (vence o `error`).

```tsx
import type { QueryStateSlots } from "@geminexus/reactify";
```

## Definição

```ts
type QueryStateSlots = Slots<{
  loading: Record<string, never>;
  empty: { config: EmptyConfig; filtered: boolean };
  error: { error: unknown; detail?: string; refetch?: () => unknown; kind: ErrorKind };
  forbidden: { error: unknown };
}>;
```

Tipos do kit citados: [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [ErrorKind](https://geminexus.github.io/Reactify/api/tipos/ErrorKind.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Usado em

- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `slots`

## Citado pelos tipos

[QueryStateProps](https://geminexus.github.io/Reactify/api/tipos/QueryStateProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/QueryStateSlots.json](https://geminexus.github.io/Reactify/api/types/QueryStateSlots.json).
