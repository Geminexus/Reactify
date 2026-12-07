# PageHeader

O cabeçalho da `Page`: ícone, título, meta, descrição e ações, com a trilha
dentro dele quando `breadcrumbsPlacement` é `bottom`.

```tsx
import { PageHeader } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `meta` | `ReactNode` | — | Linha de identificação ao lado do título: o código curto do registro ("Nº 4F2A9C", em mono tabular) e o carimbo de estado. A tela monta; o kit só reserva o lugar. |
| `title` | `ReactNode` | — | Nome da página ou do recurso aberto; título longo quebra em vez de estourar. Sem título (nem descrição, meta, ícone, ações e trilha embaixo), a página não tem cabeçalho. |
| `slots` | `Slots<{ title: { title: ReactNode; }; description: { description: ReactNode; }; actions: { renderActions: () => ReactNode; }; }>` | — | Conteúdo das partes: `title` e `description` recebem o texto e o padrão (`renderDefault`); `actions` recebe `renderActions`. |
| `actions` | `ReadonlyArray<ActionConfig>` | — | Ações da página, na `ActionBar` do cabeçalho. |
| `classNames` | `ClassNames<PagePart>` | — | Classes por parte (`pageParts`); somam às do kit. |
| `description` | `ReactNode` | — | Uma frase sobre a página, sob o título; quebra linha, sem corte. |
| `icon` | `ReactNode` | — | Ícone numa placa à esquerda do título. Decorativo. |
| `stickyHeader` | `boolean` | `false` | Cabeçalho preso ao topo do contêiner que rola (o `main` do `AppShell`). No `headerVariant="plain"`, o fundo preso sangra até as calhas (os mesmos `px-4 md:px-8` da `Page`: um `className` que mude esse `px` muda também o `classNames.header`) e tem respiro no topo. Com a `saveBar` em `placement="top"`, a barra fica por cima do cabeçalho. |
| `breadcrumbs` | `ReactNode` | — | Trilha até a página (o `Breadcrumbs` do kit): acima do cabeçalho ou, com `breadcrumbsPlacement="bottom"`, dentro dele. |
| `primaryAction` | `ActionConfig` | — | A ação principal da página, sempre à vista no fim da barra. |
| `actionsPlacement` | `"title" \| "below"` | `"title"` | Onde ficam as ações: ao lado do título ou abaixo da descrição, à direita. |
| `breadcrumbsPlacement` | `"top" \| "bottom"` | `"top"` | Onde fica a trilha: acima do cabeçalho ou dentro dele, depois de um separador. |
| `headerVariant` | `"plain" \| "surface"` | `"plain"` | Aparência do cabeçalho: solto com um fio, ou numa superfície de cartão. |

## Eventos

Sem eventos próprios.

## Slots

- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; }>`
- `slots.description`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ description: ReactNode; }>`
- `slots.actions`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ renderActions: () => ReactNode; }>)`

## Partes

- `classNames.header`
- `classNames.meta`
- `classNames.title`
- `classNames.content`
- `classNames.actions`
- `classNames.description`
- `classNames.icon`
- `classNames.breadcrumbs`
- `classNames.alerts`
- `classNames.tabs`

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [PagePart](https://geminexus.github.io/Reactify/api/tipos/PagePart.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/PageHeader.json](https://geminexus.github.io/Reactify/api/PageHeader.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
