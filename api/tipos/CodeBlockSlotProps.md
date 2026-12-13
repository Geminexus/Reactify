# CodeBlockSlotProps

A subpeça do kit que o bloco desenha, para o `slotProps`.

```tsx
import type { CodeBlockSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface CodeBlockSlotProps {
  /**
   * O botão de copiar: `variant` e `onClick` (roda antes de copiar, para o app
   * registrar o uso). O `className` fica em `classNames.copy`.
   */
  copy: {
    variant?: ComponentProps<typeof Button>["variant"];
    onClick?: ComponentProps<typeof Button>["onClick"];
  };
}
```

## Usado em

- [CodeBlock](https://geminexus.github.io/Reactify/api/CodeBlock.md): `slotProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/CodeBlockSlotProps.json](https://geminexus.github.io/Reactify/api/types/CodeBlockSlotProps.json).
