# PopoverHeaderSlot

O que o `slots.header` recebe: o `title` e a `description` dados e as peças
do kit prontas, para reaproveitar uma delas no desenho próprio.

```tsx
import type { PopoverHeaderSlot } from "@geminexus/reactify";
```

## Definição

```ts
interface PopoverHeaderSlot {
  title: ReactNode;
  description: ReactNode;
  /**
   * O título do kit (o elemento do `headingLevel`, que dá nome ao painel);
   * nada sem `title`. Chame-o no próprio slot, não num componente filho: o
   * kit sabe que o título foi desenhado (e que ele dá o nome) na hora da
   * chamada. Slot que não o desenha passa o nome pelo `label` (sem ele,
   * avisa em dev).
   */
  renderTitle: () => ReactNode;
  /** A descrição do kit, ligada como descrição acessível; nada sem `description`. */
  renderDescription: () => ReactNode;
}
```

## Usado em

- [Popover](https://geminexus.github.io/Reactify/api/Popover.md): `slots`, `slots.header`

## Citado pelos tipos

[PopoverOwnProps](https://geminexus.github.io/Reactify/api/tipos/PopoverOwnProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PopoverHeaderSlot.json](https://geminexus.github.io/Reactify/api/types/PopoverHeaderSlot.json).
