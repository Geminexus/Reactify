# PageSlotProps

As subpeças do kit que a Page desenha, para o `slotProps`. Somam às do kit e
vencem os padrões da `ActionBar`.

```tsx
import type { PageSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface PageSlotProps {
  /**
   * A barra de ações do cabeçalho (`actions` e `primaryAction`): `variant`,
   * `overflowBelow`, `className`, `classNames`, `itemProps` e `slotProps`.
   */
  actionBar: Pick<
    ActionBarProps,
    "variant" | "overflowBelow" | "className" | "classNames" | "itemProps" | "slotProps"
  >;
}
```

Tipos do kit citados: [ActionBarProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarProps.md).

## Usado em

- [Page](https://geminexus.github.io/Reactify/api/Page.md): `slotProps`
- [PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md): `slotProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PageSlotProps.json](https://geminexus.github.io/Reactify/api/types/PageSlotProps.json).
