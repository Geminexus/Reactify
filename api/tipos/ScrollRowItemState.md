# ScrollRowItemState

O estado de um item, para o conteúdo em função (regra 6).

```tsx
import type { ScrollRowItemState } from "@geminexus/reactify";
```

## Definição

```ts
interface ScrollRowItemState {
  value: string | undefined;
  selected: boolean;
  /** O motivo (`string`) ou `true`, para o controle de dentro mostrar. */
  disabled: boolean | string;
  /** Marca este item (sem efeito se desabilitado ou já marcado). */
  select: () => void;
  /** Traz este item à vista; `"center"` o centraliza. */
  reveal: (align?: "nearest" | "center") => void;
}
```

## Usado em

- [ScrollRowItem](https://geminexus.github.io/Reactify/api/ScrollRowItem.md): `children`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ScrollRowItemState.json](https://geminexus.github.io/Reactify/api/types/ScrollRowItemState.json).
