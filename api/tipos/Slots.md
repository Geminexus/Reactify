# Slots

`M` mapeia cada parte às variáveis que o slot dela recebe. Nos padrões, o
nível mais específico que define a parte substitui os outros.

```tsx
import type { Slots } from "@geminexus/reactify";
```

## Definição

```ts
type Slots<M> = { [K in keyof M]?: Slot<M[K]>; };
```

Tipos do kit citados: [Slot](https://geminexus.github.io/Reactify/api/tipos/Slot.md).

## Usado em

- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `slots`
- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `slots`
- [AvatarGroup](https://geminexus.github.io/Reactify/api/AvatarGroup.md): `slots`
- [BarChart](https://geminexus.github.io/Reactify/api/BarChart.md): `slots`
- [Breadcrumbs](https://geminexus.github.io/Reactify/api/Breadcrumbs.md): `slots`
- [Button](https://geminexus.github.io/Reactify/api/Button.md): `slots`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `slots`
- [Carousel](https://geminexus.github.io/Reactify/api/Carousel.md): `slots`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `slots`
- [CommandPalette](https://geminexus.github.io/Reactify/api/CommandPalette.md): `slots`
- [CopyButton](https://geminexus.github.io/Reactify/api/CopyButton.md): `slots`
- [DescriptionList](https://geminexus.github.io/Reactify/api/DescriptionList.md): `slots`
- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `slots`
- [DonutChart](https://geminexus.github.io/Reactify/api/DonutChart.md): `slots`
- [ErrorPage](https://geminexus.github.io/Reactify/api/ErrorPage.md): `slots`
- [LineChart](https://geminexus.github.io/Reactify/api/LineChart.md): `slots`
- [Markdown](https://geminexus.github.io/Reactify/api/Markdown.md): `slots`
- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `slots`
- [Page](https://geminexus.github.io/Reactify/api/Page.md): `slots`
- [PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md): `slots`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `slots`
- [Popover](https://geminexus.github.io/Reactify/api/Popover.md): `slots`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `slots`
- [SaveBar](https://geminexus.github.io/Reactify/api/SaveBar.md): `slots`
- [ScrollRow](https://geminexus.github.io/Reactify/api/ScrollRow.md): `slots`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `slots`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `slots`
- [ThemeToggle](https://geminexus.github.io/Reactify/api/ThemeToggle.md): `slots`
- [Tour](https://geminexus.github.io/Reactify/api/Tour.md): `slots`
- [TreeView](https://geminexus.github.io/Reactify/api/TreeView.md): `slots`
- [UserMenu](https://geminexus.github.io/Reactify/api/UserMenu.md): `slots`

## Citado pelos tipos

[AlertProps](https://geminexus.github.io/Reactify/api/tipos/AlertProps.md), [ButtonOwnProps](https://geminexus.github.io/Reactify/api/tipos/ButtonOwnProps.md), [CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [ConfirmationSlots](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlots.md), [DataTableSlots](https://geminexus.github.io/Reactify/api/tipos/DataTableSlots.md), [DialogProps](https://geminexus.github.io/Reactify/api/tipos/DialogProps.md), [ListSlots](https://geminexus.github.io/Reactify/api/tipos/ListSlots.md), [PaginationProps](https://geminexus.github.io/Reactify/api/tipos/PaginationProps.md), [PopoverOwnProps](https://geminexus.github.io/Reactify/api/tipos/PopoverOwnProps.md), [QueryStateSlots](https://geminexus.github.io/Reactify/api/tipos/QueryStateSlots.md), [SaveBarProps](https://geminexus.github.io/Reactify/api/tipos/SaveBarProps.md), [ScrollIndexSlots](https://geminexus.github.io/Reactify/api/tipos/ScrollIndexSlots.md), [StepperSlots](https://geminexus.github.io/Reactify/api/tipos/StepperSlots.md), [TableFiltersPanelSlots](https://geminexus.github.io/Reactify/api/tipos/TableFiltersPanelSlots.md), [TableTextSlots](https://geminexus.github.io/Reactify/api/tipos/TableTextSlots.md), [TabsOwnProps](https://geminexus.github.io/Reactify/api/tipos/TabsOwnProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/Slots.json](https://geminexus.github.io/Reactify/api/types/Slots.json).
