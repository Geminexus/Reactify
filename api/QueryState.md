# QueryState

Decide o que a tela de uma query mostra: carregando (esqueleto), erro, vazio
ou o conteúdo. O erro é dito pelo tipo da falha (`errorKind`): sem conexão,
rede, servidor, sessão expirada (401), sem acesso (403), não encontrado
(404) ou desconhecido, cada um com título, dica e ícone das `messages` e dos
`icons`; "Tentar de novo" (com `refetch`) só onde buscar de novo pode
mudar a resposta. Com dado em tela e nova busca em andamento, o conteúdo
fica e aparece a marca "Atualizando" (anunciada por uma região que já
existe antes); `refreshing="fade"` troca a marca pelo conteúdo esmaecido.
Com `filtered`, o vazio é o de busca sem resultado (`emptyFiltered`), com
"Limpar filtros" quando há `onClearFilters`.

```tsx
import { QueryState } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `query` (obrigatória) | `DataStateInput<T>` | — | Estado da busca (`DataStateInput`): o resultado do TanStack Query serve direto. Só `status` é obrigatório; sem `refetch`, o erro não oferece "Tentar de novo". |
| `isEmpty` | `(data: T) => boolean` | — | Diz se o dado, já carregado, conta como vazio. Padrão: lista vazia, `null` ou `undefined`. |
| `empty` | `EmptyConfig` | — | O que o vazio mostra. Padrão: o `emptyTitle` das mensagens. |
| `filtered` | `boolean` | `false` | Há busca ou filtro em vigor: o vazio passa a dizer que nada foi encontrado (o `emptyFiltered`), e não que a coleção está vazia (o `empty`). Padrão: `false`. |
| `emptyFiltered` | `EmptyConfig` | — | O que o vazio mostra com `filtered`. Padrão: o `filteredEmptyTitle` e o `filteredEmptyDescription` das mensagens. |
| `refreshing` | `"mark" \| "fade" \| "none"` | `"mark"` | Como a nova busca aparece com o dado em tela (`isFetching`): `mark`, a marca "Atualizando" no canto; `fade`, o conteúdo esmaece até a resposta chegar, sem marca (filtro e busca que trocam a lista inteira); `none`, nada (o app mostra por conta própria). O anúncio ao leitor de tela sai nos três. Padrão: `"mark"`. |
| `error` | `ErrorStateConfig \| ((info: ErrorInfo) => ErrorStateConfig \| undefined)` | — | O que o erro mostra, por cima do padrão do tipo da falha (título, dica, ícone e ação por `ErrorKind`). Objeto vale para todo erro; função decide por tipo e devolve `undefined` para ficar no padrão: `error={({ kind }) => kind === "unauthorized" ? { action: { label: "Entrar", href: "/entrar" } } : undefined}`. |
| `errorMessage` | `string` | — | Texto do erro genérico (rede, servidor e desconhecido); sem ele, o `loadError` das mensagens do kit. @deprecated Use `error.title`. Continua valendo até a 1.0. |
| `frame` | `EmptyFrame` | — | Moldura do vazio e do erro (`EmptyFrame`; ver `EmptyState.frame`). |
| `headingLevel` | `HeadingLevel` | — | Nível do título do vazio e do erro (`h1`…`h6`); sem ele, o título é um `div`. |
| `skeleton` | `ReactNode \| SkeletonPreset` | — | Esqueleto: um nó (fica numa região "Carregando") ou o objeto de um preset (`{ preset: "list" }`), que já anuncia. O nó `<Skeleton preset>` também já anuncia e entra sem a região de fora. Sem ele (`undefined`), um bloco genérico; `null` ou `false`, nenhum esqueleto (nada é desenhado). |
| `slots` | `QueryStateSlots` | — | Conteúdo de cada estado (`QueryStateSlots`). |
| `children` (obrigatória) | `(data: T) => ReactNode` | — | Desenha o conteúdo com o dado carregado (e não vazio). |
| `className` | `string` | — | Classes extras na raiz do estado que está em tela (o vazio, o erro, o esqueleto ou o envoltório do conteúdo): layout, como margem e posição na grade. Estilo só do quadro vai em `classNames.state`; só do conteúdo, em `classNames.content`. |
| `classNames` | `ClassNames<QueryStatePart>` | — | Classes por parte (`queryStateParts`): `state` é o quadro do vazio, do erro e do sem acesso (o aviso, no erro com o dado antigo em tela); `content`, o envoltório do conteúdo carregado; `icon`, `title`, `description` e `action`, as partes do quadro (no aviso, `description` é a dica e `action` o botão). `refreshing` é a marca "Atualizando" sobre o conteúdo, durante uma nova busca. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onClearFilters` | `() => void` | Limpa a busca e os filtros do app. Com ela, o vazio de `filtered` oferece "Limpar filtros" (no lugar da ação do `emptyFiltered`, como na `DataTable`). |

## Slots

- `slots.loading`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<Record<string, never>>`
- `slots.empty`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ config: EmptyConfig; filtered: boolean; }>`
- `slots.error`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ error: unknown; detail?: string \| undefined; refetch?: (() => unknown) \| undefined; kind: ErrorKind; }>)`
- `slots.forbidden`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ error: unknown; }>`

## Partes

- `className`
  - `data-status` (`"pending" | "error" | "forbidden" | "empty" | "success"`): O estado em tela: carregando, erro, sem acesso (403), vazio ou o conteúdo. Com `skeleton` de preset, o carregando é o `Skeleton` (com o `data-preset` dele), sem este atributo.
  - `data-fetching`: Nova busca em andamento com o conteúdo em tela (`isFetching`).
  - `data-refreshing` (`"mark" | "fade" | "none"`): Como a nova busca aparece (`refreshing`), no envoltório do conteúdo, junto do `data-fetching`.
  - `data-filtered`: O vazio é o de busca ou filtro sem resultado (`filtered`), na raiz do vazio.
  - `data-placeholder`: O conteúdo em tela é o dado de antes, à espera do novo (`isPlaceholderData`).
  - `data-error-kind` (`"offline" | "network" | "server" | "unauthorized" | "forbidden" | "notFound" | "unknown"`): O tipo da falha (`errorKind`), na raiz do erro e do sem acesso: o quadro, o invólucro do erro com o dado antigo em tela e o do estado desenhado por slot.
- `classNames.state`
  - `data-frame` (`"none" | "solid" | "dashed"`): A moldura em vigor do quadro do vazio e do erro (ver `EmptyState.frame`). Não sai no erro com o dado antigo em tela (o aviso não é quadro) nem no invólucro do estado desenhado por slot.
  - `data-layout` (`"block" | "inline"`): A forma do vazio e do erro (`EmptyConfig.layout`; ver `EmptyState.layout`).
- `classNames.content`
- `classNames.refreshing`
- `classNames.icon`
- `classNames.title`
- `classNames.description`
- `classNames.action`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DataStateInput](https://geminexus.github.io/Reactify/api/tipos/DataStateInput.md), [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [EmptyFrame](https://geminexus.github.io/Reactify/api/tipos/EmptyFrame.md), [ErrorInfo](https://geminexus.github.io/Reactify/api/tipos/ErrorInfo.md), [ErrorKind](https://geminexus.github.io/Reactify/api/tipos/ErrorKind.md), [ErrorStateConfig](https://geminexus.github.io/Reactify/api/tipos/ErrorStateConfig.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [QueryStatePart](https://geminexus.github.io/Reactify/api/tipos/QueryStatePart.md), [QueryStateSlots](https://geminexus.github.io/Reactify/api/tipos/QueryStateSlots.md), [SkeletonPreset](https://geminexus.github.io/Reactify/api/tipos/SkeletonPreset.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/QueryState.json](https://geminexus.github.io/Reactify/api/QueryState.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
