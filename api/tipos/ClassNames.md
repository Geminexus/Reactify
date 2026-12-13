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
- [Avatar](https://geminexus.github.io/Reactify/api/Avatar.md): `classNames`
- [AvatarGroup](https://geminexus.github.io/Reactify/api/AvatarGroup.md): `classNames`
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
- [DescriptionList](https://geminexus.github.io/Reactify/api/DescriptionList.md): `classNames`
- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `classNames`
- [EmptyState](https://geminexus.github.io/Reactify/api/EmptyState.md): `classNames`
- [ExpandableText](https://geminexus.github.io/Reactify/api/ExpandableText.md): `classNames`
- [FormBuilder](https://geminexus.github.io/Reactify/api/FormBuilder.md): `classNames`
- [FormDialog](https://geminexus.github.io/Reactify/api/FormDialog.md): `classNames`, `formClassNames`
- [FormSections](https://geminexus.github.io/Reactify/api/FormSections.md): `classNames`
- [Highlight](https://geminexus.github.io/Reactify/api/Highlight.md): `classNames`
- [Image](https://geminexus.github.io/Reactify/api/Image.md): `classNames`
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
- [SheetContent (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `classNames`
- [Slider (primitivo)](https://geminexus.github.io/Reactify/primitivos/entradas.md): `classNames`
- [TooltipContent (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `classNames`
- [Progress](https://geminexus.github.io/Reactify/api/Progress.md): `classNames`
- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `classNames`
- [SaveBar](https://geminexus.github.io/Reactify/api/SaveBar.md): `classNames`
- [ScrollIndex](https://geminexus.github.io/Reactify/api/ScrollIndex.md): `classNames`
- [ScrollRow](https://geminexus.github.io/Reactify/api/ScrollRow.md): `classNames`
- [Skeleton](https://geminexus.github.io/Reactify/api/Skeleton.md): `classNames`
- [SplitLayout](https://geminexus.github.io/Reactify/api/SplitLayout.md): `classNames`
- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `classNames`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `classNames`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `classNames`
- [Tooltip](https://geminexus.github.io/Reactify/api/Tooltip.md): `classNames`
- [TruncatedText](https://geminexus.github.io/Reactify/api/TruncatedText.md): `classNames`

## Citado pelos tipos

[ActionBarProps](https://geminexus.github.io/Reactify/api/tipos/ActionBarProps.md), [ActionMenuProps](https://geminexus.github.io/Reactify/api/tipos/ActionMenuProps.md), [AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [CardSlotProps](https://geminexus.github.io/Reactify/api/tipos/CardSlotProps.md), [ChipBaseProps](https://geminexus.github.io/Reactify/api/tipos/ChipBaseProps.md), [ChipGroupSlotProps](https://geminexus.github.io/Reactify/api/tipos/ChipGroupSlotProps.md), [ConfirmationOwnProps](https://geminexus.github.io/Reactify/api/tipos/ConfirmationOwnProps.md), [DialogProps](https://geminexus.github.io/Reactify/api/tipos/DialogProps.md), [DrawerClassNames](https://geminexus.github.io/Reactify/api/tipos/DrawerClassNames.md), [EmptyStateProps](https://geminexus.github.io/Reactify/api/tipos/EmptyStateProps.md), [FieldBase](https://geminexus.github.io/Reactify/api/tipos/FieldBase.md), [ListItemProps](https://geminexus.github.io/Reactify/api/tipos/ListItemProps.md), [MarkdownSlotProps](https://geminexus.github.io/Reactify/api/tipos/MarkdownSlotProps.md), [PaginationProps](https://geminexus.github.io/Reactify/api/tipos/PaginationProps.md), [PopoverOwnProps](https://geminexus.github.io/Reactify/api/tipos/PopoverOwnProps.md), [PresetBase](https://geminexus.github.io/Reactify/api/tipos/PresetBase.md), [ProgressProps](https://geminexus.github.io/Reactify/api/tipos/ProgressProps.md), [QueryStateProps](https://geminexus.github.io/Reactify/api/tipos/QueryStateProps.md), [SaveBarProps](https://geminexus.github.io/Reactify/api/tipos/SaveBarProps.md), [SkeletonProps](https://geminexus.github.io/Reactify/api/tipos/SkeletonProps.md), [StepperProps](https://geminexus.github.io/Reactify/api/tipos/StepperProps.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md), [TabsOwnProps](https://geminexus.github.io/Reactify/api/tipos/TabsOwnProps.md), [TooltipOwnProps](https://geminexus.github.io/Reactify/api/tipos/TooltipOwnProps.md), [TruncatedTextProps](https://geminexus.github.io/Reactify/api/tipos/TruncatedTextProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/ClassNames.json](https://geminexus.github.io/Reactify/api/types/ClassNames.json).
