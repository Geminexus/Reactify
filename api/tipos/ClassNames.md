# ClassNames

Classes por parte interna de um componente (`classNames`). `P` é a união
das partes, derivada do `xParts` `as const` que o componente exporta: parte
desconhecida não compila. A raiz não é parte; ela é o `className`.

`S` é o estado que a peça passa às classes (`{ loading, disabled }`): com
ele, cada parte aceita também uma função do estado (`ClassNameValue<S>`);
sem ele, só string.

Nos padrões (`KitProvider.defaults` e `KitDefaults`), as classes de cada
nível somam pelo `cn` do kit, de fora para dentro e por último a instância;
no conflito, vence a mais interna. String e função se misturam entre os
níveis: cada função é avaliada com o estado, e a que devolve `undefined` não
apaga as classes dos outros níveis.

```tsx
import type { ClassNames } from "@geminexus/reactify";
```

## Definição

```ts
type ClassNames<P extends string, S = never> = Partial<
  Record<P, [S] extends [never] ? string : ClassNameValue<S>>
>;
```

Tipos do kit citados: [ClassNameValue](https://geminexus.github.io/Reactify/api/tipos/ClassNameValue.md).

## Usado em

- [ActionBar](https://geminexus.github.io/Reactify/api/ActionBar.md): `classNames`
- [ActionMenu](https://geminexus.github.io/Reactify/api/ActionMenu.md): `classNames`
- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `classNames`
- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `classNames`
- [AppShell](https://geminexus.github.io/Reactify/api/AppShell.md): `classNames`
- [BottomNav](https://geminexus.github.io/Reactify/api/BottomNav.md): `classNames`
- [Breadcrumbs](https://geminexus.github.io/Reactify/api/Breadcrumbs.md): `classNames`
- [Button](https://geminexus.github.io/Reactify/api/Button.md): `classNames`
- [ButtonToggle](https://geminexus.github.io/Reactify/api/ButtonToggle.md): `classNames`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `classNames`
- [Chip](https://geminexus.github.io/Reactify/api/Chip.md): `classNames`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `classNames`
- [CodeBlock](https://geminexus.github.io/Reactify/api/CodeBlock.md): `classNames`
- [CommandPalette](https://geminexus.github.io/Reactify/api/CommandPalette.md): `classNames`
- [Confirmation](https://geminexus.github.io/Reactify/api/Confirmation.md): `classNames`
- [ContextMenu](https://geminexus.github.io/Reactify/api/ContextMenu.md): `classNames`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `classNames`
- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `classNames`
- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `classNames`
- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `classNames`, `formClassNames`
- [FormSections](https://geminexus.github.io/Reactify/api/FormSections.md): `classNames`
- [List](https://geminexus.github.io/Reactify/api/List.md): `classNames`
- [ListItem](https://geminexus.github.io/Reactify/api/ListItem.md): `classNames`
- [Markdown](https://geminexus.github.io/Reactify/api/Markdown.md): `classNames`
- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `classNames`
- [NavList](https://geminexus.github.io/Reactify/api/NavList.md): `classNames`
- [Page](https://geminexus.github.io/Reactify/api/Page.md): `classNames`
- [PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md): `classNames`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `classNames`
- [Popover](https://geminexus.github.io/Reactify/api/Popover.md): `classNames`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `classNames`
- [DialogContent (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `classNames`
- [DrawerContent (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `classNames`
- [Slider (primitivo)](https://geminexus.github.io/Reactify/primitivos/entradas.md): `classNames`
- [TooltipContent (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `classNames`
- [Progress](https://geminexus.github.io/Reactify/api/Progress.md): `classNames`
- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `classNames`
- [SaveBar](https://geminexus.github.io/Reactify/api/SaveBar.md): `classNames`
- [Skeleton](https://geminexus.github.io/Reactify/api/Skeleton.md): `classNames`
- [SplitLayout](https://geminexus.github.io/Reactify/api/SplitLayout.md): `classNames`
- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `classNames`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `classNames`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `classNames`
- [Tooltip](https://geminexus.github.io/Reactify/api/Tooltip.md): `classNames`
- [TruncatedText](https://geminexus.github.io/Reactify/api/TruncatedText.md): `classNames`

## Citado pelos tipos

[AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [ConfirmationProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationProps.md), [DrawerClassNames](https://geminexus.github.io/Reactify/api/tipos/DrawerClassNames.md), [FieldBase](https://geminexus.github.io/Reactify/api/tipos/FieldBase.md), [PresetBase](https://geminexus.github.io/Reactify/api/tipos/PresetBase.md), [SaveBarProps](https://geminexus.github.io/Reactify/api/tipos/SaveBarProps.md), [SkeletonProps](https://geminexus.github.io/Reactify/api/tipos/SkeletonProps.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md), [TabsProps](https://geminexus.github.io/Reactify/api/tipos/TabsProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ClassNames.json](https://geminexus.github.io/Reactify/api/types/ClassNames.json).
