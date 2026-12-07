# MarkdownSlotVars

Variáveis de cada slot: as props que o react-markdown entrega ao elemento,
sem `node`. Uma chave por `MarkdownPart`.

```tsx
import type { MarkdownSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface MarkdownSlotVars {
  h1: ChildrenVars;
  h2: ChildrenVars;
  h3: ChildrenVars;
  h4: ChildrenVars;
  h5: ChildrenVars;
  h6: ChildrenVars;
  /**
   * `task`: o parágrafo é a cabeça de um item de tarefa em lista solta e
   * contém a caixa. Nesse caso chame `renderDefault()`: é ele que vira o
   * `<label>` que dá à caixa o texto do item como nome acessível.
   */
  p: ChildrenVars & { task: boolean };
  ul: ChildrenVars;
  ol: ChildrenVars;
  /**
   * `task`: o item é de uma lista de tarefas. Nesse caso chame
   * `renderDefault()` (embrulhado, se quiser): é ele que monta o `<label>` com
   * só o texto do próprio item, o nome acessível da caixa.
   */
  li: ChildrenVars & { task: boolean };
  a: { href?: string; children: ReactNode };
  strong: ChildrenVars;
  /** Ênfase (`*texto*`). */
  em: ChildrenVars;
  /** Riscado do GFM (`~~texto~~`). */
  del: ChildrenVars;
  blockquote: ChildrenVars;
  hr: Record<string, never>;
  code: ChildrenVars;
  codeBlock: { code: string; language?: string };
  table: ChildrenVars;
  thead: ChildrenVars;
  tr: ChildrenVars;
  th: ChildrenVars & { style?: CSSProperties };
  td: ChildrenVars & { style?: CSSProperties };
  /** `allowed`: a origem passa pela regra de imagens (`allowedImageOrigins`). */
  img: { src: string; alt: string; allowed: boolean };
  taskCheckbox: { checked: boolean };
}
```

Tipos do kit citados: [ChildrenVars](https://geminexus.github.io/Reactify/api/tipos/ChildrenVars.md).

## Usado em

- [Markdown](https://geminexus.github.io/Reactify/api/Markdown.md): `slots`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/MarkdownSlotVars.json](https://geminexus.github.io/Reactify/api/types/MarkdownSlotVars.json).
