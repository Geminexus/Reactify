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

- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `slots`
- [Breadcrumbs](https://geminexus.github.io/Reactify/api/Breadcrumbs.md): `slots`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `slots`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `slots`
- [Markdown](https://geminexus.github.io/Reactify/api/Markdown.md): `slots`
- [Page](https://geminexus.github.io/Reactify/api/Page.md): `slots`
- [PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md): `slots`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `slots`
- [SaveBar](https://geminexus.github.io/Reactify/api/SaveBar.md): `slots`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `slots`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `slots`

## Citado pelos tipos

[CardProps](https://geminexus.github.io/Reactify/api/tipos/CardProps.md), [ConfirmationSlots](https://geminexus.github.io/Reactify/api/tipos/ConfirmationSlots.md), [QueryStateSlots](https://geminexus.github.io/Reactify/api/tipos/QueryStateSlots.md), [SaveBarProps](https://geminexus.github.io/Reactify/api/tipos/SaveBarProps.md), [StepperSlots](https://geminexus.github.io/Reactify/api/tipos/StepperSlots.md), [TableFiltersPanelSlots](https://geminexus.github.io/Reactify/api/tipos/TableFiltersPanelSlots.md), [TabsProps](https://geminexus.github.io/Reactify/api/tipos/TabsProps.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/Slots.json](https://geminexus.github.io/Reactify/api/types/Slots.json).
