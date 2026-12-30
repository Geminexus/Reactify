# ErrorPage

A tela inteira de um estado do app: página que não existe, sem acesso,
falha do servidor, sem conexão, manutenção. O `status` (ou o `error`
capturado) decide título, descrição, ícone e ações, com os textos das
`messages` do `KitProvider`; cada parte se troca por prop. É o desenho de
tela cheia do erro do `QueryState` (a mesma classificação, `errorKind`):
numa área da página, use o `QueryState`; quando a página inteira não tem o
que mostrar, esta.

Centrada na altura visível (a do `main` do `AppShell` ou a da tela);
`fill={false}` dentro de uma `Page` ou de um cartão. O título é um `<h1>`
(`headingLevel`). A raiz é contêiner: abaixo de 28rem do próprio espaço, os
botões empilham na largura toda.

```tsx
import { ErrorPage } from "@geminexus/reactify";
```

## Props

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

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onRetry` | `() => void \| Promise<unknown>` | Liga o "Tentar de novo" nos tipos em que tentar ajuda (servidor, rede, sem conexão, manutenção e falha desconhecida; não em 401, 403 e 404). Devolvendo uma promessa, o botão fica em andamento até ela terminar. |

## Slots

- `slots.media`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ErrorPageVars>`
- `slots.code`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ErrorPageVars>`
- `slots.icon`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ErrorPageVars>`
- `slots.actions`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ErrorPageVars>`

## Partes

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

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/ErrorPage.json](https://geminexus.github.io/Reactify/api/ErrorPage.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
