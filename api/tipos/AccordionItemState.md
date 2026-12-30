# AccordionItemState

O que o conteúdo em função recebe para agir no próprio item.

```tsx
import type { AccordionItemState } from "@geminexus/reactify";
```

## Definição

```ts
interface AccordionItemState {
  /** Se o item está aberto. */
  open: boolean;
  /** Fecha o item (o botão "Concluir" de dentro do painel, por exemplo). */
  close: () => void;
  /** Abre ou fecha o item. */
  toggle: () => void;
}
```

## Usado em

- [AccordionItem](https://geminexus.github.io/Reactify/api/AccordionItem.md): `children`

## Citado pelos tipos

[AccordionItemConfig](https://geminexus.github.io/Reactify/api/tipos/AccordionItemConfig.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/AccordionItemState.json](https://geminexus.github.io/Reactify/api/types/AccordionItemState.json).
