# ErrorPage

A tela inteira de um estado do app: página que não existe, sem acesso, falha do servidor, sem conexão e manutenção, com texto e ações prontos.

```tsx
import { ErrorPage } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `status` | `number \| ErrorPageKind` | — | O que aconteceu: o status HTTP (`404`, `403`, `500`, `401`, `503`…) ou o tipo (`"notFound"`, `"forbidden"`, `"server"`, `"offline"`, `"maintenance"`…). Decide título, descrição, ícone e ações padrão. Vence o `error`. |
| `error` | `unknown` | — | O erro capturado (o do error boundary do roteador, o de uma busca): o tipo sai dele por estrutura (`errorKind`: `error.status`, falha de rede, sem conexão) e a descrição padrão, do detalhe que ele expõe (`errorDetail`), nunca da `message` crua. @example // React Router export function ErrorBoundary() { return <ErrorPage error={useRouteError()} onRetry={() => window.location.reload()} />; } |
| `title` | `ReactNode` | — | Título no lugar do padrão do tipo. `null` tira. |
| `description` | `ReactNode` | — | Descrição no lugar do detalhe do erro e do padrão do tipo. `null` tira. |
| `code` | `boolean \| ReactNode` | `false` | O número grande acima do título, no lugar do ícone: `true` mostra o status HTTP do tipo (404, 403, 500, 503); um nó mostra o que for dado (`"Ops"`). Sem status conhecido (sem conexão, falha de rede), `true` fica no ícone. Padrão: `false`. |
| `icon` | `ReactNode` | — | Ícone no lugar do padrão do tipo (dos `icons` do `KitProvider`). `null` tira. |
| `media` | `ReactNode` | — | Ilustração do app acima de tudo (imagem, SVG), no lugar do ícone e do número. Decorativa: o título diz o que houve. |
| `actions` | `readonly ErrorPageAction[]` | — | As ações, no lugar das padrão: a primeira sai em destaque e as outras, em contorno. `[]` tira todas. Sem a prop, valem "Tentar de novo" (com `onRetry`, nos tipos em que tentar ajuda) e "Voltar ao início" (`homeHref`). @example actions={[{ label: "Pedir acesso", onSelect: requestAccess }, { label: "Trocar de conta", href: "/sair" }]} |
| `homeHref` | `string \| false` | `"/"` | Para onde vai "Voltar ao início". `false` tira a ação. Padrão: `"/"`. |
| `fill` | `boolean` | `true` | Ocupa a altura visível e centra o conteúdo: a do `main` do `AppShell` ou, fora dele, a da tela. `false` deixa a altura do conteúdo (dentro de uma `Page`, de um cartão ou de um painel). Padrão: `true`. |
| `headingLevel` | `HeadingLevel` | `1` | O nível do título. Padrão: `1` (a tela é a página). |
| `children` | `ReactNode` | — | Conteúdo extra abaixo das ações: uma busca, links úteis, o contato do suporte. |
| `classNames` | `ClassNames<ErrorPagePart>` | — | Classes por parte (`errorPageParts`); somam às do kit. |
| `slots` | `Slots<{ media: ErrorPageVars; code: ErrorPageVars; icon: ErrorPageVars; actions: ErrorPageVars; }>` | — | Conteúdo das partes, com a falha já lida (`{ kind, status, detail }`) e o padrão (`renderDefault`): `media`, `code`, `icon` e `actions`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onRetry` | `() => void \| Promise<unknown>` | Liga o "Tentar de novo" nos tipos em que tentar ajuda (servidor, rede, sem conexão, manutenção e falha desconhecida; não em 401, 403 e 404). Devolvendo uma promessa, o botão fica em andamento até ela terminar. |

### Slots

- `slots.media`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ErrorPageVars>`
- `slots.code`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ErrorPageVars>`
- `slots.icon`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ErrorPageVars>`
- `slots.actions`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ErrorPageVars>`

### Partes

- `className`
  - `data-kind` (`"offline" | "network" | "server" | "unauthorized" | "forbidden" | "notFound" | "unknown" | "maintenance"`): O tipo em vigor: o do `status`, senão o do `error` (`errorKind`), senão `unknown`.
  - `data-fill`: A tela ocupa a altura visível (`fill`).
- `classNames.body`
- `classNames.media`
- `classNames.code`
- `classNames.icon`
- `classNames.title`
- `classNames.description`
- `classNames.actions`
- `classNames.action`
- `classNames.content`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ErrorPageAction](https://geminexus.github.io/Reactify/api/tipos/ErrorPageAction.md), [ErrorPageKind](https://geminexus.github.io/Reactify/api/tipos/ErrorPageKind.md), [ErrorPagePart](https://geminexus.github.io/Reactify/api/tipos/ErrorPagePart.md), [ErrorPageVars](https://geminexus.github.io/Reactify/api/tipos/ErrorPageVars.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md).

## Anatomia

- `className`: Raiz
- `classNames.body`: Coluna centrada
- `classNames.media`: Ilustração
- `classNames.code`: Número
- `classNames.icon`: Ícone
- `classNames.title`: Título
- `classNames.description`: Descrição
- `classNames.actions`: Linha das ações
- `classNames.action`: Ação
- `classNames.content`: Conteúdo extra

## Guia

### Props

#### Status: o tipo decide o texto e as ações

`status` aceita o status HTTP (`404`, `403`, `500`, `401`, `503`) ou o tipo (`"notFound"`, `"forbidden"`, `"server"`, `"offline"`, `"maintenance"`). Dele saem título, descrição e ícone, das mensagens do `KitProvider` (pt-BR e en-US), e as ações: "Voltar ao início" (`homeHref`, padrão `"/"`) e, com `onRetry`, "Tentar de novo" só onde tentar ajuda (não em 401, 403 e 404). `code` troca o ícone pelo número grande; `children` entra abaixo das ações (uma busca, links úteis).

```tsx title="nao-encontrada.tsx"
import { Button, ErrorPage, Stack, TextField } from "@geminexus/reactify";
import { SearchIcon } from "lucide-react";
import { useState } from "react";

// A página que não existe: o número grande, a volta ao início e, abaixo, um
// atalho para a pessoa achar o que procurava sem recomeçar do zero.
function PageNotFound() {
  const [query, setQuery] = useState("");
  return (
    <ErrorPage status={404} code homeHref="#inicio">
      <Stack gap="md" align="center">
        <TextField
          label="Buscar na loja"
          labelPlacement="hidden"
          placeholder="Buscar pedidos, clientes, produtos"
          prependIcon={<SearchIcon aria-hidden />}
          value={query}
          onChange={(next) => setQuery(next ?? "")}
        />
        <Stack direction="horizontal" wrap gap="xs" justify="center">
          <Button variant="text" size="sm" href="#pedidos">
            Pedidos
          </Button>
          <Button variant="text" size="sm" href="#clientes">
            Clientes
          </Button>
          <Button variant="text" size="sm" href="#ajuda">
            Central de ajuda
          </Button>
        </Stack>
      </Stack>
    </ErrorPage>
  );
}
```

#### Ações próprias

`actions` troca as padrão por `ActionConfig`: a primeira sai em destaque e as outras, em contorno; `[]` tira todas. Como em toda ação do kit, o `onSelect` que devolve uma promessa deixa o botão em andamento e o `successMessage` avisa o fim. `title` e `description` vencem o texto do tipo.

```tsx title="sem-acesso.tsx"
import { ErrorPage } from "@geminexus/reactify";

// Pedir acesso demora: a promessa deixa o botão em andamento e o
// `successMessage` avisa quando o pedido saiu.
function requestAccess() {
  return new Promise((resolve) => setTimeout(resolve, 1200));
}

function NoAccess() {
  return (
    <ErrorPage
      status={403}
      description="As faturas são da equipe do financeiro. Peça acesso a quem administra a loja."
      actions={[
        {
          label: "Pedir acesso",
          onSelect: requestAccess,
          successMessage: "Pedido enviado para Marina Alves",
        },
        { label: "Voltar aos pedidos", href: "#pedidos" },
      ]}
    />
  );
}
```

#### Tentar de novo

`onRetry` liga o botão na falha do servidor, de rede, sem conexão, na manutenção e na falha desconhecida. Devolvendo uma promessa, o botão gira até ela terminar. Abaixo das ações cabe o código do ocorrido, para a pessoa passar ao suporte.

```tsx title="falha.tsx"
import { CopyButton, ErrorPage, Stack } from "@geminexus/reactify";

// Tentar de novo demora: a promessa do `onRetry` deixa o botão em andamento.
function reload() {
  return new Promise((resolve) => setTimeout(resolve, 1500));
}

function ServerFailure() {
  return (
    <ErrorPage status={500} code onRetry={reload} homeHref="#inicio">
      {/* O código do ocorrido, para a pessoa passar ao suporte. */}
      <Stack gap="xs" align="center">
        <span>Se continuar, informe este código ao suporte:</span>
        <Stack direction="horizontal" gap="xs" align="center">
          <code className="font-mono whitespace-nowrap text-foreground">REQ-7F3A-20418</code>
          <CopyButton value="REQ-7F3A-20418" aria-label="Copiar o código do ocorrido" size="sm" />
        </Stack>
      </Stack>
    </ErrorPage>
  );
}
```

#### Ilustração

`media` põe a ilustração do app no lugar do ícone e do número. Ela é decorativa (fica fora da leitura): o título diz o que houve. Desenhe-a com os tokens de cor para valer nos dois temas. `icon` troca só o ícone, e `null` o tira.

```tsx title="ilustracao.tsx"
import { ErrorPage } from "@geminexus/reactify";

// A ilustração do app no lugar do ícone: decorativa, nas cores dos tokens,
// para valer no tema claro e no escuro.
function EmptyBox() {
  return (
    <svg viewBox="0 0 160 120" width="160" height="120" fill="none" aria-hidden>
      <ellipse cx="80" cy="106" rx="52" ry="6" className="fill-muted" />
      <path
        d="M36 44 80 28l44 16v40l-44 16-44-16V44Z"
        className="fill-card stroke-border"
        strokeWidth="2"
      />
      <path d="M36 44 80 60l44-16M80 60v40" className="stroke-border" strokeWidth="2" />
      <path d="m58 36 44 16v12" className="stroke-primary" strokeWidth="2" strokeLinecap="round" />
      <circle cx="118" cy="22" r="10" className="fill-primary/15 stroke-primary" strokeWidth="2" />
      <path d="M118 17v6m0 4v.5" className="stroke-primary" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function WithIllustration() {
  return (
    <ErrorPage
      status={404}
      media={<EmptyBox />}
      title="Este pedido não está mais aqui"
      description="O PED-1042 foi arquivado há mais de um ano. Os arquivados ficam na busca de pedidos."
      actions={[
        { label: "Buscar nos arquivados", href: "#arquivados" },
        { label: "Voltar aos pedidos", href: "#pedidos" },
      ]}
    />
  );
}
```

### Exemplos

#### A partir de um erro capturado

`error` recebe o erro como veio (o do limite de erro do app, o `useRouteError()` do React Router, o de uma busca): o tipo sai da estrutura dele (`error.status`, falha de rede, sem conexão) e a descrição, do detalhe que ele expõe (`error.detail` ou `error.problem.detail`), nunca da `message` crua. É a mesma classificação do `QueryState` (`errorKind`, de `helpers`).

```tsx title="erro-capturado.tsx"
import { ErrorPage, Page } from "@geminexus/reactify";
import { Component, useState, type ReactNode } from "react";

// O limite de erro do app (ou o do roteador, com `useRouteError()`): entrega
// o erro capturado à `ErrorPage`, que lê o tipo e o detalhe dele.
class AppErrorBoundary extends Component<
  { children: ReactNode; onReset: () => void },
  { error: unknown }
> {
  state: { error: unknown } = { error: undefined };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  render() {
    if (this.state.error === undefined) return this.props.children;
    return (
      <ErrorPage
        error={this.state.error}
        code
        homeHref="#inicio"
        onRetry={() => {
          this.props.onReset();
          this.setState({ error: undefined });
        }}
      />
    );
  }
}

// O erro que a API devolveria: o status decide o tipo e o `detail`, a descrição.
const failures = {
  server: { status: 503, detail: "O serviço de faturas está fora do ar. Tente em alguns minutos." },
  forbidden: { status: 403, detail: "Só o financeiro abre as faturas deste cliente." },
};

function Invoices({ failure }: { failure: keyof typeof failures | null }) {
  // Lança no render, como uma tela que não conseguiu os dados.
  if (failure) throw Object.assign(new Error("Request failed"), failures[failure]);
  return null;
}

function CapturedError() {
  const [failure, setFailure] = useState<keyof typeof failures | null>(null);
  return (
    <AppErrorBoundary onReset={() => setFailure(null)}>
      <Page
        title="Faturas"
        description="Simule a resposta da API: a tela de erro sai do erro capturado."
        actions={[
          { id: "server", label: "Falhar com 503", onSelect: () => setFailure("server") },
          { id: "forbidden", label: "Falhar com 403", onSelect: () => setFailure("forbidden") },
        ]}
      >
        <Invoices failure={failure} />
      </Page>
    </AppErrorBoundary>
  );
}
```

#### Dentro do AppShell

No `main` da casca, a tela ocupa a altura visível e a navegação segue à vista: é o 404 das rotas de dentro do app. Dentro de uma `Page` ou de um cartão, `fill={false}` deixa a altura do conteúdo.

```tsx title="na-casca.tsx"
import { AppBar, AppShell, Drawer, ErrorPage } from "@geminexus/reactify";

import { AppDeExemplo, Marca, Tela, navegacao, telas } from "./loja";

// Dentro da casca, a tela de erro ocupa o `main`: a navegação segue à vista
// e a pessoa sai dali por ela. O endereço que o app não conhece cai no 404.
function InsideShell() {
  return (
    <AppDeExemplo inicial="/relatorios/2019">
      {(caminho) => (
        <AppShell nav={navegacao} appBar={<AppBar brand={<Marca />} />} start={<Drawer />}>
          {caminho in telas ? (
            <Tela caminho={caminho} />
          ) : (
            <ErrorPage
              status={404}
              description="O relatório de 2019 saiu do ar. Os pedidos daquele ano continuam na lista."
              actions={[{ label: "Ver os pedidos", href: "/pedidos" }]}
            />
          )}
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
```

```tsx title="loja.tsx"
import { KitProvider, Page, type LinkRenderer, type NavConfig } from "@geminexus/reactify";
import { FileTextIcon, HouseIcon, PackageIcon, StoreIcon, UsersIcon } from "lucide-react";
import { useCallback, useState, type ReactNode } from "react";

// A navegação da loja de exemplo.
export const navegacao: NavConfig = [
  {
    id: "loja",
    items: [
      { id: "inicio", label: "Início", icon: <HouseIcon aria-hidden />, href: "/inicio" },
      { id: "pedidos", label: "Pedidos", icon: <PackageIcon aria-hidden />, href: "/pedidos" },
      { id: "clientes", label: "Clientes", icon: <UsersIcon aria-hidden />, href: "/clientes" },
      { id: "faturas", label: "Faturas", icon: <FileTextIcon aria-hidden />, href: "/faturas" },
    ],
  },
];

// As telas que o app conhece; qualquer outro endereço é o 404.
export const telas: Record<string, { titulo: string; resumo: string }> = {
  "/inicio": { titulo: "Início", resumo: "O resumo do dia da loja." },
  "/pedidos": { titulo: "Pedidos", resumo: "12 pedidos abertos, 3 para entregar hoje." },
  "/clientes": { titulo: "Clientes", resumo: "248 clientes ativos." },
  "/faturas": { titulo: "Faturas", resumo: "5 faturas vencem esta semana." },
};

export function Marca() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 shrink-0 text-primary" />
      Loja Aurora
    </span>
  );
}

export function Tela({ caminho }: { caminho: string }) {
  const tela = telas[caminho];
  return <Page title={tela.titulo} description={tela.resumo} />;
}

/** O roteador do exemplo: guarda o endereço e o entrega ao kit, sem sair da página. */
export function AppDeExemplo({
  inicial,
  children,
}: {
  inicial: string;
  children: (caminho: string) => ReactNode;
}) {
  const [caminho, setCaminho] = useState(inicial);
  // Estável: um `linkRenderer` novo a cada render redesenharia tudo que lê o kit.
  const linkRenderer = useCallback<LinkRenderer>(
    (href, conteudo, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setCaminho(href);
        }}
      >
        {conteudo}
      </a>
    ),
    [],
  );
  return (
    <KitProvider currentPath={caminho} linkRenderer={linkRenderer}>
      {children(caminho)}
    </KitProvider>
  );
}
```

#### Sem conexão

Sem rede não há para onde voltar: `homeHref={false}` deixa só o "Tentar de novo".

```tsx title="sem-conexao.tsx"
import { ErrorPage } from "@geminexus/reactify";

function reconnect() {
  return new Promise((resolve) => setTimeout(resolve, 1500));
}

// Sem conexão não há para onde voltar: só tentar de novo.
function Offline() {
  return <ErrorPage status="offline" onRetry={reconnect} homeHref={false} />;
}
```

#### Manutenção com previsão

O tipo `"maintenance"` é o app fora do ar de propósito. Diga até quando vai no título e o que está guardado na descrição; o "Tentar de novo" confere se já voltou.

```tsx title="manutencao.tsx"
import { Chip, ErrorPage } from "@geminexus/reactify";
import { ClockIcon } from "lucide-react";

function checkAgain() {
  return new Promise((resolve) => setTimeout(resolve, 1200));
}

// A manutenção programada diz até quando vai e onde acompanhar.
function Maintenance() {
  return (
    <ErrorPage
      status="maintenance"
      title="Voltamos às 6h"
      description="Estamos atualizando o estoque e as entregas. Os pedidos feitos até agora estão guardados."
      onRetry={checkAgain}
      homeHref={false}
    >
      <Chip variant="tonal" color="neutral" prependIcon={<ClockIcon aria-hidden />}>
        Previsão: hoje, das 2h às 6h
      </Chip>
    </ErrorPage>
  );
}
```

## Acessibilidade

- O título é um `<h1>`: a tela de erro é a página. Dentro de uma página que já tem o seu, passe `headingLevel`.
- O ícone e a ilustração são decorativos e ficam fora da leitura; o número grande (`code`) é lido antes do título.
- A tela não usa `role="alert"`: ela é o conteúdo da página, e o leitor de tela a lê ao chegar. Mude o `document.title` no app para o título do estado ("Página não encontrada").
- A volta ao início é um link de verdade (pelo `linkRenderer`); "Tentar de novo" é um botão que fica `aria-busy` e desabilitado enquanto a promessa não termina.
- No celular (abaixo de 28rem do próprio espaço), os botões empilham na largura toda, com alvo de toque inteiro.

## Quando usar e quando não usar

Use quando a página inteira não tem o que mostrar: a rota que não existe, a área sem permissão, o app que não carregou, a queda de conexão, a manutenção.

- Para o erro, o vazio ou o carregando de uma área da página (uma lista, um cartão), use o **QueryState**: a navegação e o resto da tela continuam.
- Para o vazio que não é falha (nenhum pedido ainda), use o **EmptyState**.
- Para um aviso com a tela ainda utilizável, use o **Alert** ou o `banner` do **AppShell**.

## Veja também

- [QueryState](https://geminexus.github.io/Reactify/componentes/query-state.md)
- [EmptyState](https://geminexus.github.io/Reactify/api/EmptyState.md)
- [AppShell](https://geminexus.github.io/Reactify/componentes/app-shell.md)
- [Page](https://geminexus.github.io/Reactify/componentes/page.md)
