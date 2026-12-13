# MarkdownSlotProps

A subpeça do kit que o `Markdown` desenha, para o `slotProps`. Soma às
`classNames` e aos padrões do `CodeBlock` (`KitDefaults`).

```tsx
import type { MarkdownSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface MarkdownSlotProps {
  /**
   * O `CodeBlock` do bloco cercado: `theme`, `className` e `classNames` (as
   * partes do `CodeBlock`). O `className` soma ao de `classNames.codeBlock`.
   */
  codeBlock: {
    theme?: CodeTheme;
    className?: string;
    classNames?: ClassNames<CodeBlockPart>;
  };
}
```

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [CodeBlockPart](https://geminexus.github.io/Reactify/api/tipos/CodeBlockPart.md), [CodeTheme](https://geminexus.github.io/Reactify/api/tipos/CodeTheme.md).

## Usado em

- [Markdown](https://geminexus.github.io/Reactify/api/Markdown.md): `slotProps`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/MarkdownSlotProps.json](https://geminexus.github.io/Reactify/api/types/MarkdownSlotProps.json).
