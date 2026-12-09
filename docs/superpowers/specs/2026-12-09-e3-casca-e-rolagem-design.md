# E3 — Casca e rolagem (K6) — design

Data: 2026-12-09. Estado: proposta para aprovação do dono. Programa:
[`2026-12-09-programa-lista-design.md`](2026-12-09-programa-lista-design.md)
(contrato K6, entrega E3, apêndice G, pendência 3 da configuração).

Depende de: **E1** mesclada (`AppShellState.scroll`, o modo de rolagem em
vigor, e o `mainRef` documentado como "sempre o `<main>`"; folha do sonner no
`theme.css`) e, só para a task da `List`, **E2** mesclada (a `List`
composta). Caminhos relativos a `packages/reactify/src/`.

## Objetivo

A geometria da casca (quem rola, o que a `AppBar`, o rodapé e a `BottomNav`
cobrem, a área segura do aparelho) passa a ser publicada **uma vez**, para a
página inteira: variáveis no `:root` (que portais e o `Toaster` herdam) e um
hook público. Toda peça flutuante, presa (`sticky`) ou que observa a rolagem
a consome: o `Toaster`, os posicionadores, a rolagem ao topo, o rolador da
`DataTable` e a rolagem infinita da `List`. A mesma escrita no `<html>`, em
camadas, resolve a pendência 3 da configuração.

## Estado atual (medido em 2026-12-09)

- As variáveis da casca (`--shell-bottom-inset`, `--shell-sticky-top`,
  `--shell-sticky-bottom`) ficam no `style` da raiz do `AppShell`
  (`app-shell.tsx:314-319`) e `--shell-main-height` no `main`
  (`app-shell.tsx:149-163`). O conteúdo em portal (popover, menu, tooltip) e
  o `Toaster` não as herdam.
- O `Toaster` é montado pelo `KitProvider` (`kit-provider.tsx:442`), fora do
  `AppShell`. O `position` é escalar (`toaster-host.tsx:14`) e o deslocamento
  é o do sonner (24px; 16px abaixo de 600px): no celular o toast sai por
  baixo da `BottomNav`.
- Os seis posicionadores (`primitives/popover.tsx:39`, `select.tsx:82`,
  `combobox.tsx:108`, `tooltip.tsx:46`, `dropdown-menu.tsx:44`,
  `context-menu.tsx:45`) usam o `collisionPadding` padrão do Base UI (5px):
  o menu cobre a `AppBar` e a `BottomNav`, e o `--available-height` do
  `Select` e do menu ignora as duas. Os seis são `legacy` no
  `primitives/registry.json`.
- A troca de `scrollKey` leva ao topo sempre (`use-shell-main.ts:30-39`),
  inclusive no voltar do navegador, por cima da restauração do roteador.
- A `DataTable` com `stickyHeader` rola por dentro até `70dvh`
  (`table-view.tsx:61-62`), medida da tela, não do `main`.
- Sem área segura: `app-bar.tsx:97-101`, link de pular
  (`app-shell.tsx:348`), caixa da `mobileNav` (`app-shell.tsx:425`), `Drawer`
  temporária (`drawer.tsx:414-426`, sobre o `Sheet` de `sheet.tsx:67`).
- `BOTTOM_NAV_INSET` (`bottom-nav.tsx:32`) sai pela raiz (`index.ts:162`,
  `export *`) e só o kit o usa.
- O kit não usa `IntersectionObserver` em lugar nenhum. A medida de tamanho é
  um `ResizeObserver` só, compartilhado (`lib/resize-store.ts`).
- Pendência 3: na primeira aplicação, o provider da raiz passa
  `rootStateFootprint` (`kit-init.ts:166-187`) como estado anterior
  (`kit-provider.tsx:514`) e tira do `<html>` toda chave que o kit pode
  escrever e a config dele não tem, inclusive o que o app pôs ali.

## Escopo

1. Geometria publicada: variáveis no `:root`, store, hook
   `useShellGeometry()` e a regra de dono (duas cascas, SSR).
2. `Toaster` acima da casca, com `position` por breakpoint.
3. `collisionPadding` dos seis posicionadores pela casca; área segura na
   `AppBar`, na caixa da `mobileNav`, no link de pular e na `Drawer`
   temporária.
4. `restoreScroll` no `AppShell`: o voltar/avançar não vai mais ao topo.
5. O rolador da `DataTable` segue o `main` da casca.
6. `useInView` público e rolagem infinita na `List` (`hasMore`,
   `onEndReached`, `loadingMore`, `loadMoreError`, `endLabel`).
7. Pendência 3: escrita em camadas no `<html>`.

## Fora do escopo

- Botão "voltar ao topo" pronto: sai de graça do hook (`scrollToTop`).
- Teclado virtual: as medidas seguem o layout viewport (ver Comportamento).
- Medir a altura de uma `mobileNav` própria do app: a folga segue a constante
  da `BottomNav`, como hoje.
- Área segura nas laterais da raiz do `AppShell` (paisagem) e no `Sheet`
  primitivo solto (a `Drawer` temporária recebe pela classe que já passa).
- Converter o `sonner` e o `sheet` primitivos: o `Toaster` e a `Drawer`
  passam o que precisam por props e classes, sem editá-los.
- Redesenho da `List` (E2) e os demais mecanismos de K8 (E8).
- Story nova, e2e novo.

## Desenho

### 1. Geometria publicada uma vez

#### Variáveis no `:root`

O que cobre cada borda da tela, para o que é `fixed` ou vai para portal. As
variáveis que já existem na raiz do `AppShell` e no `main` continuam lá, com o
mesmo sentido: são relativas ao rolador e erradas dentro de um portal (um
`Dialog` no `body`), por isso não sobem ao `:root`.

| Variável         | Com casca publicando (inline no `<html>`)                                           | Sem casca (CSS, `:where(:root)`) |
| ---------------- | ----------------------------------------------------------------------------------- | -------------------------------- |
| `--shell-top`    | `max(<faixa da região appBar>px, env(safe-area-inset-top, 0px))`                    | `env(safe-area-inset-top, 0px)`  |
| `--shell-bottom` | `max(calc(<rodapé preso>px + <folga da mobileNav>), env(safe-area-inset-bottom, 0px))` | `env(safe-area-inset-bottom, 0px)` |
| `--shell-left`   | não escreve                                                                         | `env(safe-area-inset-left, 0px)` |
| `--shell-right`  | não escreve                                                                         | `env(safe-area-inset-right, 0px)` |

- `<faixa da região appBar>`: `offsetHeight` da região `appBar` (inclui o
  `p-1` do `inset` e a margem da `floating`), nos dois modos de rolagem; `0`
  sem `appBar`.
- `<rodapé preso>`: a altura da região `footer` só com o `main` rolando; com
  o documento rolando o rodapé rola junto e conta `0`.
- `<folga da mobileNav>`: a constante de hoje
  (`calc(var(--spacing) * 20 + env(safe-area-inset-bottom))`) com a
  `mobileNav` à vista, senão `0px`.
- A medida vai direto ao `<html>` pelo `observeResize` (como o
  `--shell-main-height`), sem render.
- Os padrões ficam em `foundations/shell.css` (novo, importado pelo
  `theme.css`), em `:where(:root)`, com especificidade zero. O mesmo arquivo
  põe `scroll-padding-top: var(--shell-top)` e
  `scroll-padding-bottom: var(--shell-bottom)` no `:where(:root)`: com o
  documento rolando, âncora, `scrollIntoView` e foco por Tab param abaixo da
  app bar presa e acima da `BottomNav`. Com o `main` rolando, o `<html>` não
  rola e a regra não tem efeito.

#### Store e hook

`lib/shell-geometry.ts` (novo) guarda o estado da página no molde do
`display-store` e do `resize-store`: nasce na primeira assinatura e some na
última.

- **Estado da casca:** `scroller`, `scrollMode` e `inShell`, publicados pela
  casca dona (abaixo).
- **Números:** uma sonda, um elemento criado pelo próprio store no `body`
  (classe `.kit-viewport-probe` do `shell.css`: `fixed`, `inset: 0`,
  `visibility: hidden`, `pointer-events: none`, `padding` nas quatro
  `--shell-*`, `aria-hidden`). O `observeResize` avisa quando a área livre
  muda (tela, casca, área segura) e o `getComputedStyle` dá os quatro
  números. A casca também avisa o store a cada escrita, para o caso de topo e
  pé mudarem juntos sem mudar a área. CSS e JS leem a mesma fonte.
- O `useShellGeometry()` assina os dois. O `useInView` assina só o estado da
  casca, sem criar a sonda.

```ts
// lib/shell-geometry.ts — público por `helpers` (e pela raiz)

/** Quem rola o conteúdo: o `main` da casca ou o documento (a tela). */
export type ShellScrollMode = "main" | "document";

/** O que cobre cada borda da tela, em px: a casca e a área segura do aparelho. */
export interface ShellInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ShellGeometry {
  /**
   * O `main` da casca quando é ele que rola. `null` quando quem rola é o
   * documento (a tela): `scroll="document"` abaixo do `mobileBreakpoint`, fora
   * de uma casca e no servidor. É a convenção do `root` do
   * `IntersectionObserver`: `scroller ?? window` para `scrollTo` e eventos.
   */
  scroller: HTMLElement | null;
  /** Quem rola agora. Fora da casca e no servidor, `document`. */
  scrollMode: ShellScrollMode;
  /** Os números de `--shell-top`, `--shell-right`, `--shell-bottom` e `--shell-left`. Zeros no servidor. */
  insets: ShellInsets;
  /** Se uma casca está publicando a geometria. */
  inShell: boolean;
  /**
   * Leva o rolador ao topo: suave, ou instantâneo com
   * `prefers-reduced-motion: reduce`. Função estável.
   */
  scrollToTop: () => void;
}

/**
 * A geometria da casca, a mesma para a página inteira (inclusive portais e o
 * que fica fora do `AppShell`, como o `Toaster`): quem rola, o modo e o que
 * cobre cada borda da tela. Renderiza de novo só quando um desses muda. Para
 * CSS, use as variáveis `--shell-top`, `--shell-bottom`, `--shell-left` e
 * `--shell-right` do `:root`.
 *
 * @example
 * const { scrollToTop } = useShellGeometry(); // "voltar ao topo"
 * @example
 * // Um posicionador de terceiros que não cubra a app bar nem a BottomNav.
 * const { insets } = useShellGeometry();
 * <ThirdPartyPopover collisionPadding={{ top: insets.top + 8, bottom: insets.bottom + 8 }} />
 */
export function useShellGeometry(): ShellGeometry;
```

- `useAppShell()` segue sendo o estado de dentro da casca (drawers, nav);
  `useShellGeometry()` é a geometria da página. O `scrollMode` publicado é o
  `AppShellState.scroll` da E1, e o `scroller` é o `mainRef` com
  `scroll === "main"` e `null` com `"document"`. O `mainRef` segue sempre o
  `<main>` (E1); o TSDoc dele passa a apontar o hook para rolar e observar.
- A partir daqui o `AppShell` não importa `BOTTOM_NAV_INSET` da
  `BottomNav`: a constante passa a ser interna de `lib/shell-geometry.ts` e
  sai da raiz.

#### Dono: duas cascas e SSR

- **Aninhada não publica.** Um `AppShell` dentro de outro (há contexto de
  casca em volta) é uma prévia: a geometria dele não é a da tela.
- **Irmãs: vale a última montada.** A escrita no `<html>` passa pelas camadas
  da seção 7: cada casca é uma camada; ao desmontar, em qualquer ordem, volta
  a anterior. O estado do store segue a mesma pilha. Sem aviso: a bancada e o
  site montam várias cascas na mesma página.
- **SSR.** Nada é escrito no servidor; o `shell.css` dá os padrões (área
  segura) até a casca montar. O `useShellGeometry()` responde no servidor e
  na hidratação `{ scroller: null, scrollMode: "document", insets: zeros,
  inShell: false }` (`useSyncExternalStore` com o snapshot do servidor) e
  atualiza depois. Toast e popover só existem depois da hidratação.

#### Região da casca (interno)

O `AppShell` envolve as regiões `appBar`, `footer` e `mobileNav` num contexto
interno (`ShellRegionContext`, em `lib/shell-geometry.ts`). Os
posicionadores o leem para não descontar a borda da própria região onde está
o gatilho (seção 3).

### 2. Toaster acima da casca, `position` por breakpoint

```ts
// lib/toaster-host.tsx
export interface ToasterProps extends Omit<SonnerToasterProps, "position"> {
  /**
   * Onde os toasts aparecem, ou um valor por breakpoint da tela. Padrão:
   * `bottom-right`. Abaixo de 600px o toast ocupa a largura da tela e só o
   * lado de cima ou de baixo vale.
   *
   * @example position={{ base: "bottom-center", md: "top-center" }}
   */
  position?: Responsive<ToastPosition>;
  /**
   * Distância da borda livre da tela: o kit soma a casca (`--shell-top`,
   * `--shell-bottom`) e a área segura (`--shell-left`, `--shell-right`).
   * Número (px), texto CSS ou um valor por lado. Padrão: 24px; abaixo de
   * 600px, o `mobileOffset` (padrão 16px).
   */
  offset?: SonnerToasterProps["offset"];
  mobileOffset?: SonnerToasterProps["mobileOffset"];
}
```

- **Acima da casca, por CSS.** O `ToasterHost` passa ao sonner `offset` e
  `mobileOffset` por lado, em texto:
  `bottom: "calc(var(--shell-bottom, 0px) + 24px)"`,
  `top: "calc(var(--shell-top, 0px) + 24px)"`, e `left`/`right` com
  `--shell-left`/`--shell-right`. O sonner os põe como `--offset-*` no `ol`.
  Sem JS, sem render; a variável muda e o toast acompanha (a `BottomNav`
  aparecendo ao cruzar o breakpoint de celular, a app bar presa). Uma função
  pura interna (`toasterOffset(offset, padrão)`) normaliza o valor do app
  (número, texto, objeto por lado, `undefined`) e soma a casca.
- **`position` por breakpoint, por JS.** O sonner usa o `position` para
  escolher a lista e para o lado da animação (`data-y-position` no `ol` e no
  toast): muda a árvore, então resolve por
  `useResponsiveValue(position, { fallback: "bottom-right", label: "Toaster.position" })`,
  pela tela (o `Toaster` fica fora de todo escopo de contêiner). O toast
  aberto troca de lado quando a tela cruza o breakpoint.
- O exemplo pedido pelo app, `{ mobile: "bottom-center", md: "top-center" }`,
  mistura `mobile` com breakpoint, o que o kit recusa em dev. A forma válida é
  `{ base: "bottom-center", md: "top-center" }`; `{ mobile: "bottom-center" }`
  sozinho compõe com o padrão (`bottom-right` acima do celular).
- `toast(…, { position })` da chamada segue vencendo.
- Não edita `primitives/sonner.tsx` (`legacy`): ele já espalha `{...props}`
  por último.

### 3. Peças flutuantes e área segura

#### `collisionPadding` dos posicionadores

```ts
// lib/shell-geometry.ts — interno
/**
 * O `collisionPadding` dos posicionadores: os 5px do Base UI mais o que a
 * casca e a área segura cobrem em cada borda. A borda da região onde o
 * gatilho está (app bar no topo; rodapé e `mobileNav` embaixo) fica só com
 * os 5px: um menu que abre para cima de um item da `BottomNav` não se afasta
 * dela.
 */
export function useCollisionPadding(): { top: number; right: number; bottom: number; left: number };
```

- Os seis `*Content` (`PopoverContent`, `SelectContent`, `ComboboxContent`,
  `TooltipContent`, `DropdownMenuContent`, `ContextMenuContent`) passam
  `collisionPadding={collisionPadding ?? shellPadding}` ao `Positioner` e
  incluem `collisionPadding` no `Pick` das props: a prop do uso vence.
- Efeito: o menu não cobre a app bar nem a `BottomNav`, vira para o outro
  lado quando falta espaço, e o `--available-height` do `Select`, do menu e
  do `Combobox` termina acima da `BottomNav`.
- O hook só roda com o popup aberto (o `Portal` do Base UI só monta aberto).
- Sem casca: 5px mais a área segura (em geral, 5px como hoje).
- **Os seis primitivos são `legacy`**: a regra do repositório manda
  convertê-los antes de editar (skill `shadcn-sync`, seção 2). Ver a decisão
  D3.

#### Área segura

Vale só com `viewport-fit=cover` no meta viewport; sem ele, `env()` vale
`0px` e nada muda.

- **`AppBar`** (`app-bar.tsx:97-101`): `docked` ganha
  `pt-[env(safe-area-inset-top)]` com a altura mínima somada a ela (o fundo
  desce sob o entalhe, o conteúdo fica nos 56px de baixo) e o respiro lateral
  com `max(<respiro>, env(safe-area-inset-left/right))`. `floating` soma a
  área segura à margem de cima e às laterais. `inset` só existe no desktop:
  não muda.
- **Caixa da `mobileNav`** (`app-shell.tsx:425`): padding embaixo e nas
  laterais pela área segura, para uma `mobileNav` própria em fluxo. A
  `BottomNav` é `fixed` e já soma a de baixo; ganha a das laterais no
  `inset-x` (`max(…, env(safe-area-inset-left))`).
- **Raiz do `AppShell`**: a folga embaixo passa a
  `max(var(--shell-bottom-inset), env(safe-area-inset-bottom, 0px))`, para o
  rodapé (ou o fim do `main`) sem `mobileNav` não ficar sob a barra de gestos.
- **Link de pular** (`app-shell.tsx:348`): `focus:top` e `focus:start` com
  `max(--spacing(2), env(safe-area-inset-top/left))`.
- **`Drawer` temporária** (`drawer.tsx:414-426`): pela classe que ela já
  passa ao `SheetContent`, padding de cima e de baixo pela área segura e o do
  lado da borda (`ps` na `start`, `pe` na `end`). O `Sheet` primitivo não é
  editado.

### 4. `restoreScroll`: rolagem ao trocar de página

```ts
// AppShellProps
/**
 * Ao voltar ou avançar no histórico do navegador para uma página já vista, o
 * `main` volta à posição em que estava, guardada por `scrollKey`; numa
 * navegação nova, vai ao topo. Com o documento rolando (`scroll="document"`
 * no celular), o voltar e o avançar ficam com o navegador ou o roteador, e só
 * a navegação nova vai ao topo. `false`: toda troca de `scrollKey` vai ao
 * topo, como antes. `scrollKey={null}` segue desligando tudo. Aceita padrão
 * pelo `KitDefaults` (chave `AppShell`).
 *
 * @default true
 */
restoreScroll?: boolean;
```

Como funciona (`use-shell-main.ts`):

- **Voltar ou avançar.** Um ouvinte de `popstate`, um só no módulo enquanto
  houver casca montada, guarda o `location.href` do momento. Quando o
  `scrollKey` muda, a troca conta como voltar ou avançar se o `location.href`
  de agora é o guardado. O roteador pode atualizar a rota bem depois do
  `popstate` (carregamento de dados); uma navegação nova muda o endereço, e um
  `popstate` só de `#hash` não engana a próxima navegação.
- **Posição guardada.** Um ouvinte `scroll` passivo no `main`, no compasso do
  `requestAnimationFrame`, grava `scrollTop` num `Map` em memória por
  `scrollKey`. A troca de chave roda num `useLayoutEffect`, antes da pintura e
  de qualquer evento de rolagem causado pelo conteúdo novo (que gravaria a
  posição já limitada pelo conteúdo novo na chave velha).
- **Na troca:**
  - voltar/avançar com o `main` rolando: `scrollTop` = o guardado (ou 0);
  - voltar/avançar com o documento rolando: nada;
  - navegação nova: topo.
  - Tudo com `behavior: "instant"`, que ignora o `scroll-behavior: smooth`
    do app.
- **Limite documentado.** A restauração é feita uma vez, na troca. Se o
  conteúdo da página chega depois e é mais curto naquele instante, a posição
  fica limitada ao fim do conteúdo.
- Roteador que restaura o próprio `main` (por id de elemento) pode seguir
  restaurando; o valor é o mesmo. Para entregar tudo ao roteador:
  `scrollKey={null}`.
- Continua igual: a montagem não rola; `undefined` → valor é o roteador
  chegando, não uma troca de página.

### 5. O rolador da `DataTable` segue a casca

`table-view.tsx:61-62`: o padrão de `--data-table-max-height` passa de
`70dvh` a `calc(var(--shell-main-height, 100dvh) * 0.7)`, isto é, 70% da área
visível do `main`. Com o `main` rolando, é o `clientHeight` dele; com o
documento rolando, a tela menos a app bar e a folga da `mobileNav`. Fora da
casca, e num `Dialog` (portal no `body`), vale `70dvh`, como hoje. O TSDoc de
`stickyHeader` (`data-table.tsx:268-272`) diz o padrão novo. Só CSS: sem
teste.

### 6. Rolagem infinita

#### `useInView` (público em `helpers`)

```ts
// lib/use-in-view.ts
export interface InViewOptions {
  /**
   * O rolador que conta como área visível. Padrão: o `scroller` da casca
   * quando ele contém o alvo; senão (portal, fora da casca, documento
   * rolando), a tela. Num rolador próprio (corpo de um painel com
   * `overflow-auto`), passe o elemento. `null`: sempre a tela.
   */
  root?: Element | null;
  /**
   * Margem em volta do `root`, no formato do CSS: `"0px 0px 50% 0px"`
   * antecipa meia altura do rolador embaixo. Padrão `"0px"`.
   */
  rootMargin?: string;
  /** Fração do alvo que precisa estar à vista (0 a 1). Padrão `0`: um pixel basta. */
  threshold?: number;
  /** Para de observar na primeira vez à vista; o valor fica `true`. */
  once?: boolean;
  /** `false` não observa e devolve o último valor. Padrão `true`. */
  enabled?: boolean;
  /** Chamada a cada virada, com a entrada do observer, antes do render. */
  onChange?: (inView: boolean, entry: IntersectionObserverEntry) => void;
}

/**
 * Se o alvo está na área visível do rolador da casca (ou do `root` dado).
 * Renderiza de novo só quando vira. No servidor e sem
 * `IntersectionObserver`, `false`.
 *
 * @example
 * const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);
 * const visible = useInView(sentinel, { rootMargin: "0px 0px 50% 0px" });
 */
export function useInView(target: ElementTarget, options?: InViewOptions): boolean;
```

- **Store compartilhado** (`lib/intersection-store.ts`, interno), no molde do
  `resize-store`: um `IntersectionObserver` por combinação de `root`,
  `rootMargin` e `threshold`, com registro por elemento. O callback entra no
  registro antes do `observe()`. O observer nasce na primeira assinatura e
  faz `disconnect()` na última. Um callback que lança não cala os outros.
  `observeIntersection(element, callback, options)` fica interno; a decisão
  de publicá-lo é da E8, junto do `observeResize`.
- **Raiz certa.** O `IntersectionObserver` só aplica `rootMargin` ao `root`.
  Com o `main` rolando e o `root` na tela, a antecipação não funciona (o
  `main` esconde o alvo antes). Por isso o padrão é o `scroller` da casca,
  lido do store; ele muda ao cruzar o breakpoint com `scroll="document"`, e a
  assinatura é refeita. O alvo fora do `scroller` (`contains`), como num
  portal, usa a tela.
- Para descontar a casca da tela (área de fato à vista com o documento
  rolando), o TSDoc indica `rootMargin` com os números de
  `useShellGeometry().insets`.

#### Na `List` (encaixe sobre a E2)

Só as props de paginação e onde elas entram. A forma da `List` é a da E2.

```ts
// ListProps
/** Há mais itens para carregar no fim (rolagem infinita). Use com `onEndReached`. */
hasMore?: boolean;
/**
 * Chamada quando o fim da lista chega a meia altura do rolador da área
 * visível, com `hasMore` e sem `loadingMore` nem `loadMoreError`. É chamada
 * no máximo uma vez por estado: de novo só quando algo muda (o fim sai e
 * volta à vista, uma carga termina, o erro some, `items` cresce). O
 * "Tentar de novo" do erro também a chama.
 *
 * @example
 * <List label="Pedidos" items={pages.items} render={toItem}
 *   hasMore={pages.hasMore} onEndReached={pages.loadMore}
 *   loadingMore={pages.loading} loadMoreError={pages.error} />
 */
onEndReached?: () => void;
/** Carregando a próxima parte: esqueleto no fim e `aria-busy` na lista. */
loadingMore?: boolean;
/**
 * Falha ao carregar a próxima parte: o aviso no fim, com o texto do
 * `errorDetail` e o botão "Tentar de novo" (`messages.retry`), que chama
 * `onEndReached`.
 */
loadMoreError?: unknown;
/**
 * O que aparece no fim quando `hasMore` é `false` (só com `onEndReached` e
 * algum item). Padrão: `messages.listEnd`. `false` não mostra nada.
 */
endLabel?: ReactNode | false;
```

- **Onde entra.** No ramo de sucesso do `QueryState`, depois do `ul`:
  1. uma sentinela `div aria-hidden`, observada por
     `useInView(sentinela, { rootMargin: "0px 0px 50% 0px", enabled: hasMore })`;
  2. a área do fim, parte nova `end` em `listParts`.
- **A área do fim mostra uma destas:**
  - o esqueleto com `loadingMore`: o `Skeleton` `list` com 2 linhas, ou uma
    fileira de cartões na grade, com as colunas da lista;
  - o aviso de erro com `loadMoreError`;
  - o `endLabel`, quando `hasMore` é `false`.
- **Chamada única por estado.** Uma assinatura
  (`inView|podeCarregar|items.length`) guardada em `ref`. Chama quando a
  sentinela está à vista, pode carregar e a assinatura é nova. Página curta
  que não enche o rolador segue chamando, porque `items` cresceu. Erro
  persistente não entra em laço, porque não pode carregar. O
  `StrictMode` não chama duas vezes. O `onEndReached` vai por `ref`, sem
  ser dependência.
- **Acessibilidade.**
  - `aria-busy` no `ul` com `loadingMore`.
  - Uma região `role="status"` sempre montada (a lição da E1 sobre
    `aria-live`), com o texto `messages.loadingMore` ou o do erro.
  - O botão "Tentar de novo" fica com `loading` enquanto `loadingMore`, sem
    perder o foco. Se ele some com o foco, o foco vai ao primeiro item novo
    focável ou, sem ele, ao `ul` (`tabIndex={-1}`).
- **`data-*` de estado** na parte `end`, em `listStates`: `data-loading`
  (carregando mais) e `data-error` (falhou). A guarda de contrato da E2 os
  cobra.
- **Uso inválido** (regra 5, `console.error` em dev): `hasMore`,
  `loadingMore` ou `loadMoreError` sem `onEndReached`.
- **Mensagens novas** (pt-BR e en-US, tipo `KitMessages`):
  - `loadingMore`: "Carregando mais itens…" / "Loading more items…";
  - `loadMoreFailed`: "Não foi possível carregar mais itens." / "Couldn't
    load more items.";
  - `listEnd`: "Não há mais itens." / "No more items.".
  - O botão reusa `retry`.

### 7. Pendência 3: escrita em camadas no `<html>`

**Análise.**

- O `rootStateFootprint` existe para o provider assumir o que o script da
  primeira pintura deixou (commit `26732d23`). O preço é apagar também o
  que o app escreveu inline no `<html>`: `style="--brand: …"` de uma marca
  vinda do servidor, `data-density` posto como densidade da página.
- O CSS do app (`:root { --brand }` numa folha) não é afetado:
  `removeProperty` só mexe no inline.
- Duas raízes `KitProvider` irmãs (dois `createRoot`, micro-frontends): a
  segunda tira na montagem tudo o que a primeira escreveu e a config dela não
  tem; a atualização de uma escreve por cima da outra; a desmontagem de uma
  apaga chaves que a outra acha que escreveu.

**Opções.**

- **(a) Documentar** que o `<html>` é do kit nas chaves dele. Custo zero,
  mas falha em silêncio (regra 5). Avisar exigiria saber o que o script
  escreveu, que é a opção (b).
- **(b) O script registra o que escreveu; o provider o usa como estado
  anterior.** Resolve o app, mas não as irmãs: a segunda raiz sem registro
  sobrescreve as chaves comuns, e a desmontagem fora de ordem ainda apaga o
  valor da outra.
- **(b') Recomendada: (b) com camadas.** Um mecanismo interno,
  `lib/root-layers.ts`, usado pelo provider e pela casca (seção 1):
  - por chave (variável ou atributo do `<html>`), guarda o valor original e
    uma pilha de camadas (dono, valor); vale a camada de cima, e sem camada
    volta o original;
  - `claimRootLayer(owner)` devolve `apply(state)` (troca as chaves daquele
    dono) e `release()` (tira o dono da pilha, em qualquer ordem, e recalcula
    as chaves dele);
  - o `kitInit` (autocontido) grava o estado aplicado num registro no próprio
    elemento, `document.documentElement[Symbol.for("@geminexus/reactify/init")]`,
    sem atributo novo e sem mexer na hidratação. A primeira camada do
    provider lê e consome o registro. Para as chaves dele, o original é
    "ausente": o que o script escreveu e a config do cliente não tem sai, como
    hoje;
  - toda outra chave do `<html>` guarda como original o valor que encontrou,
    e o devolve quando o kit para de escrevê-la.

  Resultado:

  - o app que escreveu `--brand` ou `data-density` no `<html>` mantém o valor
    enquanto a config do kit não tiver a chave; com a chave, a config vence e,
    ao sair, o valor do app volta;
  - irmãs compõem: vale a última montada, e desmontar qualquer uma devolve o
    estado certo.

  Duas raízes `KitProvider` ao mesmo tempo dão `console.error` em dev ("dois
  `KitProvider` raiz no mesmo documento: só o último montado vale no
  `<html>`; aninhe-os ou use `ThemeScope`"), porque é quase sempre engano. A
  classe do tema segue com o `ThemeProvider`, fora das camadas. O
  `rootStateFootprint` sai.

## Comportamento

- **SSR.**
  - Nada é escrito no servidor. O `shell.css` dá os padrões das variáveis
    (área segura), e as variáveis da casca chegam no `useLayoutEffect`, antes
    da primeira pintura do cliente.
  - `useShellGeometry()` e `useInView()` têm snapshot de servidor fixo (sem
    salto de hidratação).
  - Toast, popover e a sentinela só agem depois de hidratar. A sentinela sai
    no HTML, inerte.
  - Uma âncora (`#secao`) aberta antes da hidratação ainda não conhece a app
    bar presa: limite aceito.
- **Celular.**
  - Com `scroll="document"`: `scroller` é `null`, a app bar presa entra em
    `--shell-top` e a `BottomNav` em `--shell-bottom`. O `scroll-padding` do
    `<html>` evita o foco escondido sob as duas.
  - Cruzar o `mobileBreakpoint` republica tudo; o `useInView` refaz a
    assinatura no rolador novo.
  - O toast desce acima da `BottomNav` em qualquer largura com a nav à vista
    (inclusive entre 600px e o `md`, onde o sonner usa o deslocamento de
    desktop).
- **Teclado virtual.**
  - Nada muda nesta entrega. As medidas seguem o layout viewport.
  - No padrão dos navegadores de celular, o teclado cobre a `BottomNav` e um
    toast embaixo sem mover a página.
  - Tratar o teclado (`visualViewport`) fica para depois, se o app pedir.
- **Movimento reduzido.**
  - A troca de página e a restauração são instantâneas sempre.
  - `scrollToTop()` é suave, salvo com `prefers-reduced-motion: reduce`.
  - O esqueleto do fim usa o `Skeleton`, que já respeita a preferência.
  - Nenhuma animação nova.
- **Teclado físico.** A sentinela não entra no Tab. O Tab pelos itens rola o
  rolador e traz a sentinela à vista. O "Tentar de novo" é um botão comum.

## Decisões em aberto (com recomendação)

- **D1. Nomes das variáveis do `:root`.**
  - `--shell-top`/`-bottom`/`-left`/`-right`, mesma família das `--shell-*`
    que já existem; ou `--kit-inset-*`.
  - **Recomendo `--shell-*`**: um prefixo só para a casca, e o sentido
    ("o que cobre a borda") fica no TSDoc.
- **D2. Duas cascas.**
  - A aninhada não publica; entre irmãs vale a última montada, com a volta
    certa ao desmontar (camadas), sem aviso.
  - **Recomendo assim**: a bancada e o site montam várias cascas na mesma
    página.
- **D3. Primitivos `legacy`.**
  - Converter os seis posicionadores antes de editar (regra do repositório,
    skill `shadcn-sync`), ou abrir uma exceção de edição mínima (uma prop no
    `Positioner`).
  - **Recomendo converter**, numa task própria que roda em paralelo às outras
    da primeira onda: o dono manteve o ritmo sem atalho, e a exceção abriria
    precedente.
  - O `sonner` e o `sheet` não precisam: o `Toaster` e a `Drawer` passam o
    que precisam por props e classe.
- **D4. API da restauração.**
  - `restoreScroll?: boolean` (padrão `true`), ou um modo
    `"auto" | "top"`.
  - **Recomendo o booleano**: é o vocabulário das props do kit, e o
    desligamento total já existe (`scrollKey={null}`).
  - Com o documento rolando, o kit não restaura e deixa com o
    navegador/roteador, para não brigar com quem já restaura a janela.
- **D5. `offset` do `Toaster`.**
  - O valor do app conta a partir da borda livre (o kit soma a casca), ou
    substitui tudo.
  - **Recomendo somar**: o número do app segue querendo dizer "o respiro",
    em qualquer casca.
  - É uma mudança para quem passava um `offset` alto para fugir da
    `BottomNav` (vai no changeset).
- **D6. Raiz padrão do `useInView`.**
  - O `scroller` da casca quando contém o alvo, senão a tela; ou um contexto
    de rolador que cada peça com rolagem própria forneça (`Dialog`, painéis).
  - **Recomendo o primeiro**: sem contexto novo, e o portal já cai na tela.
    Rolador próprio passa `root`.
- **D7. Contrato do `onEndReached`.**
  - Controlado por props (`loadingMore`, `loadMoreError`), ou aceitar a
    `Promise` devolvida e cuidar do "carregando" sozinho.
  - **Recomendo o controlado**, com chamada única por estado. A `Promise` das
    bibliotecas de dados costuma resolver mesmo no erro, e duas fontes de
    verdade confundem.
- **D8. Antecipação da carga.**
  - Meia altura do rolador (`rootMargin` em `%`) como constante interna, ou
    padrão no `KitDefaults`.
  - **Recomendo a constante**: é geometria interna (K4), não um tempo ou um
    limite que a pessoa percebe.
- **D9. Altura da `DataTable`.**
  - 70% do `--shell-main-height`, ou a área visível inteira menos uma
    reserva.
  - **Recomendo 70%**: mesmo visual de hoje fora da casca, e o fim da
    tabela fica à vista sem rolagem dupla.
- **D10. Pendência 3.**
  - **Recomendo (b') camadas**, com o registro do script e o aviso de duas
    raízes; não só documentar. Ver a seção 7.
- **D11. `BOTTOM_NAV_INSET`.**
  - Sai da raiz (vira interno), ou fica um ciclo como `@deprecated`.
  - **Recomendo sair**: ninguém fora do kit o usa (busca em `apps/`), o
    pacote está antes da 1.0, e `var(--shell-bottom)` o substitui.

## Testes (rápidos)

Só unitário onde há lógica, pela política (`docs/testing-policy.md`). Os
dublês são de API do navegador (`IntersectionObserver`, `matchMedia`,
`scrollTo`), nunca de colaborador interno. Sem e2e e sem story nova.

- **`root-layers.test.ts`**:
  - a camada de cima vale;
  - soltar em qualquer ordem volta a de baixo e, sem camada, o original;
  - o registro do script é consumido e as chaves dele saem.
- **`kit-root-state.test.tsx`** (ajustes):
  - `data-density` e `--brand` postos pelo app sobrevivem ao provider sem a
    chave;
  - com a chave, a config vence, e ao sair o valor do app volta;
  - duas raízes avisam;
  - o teste "tira o que o script escreveu" passa a gravar o registro.
- **`shell-geometry.test.tsx`**:
  - a casca publica `--shell-top`/`--shell-bottom` no `<html>` e os tira ao
    desmontar;
  - a aninhada não publica;
  - irmãs: vale a última, e desmontá-la volta a primeira;
  - `scroller` é o `main` no modo `main` e `null` com `scroll="document"` no
    celular (dublê de `matchMedia`);
  - `useCollisionPadding` sem a borda da região do gatilho.
- **`app-shell.test.tsx`** (`restoreScroll`):
  - navegação nova vai ao topo;
  - `popstate` + troca de chave com o mesmo endereço restaura o `main`;
  - um `popstate` só de `#hash` seguido de navegação nova vai ao topo;
  - documento rolando + `popstate` não chama `window.scrollTo`;
  - `restoreScroll={false}` sempre vai ao topo.
- **`toast-host.test.tsx`**:
  - `toasterOffset` (número, texto, objeto parcial, ausente);
  - `position` por breakpoint resolve o lado (`data-y-position` do `ol`,
    com dublê de `matchMedia`).
- **`intersection-store.test.ts`**: dois alvos com as mesmas opções dividem
  um observer; o último a sair desconecta; o erro de um callback não cala os
  outros.
- **`use-in-view.test.tsx`**:
  - `once` para de observar;
  - `enabled: false` não observa;
  - a raiz padrão é o `main` com o alvo dentro dele, e a tela com o alvo
    fora (portal).
- **`list.test.tsx`**:
  - chama `onEndReached` com a sentinela à vista, uma vez por estado;
  - não chama com `loadingMore`, `loadMoreError` ou sem `hasMore`;
  - chama de novo quando a carga termina ainda à vista;
  - "Tentar de novo" chama;
  - `endLabel` aparece com `hasMore={false}`;
  - `hasMore` sem `onEndReached` avisa.
- **`helpers.test.ts`**: `useShellGeometry` e `useInView` na fronteira.
- **`exports.test.ts`**: `foundations/shell.css` na lista e no `theme.css`.
- Sem teste: classes de área segura, altura da `DataTable`, `scroll-padding`
  (CSS, sem layout no jsdom).

## Documentação mínima

- TSDoc de toda prop, hook e tipo novo (acima).
- `apps/docs/content/pt-BR/componentes/app-shell.doc.tsx`: a seção de
  rolagem e variáveis ganha as `--shell-*` do `:root`, o `restoreScroll`, o
  `useShellGeometry` (com o "voltar ao topo") e a nota do `viewport-fit=cover`.
- `toaster.doc.tsx`: `position` por breakpoint e o `offset` a partir da casca.
- `list.doc.tsx`: as props de rolagem infinita e um exemplo
  (`examples/list/rolagem-infinita.example.tsx`, pedidos carregados em
  partes, com erro simulado).
- `recursos/utilitarios.mdx`: uma linha para `useInView` e uma para
  `useShellGeometry`.
- `recursos/configuracao.mdx`, "Cuidados": o que o app põe no `<html>` vale
  enquanto a config do kit não tem a chave, e a config vence quando tem.
- `make docs:agent-guide` regrava o guia do consumidor.

## Tasks (em ordem)

Cada task fecha com `make check:fast PATHS=…` dos seus arquivos. Tasks na
mesma onda têm arquivos disjuntos e rodam em paralelo.

**Onda 1**

- **T1. Camadas no `<html>` e pendência 3.** `lib/root-layers.ts` (novo, com
  teste), `lib/kit-init.ts` (registro no `kitInit`, sai o
  `rootStateFootprint`), `lib/kit-provider.tsx` (`useRootState` pela camada,
  aviso de duas raízes), `lib/kit-root-state.test.tsx`,
  `lib/kit-init.test.ts`, `apps/docs/content/pt-BR/recursos/configuracao.mdx`.
- **T2. Toaster.** `lib/toaster-host.tsx`, `components/feedback/toast/toast.tsx`
  (TSDoc e tipo reexportado), `components/feedback/toast/toast-host.test.tsx`.
  Usa as variáveis com fallback (`var(--shell-bottom, env(…))`): não depende
  da T5.
- **T3a. Conversão dos posicionadores (se D3 = converter).**
  `primitives/{popover,select,combobox,tooltip,dropdown-menu,context-menu}.tsx`,
  `primitives/registry.json`, `vendor/shadcn/*` (gerado), pela skill
  `shadcn-sync`, com a prova de "nada mudou". Um `make primitives:sync` com os
  seis nomes, porque o registro é um arquivo só.
- **T4. `DataTable`.** `components/data/data-table/table-view.tsx`,
  `components/data/data-table/data-table.tsx` (TSDoc).

**Onda 2**

- **T5. Geometria da casca** (depois da T1). `lib/shell-geometry.ts` (novo,
  com teste: store, sonda, `useShellGeometry`, `useCollisionPadding`,
  contexto de região, constante da folga), `foundations/shell.css` (novo),
  `styles/theme.css` (import), `components/shell/app-shell/app-shell.tsx`
  (publica pela camada, regiões, dono, medidas),
  `components/shell/app-shell/app-shell-context.ts` (TSDoc do `mainRef`),
  `components/shell/bottom-nav/bottom-nav.tsx` (sai o export),
  `bottom-nav.test.tsx` e `app-shell.test.tsx` (import da constante),
  `src/helpers.ts`, `src/helpers.test.ts`, `src/exports.test.ts`.

**Onda 3** (depois da T5)

- **T6. `restoreScroll`.** `components/shell/app-shell/use-shell-main.ts`,
  `components/shell/app-shell/app-shell.tsx` (a prop),
  `lib/kit-defaults.tsx` (chave `AppShell`), `app-shell.test.tsx`.
- **T3b. `collisionPadding`** (depois da T3a). Os seis
  `primitives/*.tsx` da T3a.
- **T7. `useInView`.** `lib/intersection-store.ts` e `lib/use-in-view.ts`
  (novos, com teste), `src/helpers.ts`, `src/helpers.test.ts`.

**Onda 4**

- **T8. Área segura** (depois da T6, que também mexe no `app-shell.tsx`).
  `components/shell/app-bar/app-bar.tsx`,
  `components/shell/app-shell/app-shell.tsx`,
  `components/shell/bottom-nav/bottom-nav.tsx`,
  `components/shell/drawer/drawer.tsx`.
- **T9. Rolagem infinita da `List`** (depois da T7 e da E2).
  `components/data/list/list.tsx`, `lib/messages.ts`,
  `lib/messages/en-US.ts`, `components/data/list/list.test.tsx`.

**Onda 5**

- **T10. Documentação e changeset.** As páginas da seção "Documentação
  mínima", o exemplo novo da `List`, `make docs:agent-guide` e o changeset.

## Changeset previsto

`@geminexus/reactify`: **minor** (pacote antes da 1.0), um arquivo para a
entrega:

> Casca e rolagem. A geometria da casca vai ao `:root` (`--shell-top`,
> `--shell-bottom`, `--shell-left`, `--shell-right`) e ao novo
> `useShellGeometry()` (rolador, modo, bordas cobertas e `scrollToTop`). O
> `Toaster` fica acima da app bar e da `BottomNav` e aceita `position` por
> breakpoint; o `offset` passa a contar a partir da borda livre. Popovers,
> menus, selects e tooltips não cobrem mais a app bar nem a `BottomNav`. A
> `AppBar`, a `BottomNav`, o link de pular e a `Drawer` temporária respeitam
> a área segura com `viewport-fit=cover`. Voltar e avançar no histórico
> restaura a posição do `main` (`restoreScroll`, padrão `true`; antes ia ao
> topo). A `DataTable` com `stickyHeader` limita a altura a 70% do `main` da
> casca. Novo `useInView` em `helpers`. A `List` ganha rolagem infinita
> (`hasMore`, `onEndReached`, `loadingMore`, `loadMoreError`, `endLabel`) e a
> parte `end`. O `KitProvider` não apaga mais o que o app pôs no `<html>`
> (vale enquanto a config do kit não tem a chave); duas raízes `KitProvider`
> avisam em dev. `BOTTOM_NAV_INSET` sai da raiz: use `var(--shell-bottom)`.
