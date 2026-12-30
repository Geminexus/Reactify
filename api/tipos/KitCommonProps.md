# KitCommonProps

As props que toda peça visível do kit aceita. O `hide` vale também como
padrão na chave do componente (`Button: { hide: "mobile" }`), com a
precedência das props de valor; não vale na `global`.

```tsx
import type { KitCommonProps } from "@geminexus/reactify";
```

## Definição

```ts
interface KitCommonProps {
  /**
   * Quando esconder a peça, só por CSS (segura na pré-renderização): `true`
   * sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima;
   * `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto
   * por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a
   * peça fica com o display dela. Num cartão ou diálogo com
   * `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver
   * `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera
   * `console.error` em dev e não esconde. É só visual: o campo escondido
   * segue validando no formulário; para tirá-lo, não o renderize.
   */
  hide?: HideValue;
}
```

Tipos do kit citados: [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md).

## Citado pelos tipos

[ActionBarProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarProps.md), [ActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuProps.md), [AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [AvatarProps](https://geminexus.github.io/Reactify/api/tipos/AvatarProps.md), [ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [ChipBaseProps](https://geminexus.github.io/Reactify/api/tipos/ChipBaseProps.md), [DrawerProps](https://geminexus.github.io/Reactify/api/tipos/DrawerProps.md), [EmptyStateProps](https://geminexus.github.io/Reactify/api/tipos/EmptyStateProps.md), [ListItemProps](https://geminexus.github.io/Reactify/api/tipos/ListItemProps.md), [NavListProps](https://geminexus.github.io/Reactify/api/tipos/NavListProps.md), [PaginationProps](https://geminexus.github.io/Reactify/api/tipos/PaginationProps.md), [PersonProps](https://geminexus.github.io/Reactify/api/tipos/PersonProps.md), [PresetBase](https://geminexus.github.io/Reactify/api/tipos/PresetBase.md), [ProgressProps](https://geminexus.github.io/Reactify/api/tipos/ProgressProps.md), [QueryStateProps](https://geminexus.github.io/Reactify/api/tipos/QueryStateProps.md), [SaveBarProps](https://geminexus.github.io/Reactify/api/tipos/SaveBarProps.md), [SkeletonProps](https://geminexus.github.io/Reactify/api/tipos/SkeletonProps.md), [StepperProps](https://geminexus.github.io/Reactify/api/tipos/StepperProps.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md), [TabsOwnProps](https://geminexus.github.io/Reactify/api/tipos/TabsOwnProps.md), [TruncatedTextProps](https://geminexus.github.io/Reactify/api/tipos/TruncatedTextProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/KitCommonProps.json](https://geminexus.github.io/Reactify/api/types/KitCommonProps.json).
