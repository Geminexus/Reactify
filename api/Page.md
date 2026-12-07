# Page

Estrutura de uma página: cabeçalho (ícone, título, descrição e ações),
avisos, abas e conteúdo. Com `saveBar`, a `SaveBar` aparece em pílula presa
ao pé (ou ao topo) só enquanto houver alteração pendente.

```tsx
import { Page } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `breadcrumbs` | `ReactNode` | — | Trilha até a página (o `Breadcrumbs` do kit): acima do cabeçalho ou, com `breadcrumbsPlacement="bottom"`, dentro dele. |
| `title` | `ReactNode` | — | Nome da página ou do recurso aberto; título longo quebra em vez de estourar. Sem título (nem descrição, meta, ícone, ações e trilha embaixo), a página não tem cabeçalho. |
| `actionsPlacement` | `"title" \| "below"` | `"title"` | Onde ficam as ações: ao lado do título ou abaixo da descrição, à direita. |
| `breadcrumbsPlacement` | `"top" \| "bottom"` | `"top"` | Onde fica a trilha: acima do cabeçalho ou dentro dele, depois de um separador. |
| `headerVariant` | `"plain" \| "surface"` | — | Aparência do cabeçalho: solto com um fio, ou numa superfície de cartão. |
| `header` | `"plain" \| "surface"` | — | @deprecated use `headerVariant`. |
| `width` | `ContainerWidth` | `"full"` | Largura do conteúdo: toda, até `max-w-6xl` ou até `max-w-3xl`, centrado. O limite vale para o conteúdo; as calhas da Page (`px-4 md:px-8`) ficam fora dele: a Page inteira fica até 64px mais larga que o limite no desktop. |
| `stickyHeader` | `boolean` | `false` | Cabeçalho preso ao topo do contêiner que rola (o `main` do `AppShell`). No `headerVariant="plain"`, o fundo preso sangra até as calhas (os mesmos `px-4 md:px-8` da `Page`: um `className` que mude esse `px` muda também o `classNames.header`) e tem respiro no topo. Com a `saveBar` em `placement="top"`, a barra fica por cima do cabeçalho. |
| `classNames` | `ClassNames<PagePart>` | — | Classes por parte (`pageParts`); somam às do kit. |
| `slots` | `Slots<{ title: { title: ReactNode; }; description: { description: ReactNode; }; actions: { renderActions: () => ReactNode; }; }>` | — | Conteúdo das partes: `title` e `description` recebem o texto e o padrão (`renderDefault`); `actions` recebe `renderActions`. |
| `meta` | `ReactNode` | — | Linha de identificação ao lado do título: o código curto do registro ("Nº 4F2A9C", em mono tabular) e o carimbo de estado. A tela monta; o kit só reserva o lugar. |
| `description` | `ReactNode` | — | Uma frase sobre a página, sob o título; quebra linha, sem corte. |
| `icon` | `ReactNode` | — | Ícone numa placa à esquerda do título. Decorativo. |
| `actions` | `ReadonlyArray<ActionConfig>` | — | Ações da página, na `ActionBar` do cabeçalho. |
| `primaryAction` | `ActionConfig` | — | A ação principal da página, sempre à vista no fim da barra. |
| `tabs` | `TabsProps` | — | Abas abaixo do cabeçalho (mesma config do `Tabs` do kit). |
| `alerts` | `ReadonlyArray<PageAlert>` | — | Avisos da página (props do `Alert` com `id`), entre o cabeçalho e as abas. |
| `fill` | `boolean` | `false` | Ocupa a altura toda do contêiner e entrega ao conteúdo o espaço que sobra (conversa, editor, canvas). Sem ele, a página rola com o documento. |
| `saveBar` | `PageSaveBarProps` | — | Barra de salvar (`SaveBar`) no pé da página, ou no topo com `placement: "top"`: aparece com `dirty` e oferece Salvar (`onSave`) e Descartar (`onDiscard`). O `onSave` que devolve uma `Promise` mostra "salvando" até ela terminar; com um `FormBuilder`, use `onSave: () => formRef.current?.submit()`. Aceita as props da `SaveBar`, menos as nativas do `div` (fora `className`). |
| `children` | `ReactNode` | — | Conteúdo da página, abaixo do cabeçalho, dos avisos e das abas. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

Sem eventos próprios.

## Slots

- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; }>`
- `slots.description`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ description: ReactNode; }>`
- `slots.actions`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ renderActions: () => ReactNode; }>)`

## Partes

- `classNames.header`
- `classNames.breadcrumbs`
- `classNames.icon`
- `classNames.title`
- `classNames.meta`
- `classNames.description`
- `classNames.actions`
- `classNames.alerts`
- `classNames.tabs`
- `classNames.content`

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [PageAlert](https://geminexus.github.io/Reactify/api/tipos/PageAlert.md), [PagePart](https://geminexus.github.io/Reactify/api/tipos/PagePart.md), [PageSaveBarProps](https://geminexus.github.io/Reactify/api/tipos/PageSaveBarProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TabsProps](https://geminexus.github.io/Reactify/api/tipos/TabsProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Page.json](https://geminexus.github.io/Reactify/api/Page.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
