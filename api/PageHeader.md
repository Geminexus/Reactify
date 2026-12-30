# PageHeader

O cabeçalho da `Page`: ícone, título, meta, descrição e ações, com a trilha
dentro dele quando `breadcrumbsPlacement` é `bottom`. O `slots.header` troca
o conteúdo inteiro e mantém o `<header>` do kit (preso no topo com
`stickyHeader`, a sangria até as calhas e a aparência do `headerVariant`).

```tsx
import { PageHeader } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `title` | `ReactNode` | — | Nome da página ou do recurso aberto; título longo quebra em vez de estourar. Sem título (nem descrição, meta, ícone, ações e trilha embaixo), a página não tem cabeçalho. |
| `classNames` | `ClassNames<PagePart>` | — | Classes por parte (`pageParts`); somam às do kit. |
| `meta` | `ReactNode` | — | Linha de identificação ao lado do título: o código curto do registro ("Nº 4F2A9C", em mono tabular) e o carimbo de estado. A tela monta; o kit só reserva o lugar. |
| `slots` | `Slots<{ title: { title: ReactNode; }; description: { description: ReactNode; }; actions: { renderActions: () => ReactNode; }; header: PageHeaderSlotVars; }>` | — | Conteúdo das partes: `title` e `description` recebem o texto e o padrão (`renderDefault`); `actions` recebe `renderActions`. `header` troca o conteúdo do cabeçalho inteiro (`PageHeaderSlotVars`) e o kit mantém o `<header>` em volta: preso com `stickyHeader`, a altura em `--page-header-height`, o lugar da `saveBar`, a sangria até as calhas e a aparência do `headerVariant` (troque-a por `classNames.header`). Vale mesmo sem `title`: um nó ou uma função montam o cabeçalho (a função que devolve `null` deixa o `<header>` vazio, com o fio); `null` ou `false` não montam nada. Os slots `title`, `description` e `actions` seguem valendo dentro do `renderDefault`. @example slots={{ header: ({ title, renderActions, stuck }) => ( <div className="flex items-center gap-3"> <h1 className={stuck ? "text-ui" : "text-heading"}>{title}</h1> {renderActions()} </div> ) }} |
| `actions` | `ReadonlyArray<ActionConfig>` | — | Ações da página, na `ActionBar` do cabeçalho. |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`h1`…`h6`). Sem ele, `h1`; passe outro quando a página vive dentro de um painel ou de um detalhe, abaixo de outro título. O `h1` usa o papel `display` (o cartaz da tela, acima do `h2` das seções; o tamanho sai do token `--text-display`); os outros níveis, o `heading`. |
| `slotProps` | `SlotProps<PageSlotProps>` | — | Props das subpeças do kit (`PageSlotProps`): `actionBar`, a barra de ações do cabeçalho. Aceita padrão pelo `KitDefaults` (chave `Page`); a instância vence. @example <Page title="Pedidos" actions={actions} slotProps={{ actionBar: { overflowBelow: false } }} /> |
| `description` | `ReactNode` | — | Uma frase sobre a página, sob o título; quebra linha, sem corte. |
| `icon` | `ReactNode` | — | Ícone numa placa à esquerda do título. Decorativo. |
| `divider` | `PageDivider` | `"line"` | O fio sob o cabeçalho `plain`: `line` (padrão) ou `none`, quando o espaço já separa o cabeçalho do conteúdo. O `surface` tem a borda do cartão e não lê esta prop. Aceita padrão pelo `KitDefaults` (chave `Page`). @example <KitDefaults value={{ Page: { divider: "none" } }}>…</KitDefaults> |
| `stickyHeader` | `boolean` | `false` | Cabeçalho preso ao topo do contêiner que rola (o `main` do `AppShell`). No `headerVariant="plain"`, o fundo preso sangra até as calhas (`--page-gutter`, as mesmas da `Page`): um `className` que mude o `px` muda também o `classNames.header`) e tem respiro no topo. Com a `saveBar` em `placement="top"`, a barra fica por cima do cabeçalho. |
| `eyebrow` | `ReactNode` | — | Linha curta acima do título: a categoria ou o tipo do que está aberto ("Pedido", "Configurações", "Relatório mensal"). Dá contexto sem virar trilha; para o caminho inteiro, use `breadcrumbs`. @example <Page eyebrow="Pedido" title="PED-1042" /> |
| `back` | `string \| { href: string; label?: ReactNode; }` | — | O voltar da página de detalhe: um link acima do título para a lista de onde a pessoa veio. Um texto é o destino (o rótulo é "Voltar", das mensagens); o objeto dá o rótulo próprio, que diz para onde volta. É navegação de verdade (o `linkRenderer` do `KitProvider`): abre em nova aba e o leitor de tela o anuncia como link. No celular, substitui bem a trilha, que ocupa a linha inteira. @example <Page back={{ href: "/pedidos", label: "Pedidos" }} title="PED-1042" /> |
| `breadcrumbs` | `ReactNode` | — | Trilha até a página (o `Breadcrumbs` do kit): acima do cabeçalho ou, com `breadcrumbsPlacement="bottom"`, dentro dele. |
| `primaryAction` | `ActionConfig` | — | A ação principal da página, sempre à vista no fim da barra. |
| `actionsPlacement` | `"title" \| "below"` | `"title"` | Onde ficam as ações: ao lado do título ou abaixo da descrição, à direita. Ao lado do título (a partir de `sm`), a barra não recolhe pela largura (`overflowBelow: false`, que o `slotProps.actionBar` troca): a caixa dela mede o conteúdo. Esse `false` vem na instância da barra e vence o `KitDefaults.ActionBar.overflowBelow`; para mudá-lo, use o `slotProps.actionBar` (ou `KitDefaults.Page.slotProps`). No celular, ela ocupa a linha e recolhe como sempre. |
| `breadcrumbsPlacement` | `"top" \| "bottom"` | `"top"` | Onde fica a trilha: acima do cabeçalho ou dentro dele, depois de um separador. |
| `headerVariant` | `"plain" \| "surface"` | `"plain"` | Aparência do cabeçalho: solto com um fio, ou numa superfície de cartão. |

## Eventos

Sem eventos próprios.

## Slots

- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; }>`
- `slots.description`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ description: ReactNode; }>`
- `slots.actions`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ renderActions: () => ReactNode; }>)`
- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<PageHeaderSlotVars>`

## Partes

- `classNames.title`
- `classNames.content`
- `classNames.header`
- `classNames.meta`
- `classNames.actions`
- `classNames.description`
- `classNames.icon`
- `classNames.eyebrow`
- `classNames.back`
- `classNames.tabs`
- `classNames.breadcrumbs`
- `classNames.alerts`

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [PageDivider](https://geminexus.github.io/Reactify/api/tipos/PageDivider.md), [PageHeaderSlotVars](https://geminexus.github.io/Reactify/api/tipos/PageHeaderSlotVars.md), [PagePart](https://geminexus.github.io/Reactify/api/tipos/PagePart.md), [PageSlotProps](https://geminexus.github.io/Reactify/api/tipos/PageSlotProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/PageHeader.json](https://geminexus.github.io/Reactify/api/PageHeader.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
