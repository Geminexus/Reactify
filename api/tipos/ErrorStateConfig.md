# ErrorStateConfig

O que o erro mostra, por cima do padrão do tipo da falha (`ErrorKind`). Cada
campo `undefined` (ou de fora) segue o padrão; `null` tira a parte.

```tsx
import type { ErrorStateConfig } from "@geminexus/reactify";
```

## Definição

```ts
interface ErrorStateConfig {
  /** Título; padrão, o do tipo ("Sem conexão", "Não foi possível carregar"). `null` tira. */
  title?: ReactNode;
  /** Por quê e o que fazer; vence o `detail` do servidor e a dica do tipo. `null` tira. */
  hint?: ReactNode;
  /** Ícone; padrão, o do tipo (dos `icons` do `KitProvider`). `null` tira. */
  icon?: ReactNode;
  /**
   * Troca o "Tentar de novo" (uma `ActionConfig` sem `id`); `null` tira a ação,
   * e a de `show: false` conta como ausente (o "Tentar de novo" volta).
   */
  action?: EmptyAction | null;
}
```

Tipos do kit citados: [EmptyAction](https://geminexus.github.io/Reactify/api/tipos/EmptyAction.md).

## Usado em

- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `error`

## Citado pelos tipos

[QueryStateProps](https://geminexus.github.io/Reactify/api/tipos/QueryStateProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ErrorStateConfig.json](https://geminexus.github.io/Reactify/api/types/ErrorStateConfig.json).
