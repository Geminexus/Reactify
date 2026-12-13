# DialogHeaderSlot

O que o `slots.header` recebe: o `title` e a `description` dados e as peças
do kit prontas, para reaproveitar uma delas no desenho próprio.

```tsx
import type { DialogHeaderSlot } from "@geminexus/reactify";
```

## Definição

```ts
interface DialogHeaderSlot {
  title: ReactNode;
  description: ReactNode;
  /**
   * O título do kit: o elemento do `headingLevel`, com o id que dá nome ao
   * diálogo (e à região do corpo que rola). Desenhe-o no slot, ou o diálogo
   * fica sem nome acessível (avisa em dev).
   */
  renderTitle: () => ReactNode;
  /** A descrição do kit, ligada como descrição acessível; nada sem `description`. */
  renderDescription: () => ReactNode;
}
```

## Usado em

- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `slots`, `slots.header`

## Citado pelos tipos

[DialogProps](https://geminexus.github.io/Reactify/api/tipos/DialogProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/DialogHeaderSlot.json](https://geminexus.github.io/Reactify/api/types/DialogHeaderSlot.json).
