# AccordionItemConfig

Um item do acordeão: o cabeçalho que se clica e o conteúdo que abre.

```tsx
import type { AccordionItemConfig } from "@geminexus/reactify";
```

## Definição

```ts
interface AccordionItemConfig {
  /** Chave estável do item: é o que `value` e `defaultValue` guardam. */
  id: string;
  /** O título, sempre à vista. */
  title: ReactNode;
  /** Linha de apoio abaixo do título, também sempre à vista. */
  description?: ReactNode | undefined;
  /** Ícone antes do título. */
  prependIcon?: ReactNode | undefined;
  /**
   * Conteúdo depois do título, antes da seta (um `Chip` de status, uma
   * contagem). Fica dentro do botão do cabeçalho: não ponha nada clicável.
   */
  append?: ReactNode | undefined;
  /** Não abre nem fecha. */
  disabled?: boolean | undefined;
  /**
   * O conteúdo do painel. Em função, recebe `{ open, close, toggle }` para
   * agir no item de dentro dele.
   */
  content: ReactNode | ((state: AccordionItemState) => ReactNode);
  /** Classes do item (a raiz dele), só nesta instância. */
  className?: string | undefined;
}
```

Tipos do kit citados: [AccordionItemState](https://geminexus.github.io/Reactify/api/tipos/AccordionItemState.md).

## Usado em

- [Accordion](https://geminexus.github.io/Reactify/api/Accordion.md): `items`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AccordionItemConfig.json](https://geminexus.github.io/Reactify/api/types/AccordionItemConfig.json).
