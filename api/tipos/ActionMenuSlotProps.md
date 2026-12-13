# ActionMenuSlotProps

As subpeças do kit que o menu desenha, para o `slotProps`.

```tsx
import type { ActionMenuSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ActionMenuSlotProps {
  /**
   * A caixa do menu aberto: lado (`side`, padrão `bottom`) e alinhamento
   * (`align`, padrão `end`) em relação ao ativador. Classes vão em
   * `classNames.popup`.
   */
  popup: Pick<ComponentProps<typeof DropdownMenuContent>, "side" | "align">;
}
```

## Usado em

- [ActionMenu](https://geminexus.github.io/Reactify/api/ActionMenu.md): `slotProps`

## Citado pelos tipos

[ActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ActionMenuSlotProps.json](https://geminexus.github.io/Reactify/api/types/ActionMenuSlotProps.json).
