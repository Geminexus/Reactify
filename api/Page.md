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
| `eyebrow` | `ReactNode` | — | Linha curta acima do título: a categoria ou o tipo do que está aberto ("Pedido", "Configurações", "Relatório mensal"). Dá contexto sem virar trilha; para o caminho inteiro, use `breadcrumbs`. @example <Page eyebrow="Pedido" title="PED-1042" /> |
| `back` | `string \| { href: string; label?: ReactNode; }` | — | O voltar da página de detalhe: um link acima do título para a lista de onde a pessoa veio. Um texto é o destino (o rótulo é "Voltar", das mensagens); o objeto dá o rótulo próprio, que diz para onde volta. É navegação de verdade (o `linkRenderer` do `KitProvider`): abre em nova aba e o leitor de tela o anuncia como link. No celular, substitui bem a trilha, que ocupa a linha inteira. @example <Page back={{ href: "/pedidos", label: "Pedidos" }} title="PED-1042" /> |
| `actionsPlacement` | `"title" \| "below"` | `"title"` | Onde ficam as ações: ao lado do título ou abaixo da descrição, à direita. Ao lado do título (a partir de `sm`), a barra não recolhe pela largura (`overflowBelow: false`, que o `slotProps.actionBar` troca): a caixa dela mede o conteúdo. Esse `false` vem na instância da barra e vence o `KitDefaults.ActionBar.overflowBelow`; para mudá-lo, use o `slotProps.actionBar` (ou `KitDefaults.Page.slotProps`). No celular, ela ocupa a linha e recolhe como sempre. |
| `breadcrumbsPlacement` | `"top" \| "bottom"` | `"top"` | Onde fica a trilha: acima do cabeçalho ou dentro dele, depois de um separador. |
| `headerVariant` | `"plain" \| "surface"` | — | Aparência do cabeçalho: solto com um fio, ou numa superfície de cartão. |
| `divider` | `PageDivider` | `"line"` | O fio sob o cabeçalho `plain`: `line` (padrão) ou `none`, quando o espaço já separa o cabeçalho do conteúdo. O `surface` tem a borda do cartão e não lê esta prop. Aceita padrão pelo `KitDefaults` (chave `Page`). @example <KitDefaults value={{ Page: { divider: "none" } }}>…</KitDefaults> |
| `header` | `"plain" \| "surface"` | — | @deprecated use `headerVariant`. |
| `width` | `ContainerWidth` | `"full"` | Largura do conteúdo: toda, até `max-w-6xl` ou até `max-w-3xl`, centrado. O limite vale para o conteúdo; as calhas da Page (`--page-gutter`: 16px, 32px a partir de `md`) ficam fora dele: a Page inteira fica até 64px mais larga que o limite no desktop. |
| `stickyHeader` | `boolean` | `false` | Cabeçalho preso ao topo do contêiner que rola (o `main` do `AppShell`). No `headerVariant="plain"`, o fundo preso sangra até as calhas (`--page-gutter`, as mesmas da `Page`): um `className` que mude o `px` muda também o `classNames.header`) e tem respiro no topo. Com a `saveBar` em `placement="top"`, a barra fica por cima do cabeçalho. |
| `classNames` | `ClassNames<PagePart>` | — | Classes por parte (`pageParts`); somam às do kit. |
| `slots` | `Slots<{ title: { title: ReactNode; }; description: { description: ReactNode; }; actions: { renderActions: () => ReactNode; }; header: PageHeaderSlotVars; }>` | — | Conteúdo das partes: `title` e `description` recebem o texto e o padrão (`renderDefault`); `actions` recebe `renderActions`. `header` troca o conteúdo do cabeçalho inteiro (`PageHeaderSlotVars`) e o kit mantém o `<header>` em volta: preso com `stickyHeader`, a altura em `--page-header-height`, o lugar da `saveBar`, a sangria até as calhas e a aparência do `headerVariant` (troque-a por `classNames.header`). Vale mesmo sem `title`: um nó ou uma função montam o cabeçalho (a função que devolve `null` deixa o `<header>` vazio, com o fio); `null` ou `false` não montam nada. Os slots `title`, `description` e `actions` seguem valendo dentro do `renderDefault`. @example slots={{ header: ({ title, renderActions, stuck }) => ( <div className="flex items-center gap-3"> <h1 className={stuck ? "text-ui" : "text-heading"}>{title}</h1> {renderActions()} </div> ) }} |
| `slotProps` | `SlotProps<PageSlotProps>` | — | Props das subpeças do kit (`PageSlotProps`): `actionBar`, a barra de ações do cabeçalho. Aceita padrão pelo `KitDefaults` (chave `Page`); a instância vence. @example <Page title="Pedidos" actions={actions} slotProps={{ actionBar: { overflowBelow: false } }} /> |
| `meta` | `ReactNode` | — | Linha de identificação ao lado do título: o código curto do registro ("Nº 4F2A9C", em mono tabular) e o carimbo de estado. A tela monta; o kit só reserva o lugar. |
| `description` | `ReactNode` | — | Uma frase sobre a página, sob o título; quebra linha, sem corte. |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`h1`…`h6`). Sem ele, `h1`; passe outro quando a página vive dentro de um painel ou de um detalhe, abaixo de outro título. O `h1` usa o papel `display` (o cartaz da tela, acima do `h2` das seções; o tamanho sai do token `--text-display`); os outros níveis, o `heading`. |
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
- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<PageHeaderSlotVars>`

## Partes

- `className`
  - `data-width` (`"full" | "contained" | "narrow"`): A largura do conteúdo (`width`).
- `classNames.header`
  - `data-header-variant` (`"plain" | "surface"`): A aparência do cabeçalho (`headerVariant`).
  - `data-stuck`: Com `stickyHeader`, o cabeçalho está preso no topo agora (o conteúdo rolou por baixo dele).
- `classNames.breadcrumbs`
- `classNames.back`
- `classNames.eyebrow`
- `classNames.icon`
- `classNames.title`
- `classNames.meta`
- `classNames.description`
- `classNames.actions`
- `classNames.alerts`
- `classNames.tabs`
- `classNames.content`

Tipos do kit citados: [ActionConfig](https://geminexus.github.io/Reactify/api/tipos/ActionConfig.md), [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ContainerWidth](https://geminexus.github.io/Reactify/api/tipos/ContainerWidth.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [PageAlert](https://geminexus.github.io/Reactify/api/tipos/PageAlert.md), [PageDivider](https://geminexus.github.io/Reactify/api/tipos/PageDivider.md), [PageHeaderSlotVars](https://geminexus.github.io/Reactify/api/tipos/PageHeaderSlotVars.md), [PagePart](https://geminexus.github.io/Reactify/api/tipos/PagePart.md), [PageSaveBarProps](https://geminexus.github.io/Reactify/api/tipos/PageSaveBarProps.md), [PageSlotProps](https://geminexus.github.io/Reactify/api/tipos/PageSlotProps.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TabsProps](https://geminexus.github.io/Reactify/api/tipos/TabsProps.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/Page.json](https://geminexus.github.io/Reactify/api/Page.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
