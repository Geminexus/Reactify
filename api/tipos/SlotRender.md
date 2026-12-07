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

- [AppBar](https://geminexus.github.io/Reactify/api/AppBar.md): `slots.menuButton`
- [Breadcrumbs](https://geminexus.github.io/Reactify/api/Breadcrumbs.md): `slots.separator`
- [Card](https://geminexus.github.io/Reactify/api/Card.md): `slots.media`, `slots.header`, `slots.title`, `slots.body`, `slots.actions`
- [Confirmation](https://geminexus.github.io/Reactify/api/Confirmation.md): `slots.title`, `slots.error`, `slots.description`, `slots.confirm`, `slots.cancel`, `slots.confirmIcon`
- [DataTable](https://geminexus.github.io/Reactify/api/DataTable.md): `slots.summary`, `slots.pageInfo`
- [Markdown](https://geminexus.github.io/Reactify/api/Markdown.md): `slots.h1`, `slots.h2`, `slots.h3`, `slots.h4`, `slots.h5`, `slots.h6`, `slots.p`, `slots.ul`, `slots.ol`, `slots.li`, `slots.a`, `slots.strong`, `slots.em`, `slots.del`, `slots.blockquote`, `slots.hr`, `slots.code`, `slots.codeBlock`, `slots.table`, `slots.thead`, `slots.tr`, `slots.th`, `slots.td`, `slots.img`, `slots.taskCheckbox`
- [Page](https://geminexus.github.io/Reactify/api/Page.md): `slots.title`, `slots.description`, `slots.actions`
- [PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md): `slots.title`, `slots.description`, `slots.actions`
- [Pagination](https://geminexus.github.io/Reactify/api/Pagination.md): `slots.summary`
- [QueryState](https://geminexus.github.io/Reactify/api/QueryState.md): `slots.loading`, `slots.empty`, `slots.error`, `slots.forbidden`
- [SaveBar](https://geminexus.github.io/Reactify/api/SaveBar.md): `slots.indicator`, `slots.text`, `slots.discard`, `slots.save`
- [Stepper](https://geminexus.github.io/Reactify/api/Stepper.md): `slots.indicator`, `slots.content`
- [TableFilters](https://geminexus.github.io/Reactify/api/TableFilters.md): `slots.button`, `slots.panel`
- [Tabs](https://geminexus.github.io/Reactify/api/Tabs.md): `slots.tab`

## Citado pelos tipos

[Slot](https://geminexus.github.io/Reactify/api/tipos/Slot.md)

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/SlotRender.json](https://geminexus.github.io/Reactify/api/types/SlotRender.json).
