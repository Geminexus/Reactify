# ChipClassState

O estado que a função de cada parte em `classNames` recebe, com os mesmos
nomes dos `data-*` da raiz (`chipStates`): marcado (`selected`),
bloqueado (`disabled`) e em andamento (`loading`). Fora do chip clicável,
`selected` e `disabled` são sempre `false`.

```tsx
import type { ChipClassState } from "@geminexus/reactify";
```

## Definição

```ts
interface ChipClassState {
  selected: boolean;
  disabled: boolean;
  loading: boolean;
}
```

## Usado em

- [Chip](https://geminexus.github.io/Reactify/api/Chip.md): `classNames`

## Citado pelos tipos

[ChipBaseProps](https://geminexus.github.io/Reactify/api/tipos/ChipBaseProps.md), [ChipGroupSlotProps](https://geminexus.github.io/Reactify/api/tipos/ChipGroupSlotProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ChipClassState.json](https://geminexus.github.io/Reactify/api/types/ChipClassState.json).
