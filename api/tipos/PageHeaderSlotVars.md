# PageHeaderSlotVars

O que o slot `header` recebe: as partes do cabeçalho e o padrão.

```tsx
import type { PageHeaderSlotVars } from "@geminexus/reactify";
```

## Definição

```ts
interface PageHeaderSlotVars {
  /** O cabeçalho padrão do kit, para envolver ou reaproveitar. */
  renderDefault: () => ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** A linha de identificação (`meta`): o código e o carimbo. */
  meta?: ReactNode;
  /** O ícone da placa ao lado do título (`icon`). */
  icon?: ReactNode;
  /**
   * A trilha que vai dentro do cabeçalho (`breadcrumbsPlacement="bottom"`).
   * Com `top`, a trilha fica acima do cabeçalho, fora do slot, e aqui vem
   * `undefined`.
   */
  breadcrumbs?: ReactNode;
  /** As ações já resolvidas (a barra do kit ou o `slots.actions`); `null` sem ações. */
  renderActions: () => ReactNode;
  /** Se o cabeçalho está preso no topo agora (com `stickyHeader`). */
  stuck: boolean;
}
```

## Usado em

- [Page](https://geminexus.github.io/Reactify/api/Page.md): `slots`, `slots.header`
- [PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md): `slots`, `slots.header`

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/types/PageHeaderSlotVars.json](https://geminexus.github.io/Reactify/api/types/PageHeaderSlotVars.json).
