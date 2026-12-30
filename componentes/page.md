# Page

A estrutura de uma página do app: trilha, cabeçalho com título e ações, avisos, abas, conteúdo e a barra de salvar.

```tsx
import { Page, PageHeader } from "@geminexus/reactify";
```

## API

### Page

#### Props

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

#### Eventos

Sem eventos próprios.

#### Slots

- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; }>`
- `slots.description`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ description: ReactNode; }>`
- `slots.actions`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ renderActions: () => ReactNode; }>)`
- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<PageHeaderSlotVars>`

#### Partes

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

### PageHeader

#### Props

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

#### Eventos

Sem eventos próprios.

#### Slots

- `slots.title`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ title: ReactNode; }>`
- `slots.description`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ description: ReactNode; }>`
- `slots.actions`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ renderActions: () => ReactNode; }>)`
- `slots.header`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<PageHeaderSlotVars>`

#### Partes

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

## Anatomia

- `className`: Raiz
- `classNames.header`: Cabeçalho
- `classNames.breadcrumbs`: Trilha
- `classNames.back`: Voltar
- `classNames.eyebrow`: Linha acima do título
- `classNames.icon`: Placa do ícone
- `classNames.title`: Título
- `classNames.meta`: Código e carimbo
- `classNames.description`: Descrição
- `classNames.actions`: Ações
- `classNames.alerts`: Avisos
- `classNames.tabs`: Abas
- `classNames.content`: Conteúdo

## Peças

### PageHeader

O cabeçalho da `Page` sozinho, com as mesmas props: para uma tela que monta o próprio corpo e quer o título, o carimbo e as ações no padrão do app.

```tsx title="cabecalho-da-fatura.tsx"
import { Breadcrumbs, Chip, PageHeader, useFormat } from "@geminexus/reactify";
import { DownloadIcon, SendIcon } from "lucide-react";

const fatura = {
  numero: "FT-2026-0318",
  cliente: "Mercado Bom Preço",
  vencimento: "2026-03-10",
  valor: 1284.9,
};

function CabecalhoDaFatura() {
  const { formatDate, formatNumber } = useFormat();
  return (
    // O cabeçalho da `Page` sozinho, sobre uma tela que monta o próprio corpo.
    <div className="flex w-full flex-col gap-4 p-4">
      <PageHeader
        headerVariant="surface"
        breadcrumbsPlacement="bottom"
        breadcrumbs={
          <Breadcrumbs
            items={[
              { label: "Faturas", href: "#faturas" },
              { label: fatura.cliente, href: "#clientes" },
              { label: fatura.numero },
            ]}
          />
        }
        title={`Fatura ${fatura.numero}`}
        meta={
          <>
            <Chip variant="stamp" density="compact" color="warning">
              Vencida
            </Chip>
            <span className="tabular-nums">
              venceu em {formatDate(fatura.vencimento, "date")} ·{" "}
              {formatNumber("currency", fatura.valor)}
            </span>
          </>
        }
        primaryAction={{
          id: "cobrar",
          label: "Enviar cobrança",
          icon: <SendIcon aria-hidden />,
          onSelect: () => {},
        }}
        actions={[
          {
            id: "baixar",
            label: "Baixar PDF",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => {},
          },
        ]}
      />
      <p className="m-0 text-body text-muted-foreground">
        {fatura.cliente} foi avisado por e-mail no vencimento.
      </p>
    </div>
  );
}
```

[API do PageHeader](https://geminexus.github.io/Reactify/api/PageHeader.md)

## Guia

### Props

#### Cabeçalho do registro

A trilha no topo; ao lado do título, o `meta` com o código e o carimbo do estado; a `primaryAction` sempre à vista e as `actions` na barra, com a destrutiva no menu e a confirmação. Despache ou cancele: o carimbo muda e as ações dizem por que ficaram desabilitadas. Abaixo de 640px (`sm`), as ações descem para baixo do título.

```tsx title="registro-do-pedido.tsx"
import { Breadcrumbs, Chip, Page, toast, useFormat } from "@geminexus/reactify";
import { PrinterIcon, TruckIcon, UserIcon, XIcon } from "lucide-react";
import { useState } from "react";

import { ItensDoPedido } from "./itens-do-pedido";
import { pedido } from "./pedido";

type Situacao = "separacao" | "despachado" | "cancelado";

const carimbos = {
  separacao: { rotulo: "Em separação", cor: "progress" },
  despachado: { rotulo: "Despachado", cor: "success" },
  cancelado: { rotulo: "Cancelado", cor: "neutral" },
} as const;

function RegistroDoPedido() {
  const [situacao, setSituacao] = useState<Situacao>("separacao");
  const { formatDate } = useFormat();
  const aberto = situacao === "separacao";
  const carimbo = carimbos[situacao];
  return (
    <Page
      breadcrumbs={
        <Breadcrumbs items={[{ label: "Pedidos", href: "#pedidos" }, { label: pedido.codigo }]} />
      }
      // O `&nbsp;` prende o "·" ao nome: o "·" não começa a segunda linha.
      title={<>{pedido.cliente}&nbsp;· reposição de março</>}
      meta={
        <>
          <span className="font-mono text-foreground">{pedido.codigo}</span>
          <Chip variant="stamp" density="compact" color={carimbo.cor}>
            {carimbo.rotulo}
          </Chip>
          <span className="tabular-nums">{formatDate(pedido.criadoEm, "datetime")}</span>
        </>
      }
      description={`Entrega em ${pedido.cidade}, pela transportadora da rota 3.`}
      primaryAction={{
        id: "despachar",
        label: "Despachar",
        icon: <TruckIcon aria-hidden />,
        disabled: aberto ? false : "O pedido já saiu da separação.",
        onSelect: () => {
          setSituacao("despachado");
          toast.success(`Pedido ${pedido.codigo} despachado`);
        },
      }}
      actions={[
        {
          id: "cliente",
          label: "Abrir cliente",
          icon: <UserIcon aria-hidden />,
          href: "#clientes",
        },
        {
          id: "imprimir",
          label: "Imprimir",
          icon: <PrinterIcon aria-hidden />,
          onSelect: () => toast("Etiqueta enviada à impressora"),
        },
        {
          id: "cancelar",
          label: "Cancelar pedido",
          icon: <XIcon aria-hidden />,
          destructive: true,
          disabled: aberto ? false : "Só dá para cancelar um pedido em separação.",
          confirm: {
            title: `Cancelar o pedido ${pedido.codigo}?`,
            description: "Os itens voltam ao estoque e o cliente recebe um e-mail.",
          },
          onSelect: () => setSituacao("cancelado"),
        },
      ]}
    >
      <ItensDoPedido pedido={pedido} />
    </Page>
  );
}
```

```tsx title="itens-do-pedido.tsx"
import { Card, useFormat } from "@geminexus/reactify";

import { totalDoPedido, type Pedido } from "./pedido";

// Os itens do pedido numa seção da página, com o total no pé.
export function ItensDoPedido({ pedido }: { pedido: Pedido }) {
  const { formatNumber } = useFormat();
  return (
    <Card
      variant="plain"
      headingLevel={2}
      title="Itens"
      subtitle={`${pedido.itens.length} produtos`}
    >
      <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
        {pedido.itens.map((item) => (
          <li key={item.sku} className="flex items-baseline justify-between gap-4 py-3 text-body">
            <span className="min-w-0">
              {item.produto}
              <span className="ms-2 text-meta whitespace-nowrap text-muted-foreground tabular-nums">
                × {item.quantidade}
              </span>
            </span>
            <span className="shrink-0 tabular-nums">
              {formatNumber("currency", item.quantidade * item.preco)}
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 flex justify-between border-t border-border pt-3 font-semibold">
        <span>Total</span>
        <span className="tabular-nums">{formatNumber("currency", totalDoPedido(pedido))}</span>
      </p>
    </Card>
  );
}
```

```ts title="pedido.ts"
export interface ItemDoPedido {
  sku: string;
  produto: string;
  quantidade: number;
  /** Preço unitário, na moeda do provider. */
  preco: number;
}

export interface Pedido {
  codigo: string;
  cliente: string;
  cidade: string;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  itens: ItemDoPedido[];
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  cidade: "Goiânia, GO",
  criadoEm: "2026-03-09T14:30:00",
  itens: [
    { sku: "ARZ-5KG", produto: "Arroz tipo 1, 5 kg", quantidade: 20, preco: 27.9 },
    { sku: "FEJ-1KG", produto: "Feijão carioca, 1 kg", quantidade: 30, preco: 8.49 },
    { sku: "OLE-900", produto: "Óleo de soja, 900 ml", quantidade: 24, preco: 7.99 },
    { sku: "CAF-500", produto: "Café torrado e moído, 500 g", quantidade: 12, preco: 18.5 },
    { sku: "ACU-1KG", produto: "Açúcar cristal, 1 kg", quantidade: 25, preco: 4.79 },
    { sku: "MAC-500", produto: "Macarrão espaguete, 500 g", quantidade: 40, preco: 4.29 },
  ],
};

/** Soma dos itens (quantidade × preço). */
export function totalDoPedido({ itens }: Pedido): number {
  return itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
}
```

#### Voltar e linha de contexto

Na página de detalhe, `back` põe acima do título o link para a lista de onde a pessoa veio: um texto é o destino (o rótulo é “Voltar”, das mensagens) e o objeto dá o rótulo que diz para onde volta. É um link de verdade, pelo `linkRenderer`. `eyebrow` é a linha curta acima do título, com a categoria ou o tipo do registro. Os dois são mais leves que a trilha e cabem melhor no celular; a `breadcrumbs` segue sendo o caminho inteiro.

```tsx title="voltar-e-contexto.tsx"
import { Chip, DescriptionList, Page, useFormat } from "@geminexus/reactify";

import { pedido } from "./pedido";

function OrderDetail() {
  const { formatDate, formatNumber } = useFormat();
  const total = pedido.itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
  return (
    <Page
      // O voltar leva à lista de onde a pessoa veio; o rótulo diz para onde.
      back={{ href: "#pedidos", label: "Pedidos" }}
      // A linha acima do título diz o que é o registro aberto.
      eyebrow="Pedido"
      title={pedido.codigo}
      meta={
        <>
          <Chip variant="tonal" color="warning">
            Em separação
          </Chip>
          <span>{formatDate(pedido.criadoEm, "datetime")}</span>
        </>
      }
      primaryAction={{ id: "dispatch", label: "Despachar", onSelect: () => {} }}
    >
      <DescriptionList
        items={[
          { label: "Cliente", value: pedido.cliente },
          { label: "Cidade", value: pedido.cidade },
          { label: "Itens", value: formatNumber("integer", pedido.itens.length) },
          { label: "Total", value: formatNumber("currency", total) },
        ]}
      />
    </Page>
  );
}
```

```ts title="pedido.ts"
export interface ItemDoPedido {
  sku: string;
  produto: string;
  quantidade: number;
  /** Preço unitário, na moeda do provider. */
  preco: number;
}

export interface Pedido {
  codigo: string;
  cliente: string;
  cidade: string;
  /** Data e hora da compra, em ISO. */
  criadoEm: string;
  itens: ItemDoPedido[];
}

export const pedido: Pedido = {
  codigo: "4F2A9C",
  cliente: "Mercado Bom Preço",
  cidade: "Goiânia, GO",
  criadoEm: "2026-03-09T14:30:00",
  itens: [
    { sku: "ARZ-5KG", produto: "Arroz tipo 1, 5 kg", quantidade: 20, preco: 27.9 },
    { sku: "FEJ-1KG", produto: "Feijão carioca, 1 kg", quantidade: 30, preco: 8.49 },
    { sku: "OLE-900", produto: "Óleo de soja, 900 ml", quantidade: 24, preco: 7.99 },
    { sku: "CAF-500", produto: "Café torrado e moído, 500 g", quantidade: 12, preco: 18.5 },
    { sku: "ACU-1KG", produto: "Açúcar cristal, 1 kg", quantidade: 25, preco: 4.79 },
    { sku: "MAC-500", produto: "Macarrão espaguete, 500 g", quantidade: 40, preco: 4.29 },
  ],
};

/** Soma dos itens (quantidade × preço). */
export function totalDoPedido({ itens }: Pedido): number {
  return itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
}
```

#### Avisos e abas

`alerts` fica entre o cabeçalho e as `tabs`, que recebem a config do `Tabs` com o conteúdo de cada aba. Registre o pagamento: o aviso sai e a fatura deixa a aba Faturas.

```tsx title="cliente-com-abas.tsx"
import { Button, Page, useFormat } from "@geminexus/reactify";
import { PlusIcon, StoreIcon } from "lucide-react";
import { useState } from "react";

interface Fatura {
  numero: string;
  vencimento: string;
  valor: number;
}

const faturasEmAberto: Fatura[] = [
  { numero: "FT-2026-0318", vencimento: "2026-03-10", valor: 1284.9 },
  { numero: "FT-2026-0331", vencimento: "2026-03-24", valor: 642.35 },
];

const vencida = faturasEmAberto[0];

function Faturas({ faturas }: { faturas: Fatura[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
      {faturas.map((fatura) => (
        <li key={fatura.numero} className="flex flex-wrap justify-between gap-x-4 py-3 text-body">
          <span className="font-mono">{fatura.numero}</span>
          <span className="text-muted-foreground tabular-nums">
            vence em {formatDate(fatura.vencimento, "date")}
          </span>
          <span className="font-semibold tabular-nums">
            {formatNumber("currency", fatura.valor)}
          </span>
        </li>
      ))}
    </ul>
  );
}

function ClienteComAbas() {
  const [faturas, setFaturas] = useState(faturasEmAberto);
  const vencidaEmAberto = faturas.includes(vencida);
  return (
    <Page
      title="Mercado Bom Preço"
      icon={<StoreIcon aria-hidden />}
      description="Cliente desde 2019 · quatro lojas em Goiânia e Anápolis."
      primaryAction={{
        id: "novo-pedido",
        label: "Novo pedido",
        icon: <PlusIcon aria-hidden />,
        onSelect: () => {},
      }}
      alerts={
        vencidaEmAberto
          ? [
              {
                id: "fatura-vencida",
                tone: "warning",
                title: `A fatura ${vencida.numero} venceu há 3 dias.`,
                children: "Novos pedidos ficam em análise até o pagamento.",
                // Paga, a fatura sai da lista em aberto e o aviso some junto.
                actions: (
                  <Button
                    onClick={() =>
                      setFaturas((atuais) => atuais.filter((item) => item !== vencida))
                    }
                  >
                    Registrar pagamento
                  </Button>
                ),
              },
            ]
          : []
      }
      tabs={{
        label: "Seções do cliente",
        defaultValue: "faturas",
        tabs: [
          {
            value: "dados",
            label: "Dados",
            content: (
              <p className="m-0 py-3 text-body">
                CNPJ 12.345.678/0001-90 · compras@bompreco.example.com · (62) 3200-1234
              </p>
            ),
          },
          {
            value: "pedidos",
            label: "Pedidos",
            count: 128,
            content: (
              <p className="m-0 py-3 text-body text-muted-foreground">
                O último pedido, 4F2A9C, saiu para entrega ontem.
              </p>
            ),
          },
          {
            value: "faturas",
            label: "Faturas",
            count: faturas.length,
            content: <Faturas faturas={faturas} />,
          },
        ],
      }}
    />
  );
}
```

#### Largura

`width` limita o conteúdo e o centra: `full` (padrão) ocupa tudo, `contained` vai até 1152px e `narrow` até 768px, bom para ajustes e formulários; num quadro mais estreito que 1152px, `contained` ocupa o mesmo que `full`. As calhas laterais (16px abaixo de 768px, `md`; 32px dele para cima) ficam fora do limite.

```tsx title="largura.tsx"
import {
  ButtonToggle,
  Page,
  SwitchField,
  TextField,
  type ContainerWidth,
} from "@geminexus/reactify";
import { useState } from "react";

function Largura() {
  const [largura, setLargura] = useState<ContainerWidth>("narrow");
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <ButtonToggle
        label="Largura da página"
        mandatory
        value={[largura]}
        onValueChange={([proxima]) => proxima && setLargura(proxima as ContainerWidth)}
        items={[
          { value: "full", label: "full" },
          { value: "contained", label: "contained" },
          { value: "narrow", label: "narrow" },
        ]}
        classNames={{ item: "font-mono" }}
      />
      {/* O contorno mostra até onde o conteúdo vai; as calhas ficam fora dele. */}
      <div className="rounded-lg border border-dashed border-border">
        <Page
          width={largura}
          title="Dados da loja"
          description="Como a loja aparece nas faturas e nos e-mails aos clientes."
        >
          <div className="flex flex-col gap-4">
            <TextField label="Razão social" defaultValue="Distribuidora Bom Preço Ltda." />
            <TextField label="E-mail das faturas" defaultValue="financeiro@bompreco.example.com" />
            <SwitchField label="Mandar a segunda via da fatura no vencimento" defaultValue />
          </div>
        </Page>
      </div>
    </div>
  );
}
```

#### Cabeçalho preso

`stickyHeader` prende o cabeçalho no topo do contêiner que rola (no app, o `main` do `AppShell`) e o fundo cobre o que passa por baixo. Para trocar o cabeçalho inteiro, `slots.header` recebe o título, as ações e o `stuck` e mantém o fixar no topo e a medida da altura. Role a lista.

```tsx title="cabecalho-preso.tsx"
import { Chip, Page, useFormat } from "@geminexus/reactify";
import { DownloadIcon, TruckIcon } from "lucide-react";

const clientes = [
  "Mercado Bom Preço",
  "Padaria Estrela",
  "Farmácia Vida",
  "Oficina Rocha",
  "Hortifrúti Central",
  "Açougue Boi Gordo",
];

// Trinta entregas do dia, para a lista passar da altura da tela.
const entregas = Array.from({ length: 30 }, (_, indice) => ({
  codigo: `E-${String(2041 + indice)}`,
  cliente: clientes[indice % clientes.length],
  volumes: (indice % 4) + 1,
  saida: `2026-03-09T${String(8 + Math.floor(indice / 4)).padStart(2, "0")}:${indice % 2 ? "30" : "00"}:00`,
  atrasada: indice % 9 === 4,
}));

function CabecalhoPreso() {
  const { formatDate } = useFormat();
  return (
    // Quem rola é este contêiner (no app, o `main` do `AppShell`).
    <div
      role="region"
      tabIndex={0}
      aria-label="Entregas do dia"
      className="h-full overflow-y-auto focus-visible:focus-outline-inset"
    >
      <Page
        stickyHeader
        title="Entregas de hoje"
        description="30 entregas na rota 3; role a lista e o cabeçalho fica no topo."
        primaryAction={{
          id: "roteirizar",
          label: "Roteirizar",
          icon: <TruckIcon aria-hidden />,
          onSelect: () => {},
        }}
        actions={[
          {
            id: "exportar",
            label: "Exportar",
            icon: <DownloadIcon aria-hidden />,
            onSelect: () => {},
          },
        ]}
      >
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {entregas.map((entrega) => (
            <li key={entrega.codigo} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="font-mono text-meta">{entrega.codigo}</span>
              <span className="min-w-0 flex-1 text-body">{entrega.cliente}</span>
              <span className="text-meta text-muted-foreground tabular-nums">
                {entrega.volumes} vol. · sai {formatDate(entrega.saida, "time")}
              </span>
              {entrega.atrasada && (
                <Chip variant="tonal" color="warning" density="compact">
                  Atrasada
                </Chip>
              )}
            </li>
          ))}
        </ul>
      </Page>
    </div>
  );
}
```

#### Barra de salvar

`saveBar` mostra a `SaveBar` no pé enquanto `dirty` for verdadeiro: Descartar chama o `onDiscard` e o `onSave` que devolve uma `Promise` mostra salvando até ela terminar. `placement: "top"` põe a barra no topo.

```tsx title="politica-de-frete.tsx"
import { CurrencyField, Page, TextareaField, toast } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";
import { useState } from "react";

interface Politica {
  freteGratisAcima: number | undefined;
  regras: string | undefined;
}

const salva: Politica = {
  freteGratisAcima: 299.9,
  regras: "Pedidos confirmados até as 14h saem no mesmo dia útil; depois disso, no dia seguinte.",
};

// Simula a ida ao servidor.
const esperar = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function PoliticaDeFrete() {
  const [gravada, setGravada] = useState(salva);
  const [rascunho, setRascunho] = useState(salva);
  const alterada =
    rascunho.freteGratisAcima !== gravada.freteGratisAcima || rascunho.regras !== gravada.regras;
  return (
    <Page
      title="Política de frete"
      icon={<TruckIcon aria-hidden />}
      description="Mude um campo: a barra de salvar aparece no pé."
      width="narrow"
      saveBar={{
        dirty: alterada,
        onDiscard: () => setRascunho(gravada),
        // Devolver a `Promise` mostra "salvando" até ela terminar.
        onSave: async () => {
          await esperar(900);
          setGravada(rascunho);
          toast.success("Política de frete salva");
        },
      }}
    >
      <div className="flex flex-col gap-4">
        <CurrencyField
          label="Frete grátis acima de"
          value={rascunho.freteGratisAcima}
          onChange={(valor) => setRascunho((atual) => ({ ...atual, freteGratisAcima: valor }))}
        />
        <TextareaField
          label="Regras de despacho"
          value={rascunho.regras}
          onChange={(valor) => setRascunho((atual) => ({ ...atual, regras: valor }))}
        />
      </div>
    </Page>
  );
}
```

#### Preencher a altura

`fill` ocupa a altura do contêiner e entrega ao conteúdo o espaço que sobra: uma conversa, um editor, um quadro. O pai precisa ter altura definida.

```tsx title="atendimento.tsx"
import { Button, Page, TextField, useFormat } from "@geminexus/reactify";
import { SendIcon } from "lucide-react";
import { useState, type FormEvent } from "react";

interface Mensagem {
  id: number;
  autor: "cliente" | "loja";
  texto: string;
  enviadaEm: string;
}

const conversa: Mensagem[] = [
  {
    id: 1,
    autor: "cliente",
    texto: "Bom dia! O pedido 4F2A9C já saiu? Preciso dele até sexta.",
    enviadaEm: "2026-03-09T08:12:00",
  },
  {
    id: 2,
    autor: "loja",
    texto: "Bom dia, Carla. Ele está em separação e sai hoje à tarde, na rota 3.",
    enviadaEm: "2026-03-09T08:20:00",
  },
  {
    id: 3,
    autor: "cliente",
    texto: "Ótimo. Dá para incluir mais 10 pacotes de café de 500 g?",
    enviadaEm: "2026-03-09T08:31:00",
  },
  {
    id: 4,
    autor: "loja",
    texto: "Dá, sim: temos 46 no estoque. Incluí no pedido e a fatura sai atualizada.",
    enviadaEm: "2026-03-09T08:40:00",
  },
  {
    id: 5,
    autor: "cliente",
    texto: "Perfeito, obrigada! Pode mandar a nota para o e-mail do financeiro.",
    enviadaEm: "2026-03-09T08:42:00",
  },
];

function Atendimento() {
  const { formatDate } = useFormat();
  const [mensagens, setMensagens] = useState(conversa);
  const [texto, setTexto] = useState<string | undefined>();

  function enviar(evento: FormEvent) {
    evento.preventDefault();
    if (!texto?.trim()) return;
    setMensagens((atuais) => [
      ...atuais,
      { id: atuais.length + 1, autor: "loja", texto, enviadaEm: new Date().toISOString() },
    ]);
    setTexto(undefined);
  }

  return (
    // `fill` precisa de um pai com altura: aqui, a altura da tela do exemplo.
    <div className="h-full">
      <Page fill title="Atendimento · Mercado Bom Preço" description="Pedido 4F2A9C">
        <div className="flex min-h-0 flex-1 flex-col rounded-lg border border-border">
          {/* Só a conversa rola; o campo fica sempre no pé. */}
          <ol
            tabIndex={0}
            aria-label="Conversa com o cliente"
            className="m-0 flex min-h-0 flex-1 list-none flex-col gap-3 overflow-y-auto p-4 focus-visible:focus-outline-inset"
          >
            {mensagens.map((mensagem) => (
              <li
                key={mensagem.id}
                className={
                  mensagem.autor === "loja"
                    ? "max-w-[80%] self-end rounded-lg bg-primary px-3 py-2 text-primary-foreground"
                    : "max-w-[80%] self-start rounded-lg bg-muted px-3 py-2 text-foreground"
                }
              >
                <p className="m-0 text-body">{mensagem.texto}</p>
                <p className="m-0 text-meta tabular-nums">
                  {formatDate(mensagem.enviadaEm, "time")}
                </p>
              </li>
            ))}
          </ol>
          <form onSubmit={enviar} className="flex items-end gap-2 border-t border-border p-3">
            <TextField label="Mensagem" value={texto} onChange={setTexto} className="flex-1" />
            <Button
              type="submit"
              variant="flat"
              color="primary"
              prependIcon={<SendIcon aria-hidden />}
            >
              Enviar
            </Button>
          </form>
        </div>
      </Page>
    </div>
  );
}
```

## Acessibilidade

- O título é o `h1` da página; use um título por página e comece as seções do conteúdo no `h2` (`Card` com `headingLevel={2}`).
- A trilha é uma `nav` com nome, e o último item, a página aberta, tem `aria-current`.
- O ícone ao lado do título é decorativo: passe-o com `aria-hidden`.
- Os avisos de `alerts` são `Alert` do kit: o tom vem com ícone e texto, não só com cor.
- Um contêiner que rola sem nada focável dentro precisa de `tabIndex={0}` e de um nome, para rolar pelo teclado; dentro do `AppShell`, o `main` já cuida disso.

## Quando usar e quando não usar

Use em toda página dentro do `AppShell`.

- Dentro de um diálogo ou painel lateral, use o título do próprio **Dialog** ou da **Drawer**.
- Para um formulário curto com salvar e cancelar, prefira o **FormDialog**.

## Veja também

- [AppShell](https://geminexus.github.io/Reactify/componentes/app-shell.md)
- [SplitLayout](https://geminexus.github.io/Reactify/componentes/split-layout.md)
- [SaveBar](https://geminexus.github.io/Reactify/componentes/save-bar.md)
