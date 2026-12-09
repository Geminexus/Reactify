# E4. Estados e semântica — design

Data: 2026-12-09. Estado: proposta para aprovação do dono. Programa:
`2026-12-09-programa-lista-design.md` (contrato K1; apêndices A, B e C).
Caminhos relativos a `packages/reactify/src/`, salvo indicação.

## Objetivo

1. Estados de busca (`QueryState`) e vazio (`Empty`) com um padrão bom e
   fácil de editar: moldura escolhida, partes separadas do conteúdo, nível de
   título, erro dito pelo tipo da falha e um `EmptyState` que serve sem query.
2. `headingLevel` nos títulos de `Dialog`, `Popover`, `Page`, `Alert` e
   `Toast`, no mesmo formato do `Card`.
3. Cada conteúdo montado uma vez só em `DataTable`, `Pagination` e
   `BottomNav`; a posição por largura sai do CSS.
4. O tipo das props segue o elemento desenhado (`Chip`, `Card`, `Drawer`,
   `Button`), e nenhum `description` que aceita `ReactNode` fica dentro de
   `<p>`.

## Escopo

- `EmptyState` público; `QueryState` passa a desenhar os estados com ele.
- Moldura `frame`, `headingLevel`, `classNames` de `state` e `content`,
  `queryStateStates`.
- Erro por tipo (`errorKind`, público em `helpers`), com título e dica nas
  `messages` e sobrescrita por `error`.
- Tipo `HeadingLevel` no vocabulário, aplicado a `Card`, `EmptyState`,
  `QueryState`, `Dialog`, `Popover`, `Page`/`PageHeader`, `Alert` e `Toast`.
- Montagem única: rótulo de coluna, ordenação e "marcar a página" da
  `DataTable`; resumo da `Pagination`; rótulo e contagem da `BottomNav`
  (`NavItemLabel`).
- Tipos de `Chip`, `Card`, `Drawer` e `Button`; `description` em `div` no
  `Dialog` (caixa e sheet), `Popover`, `PageHeader`, `FieldDescription` e
  `EmptyDescription`.

## Fora

- `headingLevel` em `CodeBlock`, `RepeatItem` e seção da `NavList` (apêndice
  B; não estão na lista da E4): ficam para a E9 ou para quem tocar a peça.
- O `<p>` do parágrafo do `Markdown` (`markdown-elements.tsx:245`): não é
  `description`; fica como está.
- `useOnline`, faixa offline e nova tentativa ao reconectar (E6; a
  biblioteca de busca do app já tenta de novo).
- `Parts` e `States` das demais peças (E3b). Só nascem aqui os de
  `QueryState` e `EmptyState`, porque esta entrega cria os `data-*` deles.
- Variante fixa do botão do vazio (`query-state.tsx:172`, natureza E).

## Estado atual (medido em `4d3b816f`)

- `primitives/empty.tsx`: `Empty` com `border-dashed` sem largura de borda; o
  `QueryState` soma `border` e a moldura sai tracejada em todo estado
  (`query-state.tsx:154`, `:322`, `:339`). `EmptyTitle` é `div` sem nível;
  `EmptyDescription` desenha `div`, mas o tipo diz `ComponentProps<"p">`.
- `QueryState`: `className` vai à raiz do estado em tela, inclusive ao
  invólucro do conteúdo (`:373`); `classNames` cobre só `icon`, `title`,
  `description` e `action`. `EmptyConfig.title` e `description` são
  `string` (`:33-34`). O erro conhece só o 403 (`errorStatus`); o resto vira
  `loadError` + o `detail` do servidor. Sem `States`.
- `lib/error-detail.ts`: `errorStatus` e `errorDetail` por estrutura, sem
  classificar a falha.
- `Card` (`card.tsx:107`): `headingLevel?: 2 | 3 | 4`; com ele, título em
  `h2`–`h4` e raiz `<section aria-labelledby>`; sem ele, `div` e `div`.
- Base UI 1.9: `Dialog.Title`, `Popover.Title` e `Drawer.Title` desenham
  `h2`; `Description`, `p`. Todos passam por `useRenderElement`: `render`
  troca o elemento e o `id` continua sincronizado com o
  `aria-labelledby`/`aria-describedby` do popup (conferido em
  `node_modules/@base-ui/react/dialog/title/DialogTitle.mjs` e
  `popover/title/PopoverTitle.mjs`).
- `PageHeader`: `h1` fixo (`page-header.tsx:120`) e descrição em `<p>`
  (`:141`). `Alert` (`alert.tsx:582`) e `Toast` (`toast.tsx:162`): título em
  `div`. `FieldDescription` (`primitives/field.tsx:129`): `<p>` com `hint`
  `ReactNode`.
- Montado duas vezes, um dos dois escondido por CSS:
  - `DataTable`: `CardLabel` repete o cabeçalho em cada célula de prioridade
    2 (`row-card.tsx:87-93`) e na linha de totais (`:304`); a ordenação
    existe no `<thead>` (botões) e no `CardSortSelect` (`:104-144`, um
    `Select` do Base UI, que injeta `<style>`: K5); "marcar a página" existe
    no `SelectAllHeader` e no `CardPageCheckbox` (`table-parts.tsx:323-353`).
  - `Pagination`: resumo e janela de números, cada um `hidden` numa largura
    (`pagination.tsx:374`, `:382`); o resumo é a região viva e some
    (`display: none`) a partir de `sm`.
  - `BottomNav`: cópia invisível em negrito do rótulo para reservar a
    largura (`bottom-nav.tsx:217-222`); `NavItemLabel` com rótulo visível
    `aria-hidden` mais o nome inteiro em `sr-only` (`nav-badge.tsx:45-49`).
- Tipos: `Chip` declara `ComponentProps<"span">` sem `ref` e desenha
  `button` ou link (`chip.tsx:35`); `Card` declara `div` e desenha
  `section` com `headingLevel` (`card.tsx:80`); `Drawer` declara `aside` e,
  temporária, desenha o `div` do sheet (`drawer.tsx:94`, `:416`); `Button`
  declara as props de `<button>` também com `href` (`button.tsx:155`).

## Desenho

### 1. `HeadingLevel` (vocabulário)

```ts
// foundations/vocabulary.ts
/** Nível de um título: o `h1`…`h6` que a peça desenha. */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

// lib/heading.ts (interno)
export function headingTag(level: HeadingLevel): `h${HeadingLevel}`;
```

Padrão do kit, o mesmo do `Card`: com `headingLevel`, o título é o `h{n}`;
sem ele, cada peça mantém o elemento de hoje (`div` em `Card`, `EmptyState`,
`Alert` e `Toast`; `h2` em `Dialog` e `Popover`; `h1` na `Page`). O `Card`
troca `2 | 3 | 4` por `HeadingLevel`.

### 2. `EmptyState`

Arquivo novo `components/feedback/empty-state/empty-state.tsx`, sobre o
primitivo `Empty` (que perde o `border-dashed` fixo: a moldura vira prop).

```ts
export type EmptyFrame = "none" | "solid" | "dashed";

export const emptyStateParts = ["icon", "title", "description", "action", "content"] as const;
export type EmptyStatePart = (typeof emptyStateParts)[number];

export const emptyStateStates = [
  {
    part: "root",
    attr: "data-frame",
    values: ["none", "solid", "dashed"],
    when: "A moldura em vigor: a prop, o padrão ou a do contexto (sem moldura dentro de um `Card`).",
  },
] as const satisfies readonly StateAttribute<EmptyStatePart>[];

export interface EmptyStateProps
  extends Omit<ComponentProps<"div">, "title" | "children">, KitCommonProps {
  /** Ícone ou ilustração acima do título. Decorativo. */
  icon?: ReactNode;
  title: ReactNode;
  /** Por quê e o que fazer. Vai num `div` (aceita bloco). */
  description?: ReactNode;
  /** A ação que resolve (`ActionConfig` sem `id`). */
  action?: EmptyAction;
  /**
   * Moldura. `solid`: fio de 1px. `dashed`: tracejada (área de soltar).
   * `none`: sem fio. Padrão: `none` dentro de um `Card`, `solid` fora.
   */
  frame?: EmptyFrame;
  /** Nível do título; sem ele, o título é um `div`. */
  headingLevel?: HeadingLevel;
  classNames?: ClassNames<EmptyStatePart>;
  /** Conteúdo extra abaixo da ação (um link de ajuda, um segundo botão). */
  children?: ReactNode;
}
```

- `EmptyConfig` (o `empty` do `QueryState`, da `List` e da `DataTable`)
  passa a ser `Pick<EmptyStateProps, "icon" | "title" | "description" |
  "action">`: `title` e `description` aceitam `ReactNode` (apêndice C,
  `query-state.tsx:33-34`).
- Chave `EmptyState` no `KitDefaults`: `frame`, `headingLevel`, `className`,
  `classNames`. Vale também para os estados que o `QueryState`, a `List` e a
  `DataTable` desenham, porque todos passam pelo `EmptyState`.
- Props nativas e `ref` na raiz; `role` passa (o erro usa `role="alert"`).

```tsx
// @example mínimo
<EmptyState title="Nenhum pedido hoje" />

// @example avançado
<EmptyState
  icon={<InboxIcon aria-hidden />}
  title="Nenhum pedido hoje"
  description="Os pedidos aparecem aqui assim que entram."
  action={{ label: "Novo pedido", icon: <PlusIcon aria-hidden />, href: "/pedidos/novo" }}
  frame="none"
  headingLevel={2}
  classNames={{ title: "text-heading" }}
/>
```

### 3. Erro por tipo

```ts
// lib/error-detail.ts (público em helpers)
export type ErrorKind =
  | "offline" // sem status e `navigator.onLine === false`
  | "network" // sem status, falha de rede (TypeError do fetch, `code: "ERR_NETWORK"`, status 0)
  | "server" // 5xx
  | "unauthorized" // 401
  | "forbidden" // 403
  | "notFound" // 404
  | "unknown"; // o resto (outros 4xx, erro sem forma conhecida)

export function errorKind(error: unknown, options?: { online?: boolean }): ErrorKind;
```

`online` existe para o teste; o padrão lê `navigator.onLine` (no servidor,
`true`). O status vem de `errorStatus` (`error.status` ou
`error.problem.status`), como hoje.

Padrão por tipo (textos novos nas `messages`, em pt-BR e en-US):

| Tipo           | Título (chave)        | Dica (chave)                          | Ícone (`icons`) | Tentar de novo |
| -------------- | --------------------- | ------------------------------------- | --------------- | -------------- |
| `offline`      | `offlineTitle`        | `offlineHint`                         | `offline` (novo) | sim           |
| `network`      | `loadError`           | `networkErrorHint`                    | `danger`        | sim            |
| `server`       | `loadError`           | `serverErrorHint`                     | `danger`        | sim            |
| `unauthorized` | `sessionExpiredTitle` | `sessionExpiredHint`                  | `forbidden`     | não            |
| `forbidden`    | `noAccessTitle`       | `noAccessDescription`                 | `forbidden`     | não            |
| `notFound`     | `notFoundTitle`       | `notFoundHint`                        | `notFound` (novo) | não          |
| `unknown`      | `loadError`           | —                                     | `danger`        | sim            |

Textos propostos: "Sem conexão" / "Confira a internet e tente de novo.";
"Verifique sua conexão e tente de novo."; "Tente de novo em instantes.";
"Sessão expirada" / "Entre de novo para continuar."; "Não encontrado" /
"O item pode ter sido removido ou o endereço mudou." Chaves planas, uma por
texto, para o app trocar uma só pelo `KitProvider`.

A descrição em tela, nesta ordem: `error.hint` do app, o `detail` do servidor
(`errorDetail`), a dica do tipo. A `error.message` crua continua sem
aparecer.

### 4. `QueryState`

```ts
export interface ErrorStateConfig {
  title?: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  /** Troca o "Tentar de novo"; `null` tira a ação. */
  action?: EmptyAction | null;
}

export interface ErrorInfo {
  kind: ErrorKind;
  error: unknown;
  status?: number;
  detail?: string;
}

export const queryStateParts = [
  "state", // a raiz do vazio, do erro e do sem acesso (o `EmptyState`)
  "content", // o invólucro do conteúdo carregado
  "refreshing", // a marca "Atualizando"
  "icon",
  "title",
  "description",
  "action",
] as const;

export const queryStateStates = [
  {
    part: "root",
    attr: "data-status",
    values: ["pending", "empty", "error", "success"],
    when: "O estado em tela, na raiz de cada estado (esqueleto, vazio, erro ou conteúdo).",
  },
  {
    part: "state",
    attr: "data-error-kind",
    values: ["offline", "network", "server", "unauthorized", "forbidden", "notFound", "unknown"],
    when: "O tipo da falha (`errorKind`), no erro.",
  },
] as const;

export interface QueryStateProps<T> extends KitCommonProps {
  // …as de hoje, mais:
  /** Moldura do vazio e do erro (ver `EmptyState.frame`). */
  frame?: EmptyFrame;
  /** Nível do título do vazio e do erro. */
  headingLevel?: HeadingLevel;
  /**
   * O que o erro mostra, por cima do padrão do tipo. Objeto vale para todo
   * erro; função decide por tipo e devolve `undefined` para ficar no padrão.
   */
  error?: ErrorStateConfig | ((info: ErrorInfo) => ErrorStateConfig | undefined);
  /** @deprecated Use `error.title`. Continua valendo até a 1.0. */
  errorMessage?: string;
}
```

- `className` continua na raiz de cada estado (layout: margem, posição na
  grade). Estilo só do quadro vai em `classNames.state`; só do conteúdo, em
  `classNames.content`.
- Os slots ficam: `slots.error` recebe `{ error, detail, refetch, kind }`;
  `slots.forbidden` continua para o 403. Todo padrão segue substituível.
- O 403 passa a usar o mesmo caminho dos tipos (tabela acima); o slot
  `forbidden` continua vencendo o `error`.
- Erro com o dado antigo em tela (o `Alert` de hoje): título e dica do tipo.

```tsx
// @example mínimo (o de hoje, sem mudança)
<QueryState query={ordersQuery}>{(orders) => <OrderList orders={orders} />}</QueryState>

// @example avançado
<QueryState
  query={ordersQuery}
  headingLevel={2}
  frame="none"
  empty={{ title: "Nenhum pedido hoje", action: { label: "Novo pedido", href: "/pedidos/novo" } }}
  error={({ kind }) =>
    kind === "unauthorized" ? { action: { label: "Entrar", href: "/entrar" } } : undefined
  }
  classNames={{ state: "bg-muted/40" }}
>
  {(orders) => <OrderList orders={orders} />}
</QueryState>
```

A página 404 do app: `<EmptyState headingLevel={1} title="Página não
encontrada" … />`, sem query fingida.

### 5. `headingLevel` em mais peças

| Peça                   | Sem a prop (hoje) | Com a prop                                     |
| ---------------------- | ----------------- | ---------------------------------------------- |
| `Dialog` (caixa e sheet) | `h2` do Base UI | `render={<hN />}` no `Title`                    |
| `Popover`              | `h2` do Base UI   | `render={<hN />}` no `Title`                    |
| `Page` / `PageHeader`  | `h1`              | `hN` (página dentro de painel, detalhe)         |
| `Alert`                | `div`             | `hN`                                            |
| `Toast`                | `div`             | `hN` (por chamada, em `ToastOptions`, e na chave `Toast`) |

Nada muda para quem não passa a prop.

### 6. `description` fora de `<p>`

- `Dialog` (caixa e sheet) e `Popover`: `Description` com `render={<div />}`
  (o `id` e o `aria-describedby` seguem do Base UI).
- `PageHeader`: `<p>` vira `div`.
- `FieldDescription` (`primitives/field.tsx`): `<p>` vira `div` (a `hint`
  aceita `ReactNode`). Os seletores `[[data-variant=legend]+&]` e
  `nth-last-2:` não dependem da tag.
- `EmptyDescription`: só o tipo, para `ComponentProps<"div">`.

### 7. Montagem única

Regra: um nó por conteúdo; a largura decide a posição e a aparência pelo CSS
de contêiner. Quando a outra largura precisa só de texto de apoio, o texto
sai de um pseudo-elemento (`content: attr(data-…)`), que não duplica nó.
`aria-hidden` num segundo nó só vale para conteúdo não interativo; nenhum
caso desta entrega precisou dele.

| Caso | Técnica | Custo |
| ---- | ------- | ----- |
| Rótulo da coluna no cartão (`CardLabel`) e na linha de totais | O `td` ganha `data-label` com o texto do cabeçalho; no cartão, `@max-2xl:before:content-[attr(data-label)]` desenha o rótulo. O texto gerado entra na árvore acessível, como o `span` de hoje. | O rótulo precisa ser texto: usa o `textValue` do cabeçalho quando a E3b o tornar `ReactNode`. Estilo do rótulo por `before:` em `classNames.cell`. |
| Ordenação (`<thead>` + `CardSortSelect`) | No cartão, o `<thead>` vira a barra do cartão (`@max-2xl:block`; `tr` em linha que quebra; `th` sem ordenação some). Os botões de ordenar do cabeçalho são os mesmos; ganham alvo de 44px no cartão e o estado da ordem no nome acessível (texto `sr-only`), porque o `aria-sort` do `th` não vale fora do layout de tabela. "Ordenar por" aparece só no cartão. Sai o `CardSortSelect`. | Mudança de UX no celular: seletor vira botões que alternam crescente, decrescente e sem ordem. Some um `Select` do Base UI por tabela (menos um `<style>` injetado, K5). Sem dados (vazio, erro), não há barra, como já não há cabeçalho na tabela larga. |
| "Marcar a página" (`SelectAllHeader` + `CardPageCheckbox`) | Um `Checkbox` só, no `th` do cabeçalho, dentro de um `<label>` cujo texto é `sr-only` na tabela e visível no cartão (`sr-only @max-2xl:not-sr-only`, o padrão que a linha de totais já usa). Na barra do cartão, fica antes da ordenação. | O "marcar a página" do cartão sai da linha do resumo e vai para a barra; o "Selecionar os N" segue no resumo. As `play` que procuram a caixa pelo texto continuam achando (mesmo nome). |
| Resumo da `Pagination` | O resumo e a janela de números são conteúdos diferentes (texto e botões). O resumo vira o nó único da posição para o leitor de tela: sempre montado, `sr-only` quando a janela aparece (em vez de `hidden`), e é a única região viva. | Nenhum custo visual; a posição passa a ser anunciada em toda largura. A região viva segue a regra da E1 (montada antes do texto). |
| Rótulo da `BottomNav` (negrito reservado) | A cópia invisível vira `::after` do `grid`, com `content: attr(data-text)`, `invisible`, `font-semibold` e altura 0, na mesma célula. Texto gerado invisível não entra na árvore acessível. | O rótulo precisa ser texto (`textValue` quando a E2/E3b o tornar `ReactNode`). |
| `NavItemLabel` com contagem | Um nó: o rótulo visível fica na árvore acessível e só a contagem vai em `sr-only` como sufixo (`messages.navItemCount(count)`, "3 pendentes"). | Mensagem nova; a ordem rótulo → contagem fica fixa (idioma com ordem inversa usa o slot do item). `navItemWithCount` continua para o nome do rail (`navItemName`). |

### 8. Tipos que seguem o elemento

- **`Chip`:** união por forma. Estático: props de `span` e
  `ref: Ref<HTMLSpanElement>`; `onClick`: props de `button` (sem `type`
  diferente de `button`) e `Ref<HTMLButtonElement>`; `href`: props de `a`
  (`target`, `rel`, `download`) e `Ref<HTMLAnchorElement>`. Hoje o `ref` nem
  existe na raiz (K1).
- **`Card`:** `ComponentProps<"section">` (atributos de `HTMLElement`) e
  `ref: Ref<HTMLElement>`, porque a raiz é `div` ou `section`.
- **`Drawer`:** `HTMLAttributes<HTMLElement>` e `Ref<HTMLElement>`; o TSDoc diz
  que, temporária, as props vão ao painel do sheet.
- **`Button`:** eixo novo por `href`. Sem `href`: props de `<button>` e
  `Ref<HTMLButtonElement>`. Com `href`: props de `<a>` (`target`, `rel`,
  `download`, `hrefLang`, `referrerPolicy`), sem `type`/`form`/`formAction`,
  e `Ref<HTMLAnchorElement>`. Combina com a união `TextButtonProps |
  IconButtonProps` que já existe. Com `render`, vale o de hoje.

Erro que hoje passa calado (`<Button href="/x" type="submit">`) deixa de
compilar: sai no changeset.

## Comportamento

### Teclado e leitor de tela

- `EmptyState`: sem papel próprio; com `headingLevel`, o título entra na
  navegação por títulos. O erro do `QueryState` segue `role="alert"`; o vazio,
  sem papel (não interrompe).
- `Dialog`/`Popover` com `headingLevel`: o nome acessível do popup continua
  vindo do título (o `id` é do Base UI).
- `DataTable` no cartão: Tab passa pela caixa "marcar a página" e pelos
  botões de ordenar, na ordem da barra; cada botão diz a coluna e a ordem
  atual. Na tabela larga, nada muda (`aria-sort` no `th`).
- `Pagination`: a posição ("Página 3 de 12") é lida e anunciada em toda
  largura; os números seguem com `aria-current="page"`.
- `BottomNav`/`NavItemLabel`: o nome continua "Pedidos, 3 pendentes", agora
  com o texto do rótulo uma vez só no DOM.

### Responsivo (390 / 820 / 1440)

- `EmptyState`: padding menor abaixo de `sm` se a crítica de UX pedir (o
  `p-12` de hoje aperta em 390); título e descrição quebram, sem corte.
- `DataTable`: a troca tabela/cartão continua no `@2xl` do contêiner. Em 390,
  a barra do cartão quebra em linhas (caixa, "Ordenar por", botões); nada
  rola na horizontal.
- `Pagination` e `BottomNav`: sem mudança visual.

## Decisões em aberto (com recomendação)

1. **Moldura padrão.** Recomendo pelo contexto: `none` dentro de `Card`,
   `solid` fora; `dashed` só pedida. O tracejado hoje lê como área de soltar e
   como `readonly` no vocabulário dos campos.
2. **Faixa do `HeadingLevel`.** Recomendo `1`–`6` num tipo só (o `Card` passa
   a aceitar `1`, `5` e `6`, sem dano). Alternativa: `1`–`4`.
3. **401 como tipo.** Recomendo incluir, sem "Tentar de novo" (o app troca a
   ação por "Entrar" via `error`).
4. **Ordem da descrição do erro.** Recomendo `error.hint` > `detail` do
   servidor > dica do tipo.
5. **`errorMessage`.** Recomendo `@deprecated` sem aviso no console até a
   1.0; `DataTable` e `List` passam a repassar `error`.
6. **Ordenação no cartão.** Recomendo o cabeçalho como barra do cartão
   (botões) e tirar o `Select`. Alternativa: manter o `Select` como exceção
   documentada à montagem única.
7. **"Marcar a página" no cartão.** Recomendo subir para a barra do cartão,
   junto da ordenação.
8. **Contagem do item de nav.** Recomendo a mensagem nova `navItemCount`
   (sufixo), mantendo `navItemWithCount` para o nome do rail.
9. **`Toast.headingLevel`.** Recomendo por chamada e na chave `Toast` do
   `KitDefaults`.
10. **Lugar do `EmptyState` no site.** Recomendo uma seção na página do
    `QueryState` (com `api: ["QueryState", "EmptyState"]`), não página
    própria.

## Testes (rápidos, só onde há lógica)

- `lib/error-detail.test.ts` (novo): `errorKind` por tabela (401, 403, 404,
  500, 503, `problem.status`, `TypeError` sem status online e offline,
  `code: "ERR_NETWORK"`, objeto sem forma). Valor esperado literal.
- `query-state.test.tsx`: 5xx mostra a dica de servidor; offline mostra
  "Sem conexão"; 404 e 401 sem "Tentar de novo"; `error` em função troca a
  ação de um tipo e deixa os outros no padrão; `headingLevel` dá o título
  com `role="heading"` e o nível; `frame` dentro de `Card` resolve `none`
  (`data-frame`).
- `dialog.test.tsx` e `popover.test.tsx`: com `headingLevel={3}`, o popup
  segue nomeado pelo título e o título é `heading` de nível 3 (protege o
  `render` do Base UI).
- `data-table-selection.test.tsx`: uma caixa "marcar a página" só
  (`getAllByRole`), e marcar por ela marca a página (regressão da montagem
  dupla). `data-table.test.tsx`: ordenar pelo botão do cabeçalho; os testes
  que usavam o `Select` do cartão passam a usar o botão.
- `nav-list.test.tsx`/`bottom-nav.test.tsx`: ajustar o nome com contagem, se
  algum teste depender da estrutura.
- Tipos: `@ts-expect-error` em `chip.test.tsx` (props de botão em chip
  estático) e no teste do `Button` (`href` com `type="submit"`).
- Sem teste para `Pagination`, `BottomNav` (só CSS), `Alert`, `Toast` e
  `Page` (troca de tag sem lógica). Nenhum e2e.
- Story nova só do `EmptyState` (peça visual nova), sem `play`. As `play`
  existentes de `data-table-selection.stories.tsx` são ajustadas se algum
  seletor mudar (nenhuma é removida).

## Documentação mínima

- TSDoc de toda prop nova (`frame`, `headingLevel`, `error`, `classNames`
  novas, `ErrorKind`, `errorKind`, `EmptyState`).
- `apps/docs/content/pt-BR/componentes/query-state.doc.tsx`: `EmptyState` na
  `api`, um exemplo "vazio sem busca" e um de erro por tipo.
- As páginas de `Dialog`, `Popover`, `Page`, `Alert` e `Toaster` só ganham a
  prop na tabela gerada; sem exemplo novo.
- `make docs:agent-guide` no fim.

## Tasks (em ordem; arquivos disjuntos onde dá)

Base: a branch da E4 sai depois da E3b mesclada (E2 e E3b tocam
`bottom-nav.tsx`, `data-table.tsx` e `table-view.tsx`).

1. **Vocabulário, erro por tipo e textos.** `foundations/vocabulary.ts`
   (`HeadingLevel`), `lib/heading.ts` (novo), `lib/error-detail.ts`,
   `lib/error-detail.test.ts` (novo), `lib/messages.ts`,
   `lib/messages/en-US.ts` (chaves dos tipos e `navItemCount`),
   `lib/icons.tsx` (`offline`, `notFound`), `helpers.ts`,
   `helpers.test.ts`. Todas as chaves de `messages` desta entrega entram aqui.
2. **`EmptyState` e `QueryState`** (depois da 1). `primitives/empty.tsx`,
   `components/feedback/empty-state/empty-state.tsx` (novo),
   `components/feedback/query-state/query-state.tsx` e o teste,
   `lib/kit-defaults.tsx` (chaves `EmptyState` e `QueryState`), `index.ts`,
   story `apps/storybook/stories/feedback/empty-state.stories.tsx`, página do
   `QueryState` e exemplos.
3. **`headingLevel` e `description` nas sobreposições e avisos** (depois da
   1; paralela à 2). `components/overlay/dialog/dialog.tsx`,
   `components/overlay/popover/popover.tsx`,
   `components/shell/page/page.tsx`, `page-header.tsx`,
   `components/feedback/alert/alert.tsx`,
   `components/feedback/toast/toast.tsx`, `primitives/field.tsx`, testes de
   `Dialog` e `Popover`.
4. **Montagem única da `DataTable`** (paralela à 2 e à 3). `row-card.tsx`,
   `table-parts.tsx`, `table-view.tsx`, `data-table.tsx` (tirar o
   `CardSortSelect`), os testes da tabela e as `play` afetadas.
5. **`Pagination`, `BottomNav` e `NavItemLabel`** (depois da 1).
   `navigation/pagination/pagination.tsx`, `shell/bottom-nav/bottom-nav.tsx`,
   `shell/nav/nav-badge.tsx`.
6. **Tipos** (depois da 1). `content/chip/chip.tsx`, `content/card/card.tsx`
   (`HeadingLevel`), `shell/drawer/drawer.tsx`,
   `actions/button/button.tsx`, testes de tipo.
7. **Fechamento** (depois da 2 e da 4). Repasse de `error` em
   `components/data/list/list.tsx` e `data-table/data-table.tsx` (uma linha
   cada); crítica de UX do `EmptyState` e da barra do cartão em
   390/820/1440 (skill `impeccable`); `make docs:agent-guide`; changeset.

Cada task: `make check:fast PATHS=…` dos seus arquivos.

## Changeset previsto

Minor (pacote em 0.x):

- Novo: `EmptyState`, `errorKind`/`ErrorKind` em `helpers`, `HeadingLevel`,
  prop `headingLevel` em `Dialog`, `Popover`, `Page`, `PageHeader`, `Alert`,
  `Toast`, `QueryState`; `frame`, `error` e partes `state`, `content`,
  `refreshing` no `QueryState`; mensagens e ícones dos tipos de erro.
- Mudança visual: o vazio e o erro perdem o fio tracejado (fio cheio fora de
  cartão, sem fio dentro); no celular, a `DataTable` ordena por botões na
  barra do cartão, onde também fica "marcar a página".
- Mudança de DOM: `description` em `div` (`Dialog`, `Popover`, `PageHeader`,
  `hint` dos campos); `NavItemLabel` com um nó só; rótulo de coluna do cartão
  por pseudo-elemento; resumo da `Pagination` sempre montado.
- Tipos mais estritos: `Button` com `href` não aceita props de `<button>`;
  `Chip` tipa as props pelo elemento e ganha `ref`; `EmptyConfig.title`
  aceita `ReactNode`. `errorMessage` fica `@deprecated`.
