# TruncatedTextSlotProps

A subpeça do kit que o texto desenha, para o `slotProps`. Soma às props do
texto e vence os padrões do `Tooltip`.

```tsx
import type { TruncatedTextSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface TruncatedTextSlotProps {
  /** O balão com o texto inteiro: `align` e `className` (some à `classNames.tooltip`). */
  tooltip: {
    align?: "start" | "center" | "end";
    className?: string;
  };
}
```

## Usado em

- [TruncatedText](https://geminexus.github.io/Reactify/api/TruncatedText.md): `slotProps`

## Citado pelos tipos

[TruncatedTextProps](https://geminexus.github.io/Reactify/api/tipos/TruncatedTextProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/TruncatedTextSlotProps.json](https://geminexus.github.io/Reactify/api/types/TruncatedTextSlotProps.json).
