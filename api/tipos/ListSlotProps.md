# ListSlotProps

As subpeças do kit que a List desenha, para o `slotProps`.

```tsx
import type { ListSlotProps } from "@geminexus/reactify";
```

## Definição

```ts
interface ListSlotProps {
  /** O estado de carregando, vazio e erro: esqueleto próprio e conteúdo de cada estado. */
  queryState: Pick<
    QueryStateProps<unknown>,
    "skeleton" | "slots" | "error" | "errorMessage" | "className" | "classNames"
  >;
  /** O menu de ações de cada item (a config `actions`). */
  actionMenu: ListItemActionMenuProps;
  /**
   * A área do fim da rolagem infinita (a parte `end`): atributos, eventos,
   * `className` e `style`. O kit vence no `data-slot` e nos `data-*` de estado.
   */
  end: Omit<ComponentPropsWithoutRef<"div">, "children">;
}
```

Tipos do kit citados: [ListItemActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ListItemActionMenuProps.md), [QueryStateProps](https://geminexus.github.io/Reactify/api/tipos/QueryStateProps.md).

## Usado em

- [List](https://geminexus.github.io/Reactify/api/List.md): `slotProps`

## Citado pelos tipos

[DataTableSlotProps](https://geminexus.github.io/Reactify/api/tipos/DataTableSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ListSlotProps.json](https://geminexus.github.io/Reactify/api/types/ListSlotProps.json).
