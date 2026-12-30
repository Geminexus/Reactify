# SlotRender

Slot em forma de função: recebe as variáveis da parte e `renderDefault`,
que desenha o conteúdo padrão (para embrulhá-lo em vez de trocá-lo).

```tsx
import type { SlotRender } from "@geminexus/reactify";
```

## Definição

```ts
type SlotRender<V> = (vars: V, renderDefault: () => ReactNode) => ReactNode;
```

## Usado em

- [Alert](https://geminexus.github.io/Reactify/api/Alert.md): `slots.icon`, `slots.title`, `slots.close`
- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `slots.menuButton`
- [AvatarGroup](https://geminexus.github.io/Reactify/api/AvatarGroup.md): `slots.more`
- [BarChart](https://geminexus.github.io/Reactify/api/BarChart.md): `slots.tooltip`, `slots.legend`
- [Breadcrumbs](https://geminexus.github.io/Reactify/api/Breadcrumbs.md): `slots.level`, `slots.separator`
- [Button](https://geminexus.github.io/Reactify/api/Button.md): `slots.feedbackEffect`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `slots.media`, `slots.header`, `slots.title`, `slots.body`, `slots.actions`
- [Carousel](https://geminexus.github.io/Reactify/api/Carousel.md): `slots.arrow`, `slots.indicators`
- [ChipGroup](https://geminexus.github.io/Reactify/api/ChipGroup.md): `slots.chip`
- [CommandPalette](https://geminexus.github.io/Reactify/api/CommandPalette.md): `slots.empty`, `slots.footer`, `slots.item`
- [Confirmation](https://geminexus.github.io/Reactify/api/Confirmation.md): `slots.title`, `slots.error`, `slots.description`, `slots.confirm`, `slots.cancel`, `slots.confirmIcon`
- [CopyButton](https://geminexus.github.io/Reactify/api/CopyButton.md): `slots.feedbackEffect`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `slots.summary`, `slots.pageInfo`, `slots.headerCell`, `slots.end`
- [DescriptionList](https://geminexus.github.io/Reactify/api/DescriptionList.md): `slots.label`, `slots.value`
- [Dialog](https://geminexus.github.io/Reactify/api/Dialog.md): `slots.header`
- [DonutChart](https://geminexus.github.io/Reactify/api/DonutChart.md): `slots.tooltip`, `slots.legend`, `slots.center`
- [ErrorPage](https://geminexus.github.io/Reactify/api/ErrorPage.md): `slots.media`, `slots.code`, `slots.icon`, `slots.actions`
- [LineChart](https://geminexus.github.io/Reactify/api/LineChart.md): `slots.tooltip`, `slots.legend`
- [List](https://geminexus.github.io/Reactify/api/List.md): `slots.end`
- [Markdown](https://geminexus.github.io/Reactify/api/Markdown.md): `slots.h1`, `slots.h2`, `slots.h3`, `slots.h4`, `slots.h5`, `slots.h6`, `slots.p`, `slots.ul`, `slots.ol`, `slots.li`, `slots.a`, `slots.strong`, `slots.em`, `slots.del`, `slots.blockquote`, `slots.hr`, `slots.code`, `slots.codeBlock`, `slots.table`, `slots.thead`, `slots.tr`, `slots.th`, `slots.td`, `slots.img`, `slots.taskCheckbox`
- [Metric](https://geminexus.github.io/Reactify/api/Metric.md): `slots.value`, `slots.trend`
- [Page](https://geminexus.github.io/Reactify/api/Page.md): `slots.title`, `slots.description`, `slots.actions`, `slots.header`
- [PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md): `slots.title`, `slots.description`, `slots.actions`, `slots.header`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `slots.summary`
- [Popover](https://geminexus.github.io/Reactify/api/Popover.md): `slots.header`
- [AlertDialogAction (primitivo)](https://geminexus.github.io/Reactify/primitivos/sobreposicao.md): `slots.feedbackEffect`
- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `slots.loading`, `slots.empty`, `slots.error`, `slots.forbidden`
- [SaveBar](https://geminexus.github.io/Reactify/api/SaveBar.md): `slots.indicator`, `slots.text`, `slots.discard`, `slots.save`
- [ScrollIndex](https://geminexus.github.io/Reactify/api/ScrollIndex.md): `slots.chip`, `slots.item`
- [ScrollRow](https://geminexus.github.io/Reactify/api/ScrollRow.md): `slots.scrollButton`
- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `slots.indicator`, `slots.content`, `slots.step`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `slots.button`, `slots.panel`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `slots.tab`, `slots.end`
- [ThemeToggle](https://geminexus.github.io/Reactify/api/ThemeToggle.md): `slots.feedbackEffect`
- [Tour](https://geminexus.github.io/Reactify/api/Tour.md): `slots.card`
- [TreeView](https://geminexus.github.io/Reactify/api/TreeView.md): `slots.toggle`, `slots.empty`
- [UserMenu](https://geminexus.github.io/Reactify/api/UserMenu.md): `slots.header`

## Citado pelos tipos

[Slot](https://geminexus.github.io/Reactify/api/tipos/Slot.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SlotRender.json](https://geminexus.github.io/Reactify/api/types/SlotRender.json).
