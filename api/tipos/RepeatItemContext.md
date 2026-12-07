# RepeatItemContext

O item e a posição dele (de 0), o que o título e as ações do item recebem.

```tsx
import type { RepeatItemContext } from "@geminexus/reactify";
```

## Definição

```ts
interface RepeatItemContext<T> {
  /** Posição do item na lista, de 0. */
  index: number;
  /** Os valores atuais do item (acompanham a digitação). */
  item: T;
}
```

## Citado pelos tipos

[RepeatItemActions](https://geminexus.github.io/Reactify/api/tipos/RepeatItemActions.md), [RepeatOf](https://geminexus.github.io/Reactify/api/tipos/RepeatOf.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/RepeatItemContext.json](https://geminexus.github.io/Reactify/api/types/RepeatItemContext.json).
