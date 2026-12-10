# E6b. Fileira deslizante (`ScrollRow`) e mecanismo único de rolagem lateral

Data: 2026-12-09. Estado: proposta para aprovação do dono. Programa:
`2026-12-09-programa-lista-design.md`, entrega E6b (contratos K1, K2, K3, K4 e
K8; apêndice I, "Região rolável com esmaecimento"). Caminhos relativos a
`packages/reactify/src/`, salvo indicação.

## Objetivo

1. **Uma peça genérica** para fileiras de chips, avatares, cards e capas que
   rolam na horizontal:
   - setas automáticas, sempre visíveis ou escondidas, com valor por
     breakpoint;
   - gesto (dedo, trackpad, arraste do mouse) ou só setas;
   - o item clicado ou ativo vai para o centro;
   - seleção opcional.
2. **Um mecanismo só**, público em `helpers`, para toda região que rola com
   esmaecimento. Ele mede as pontas, esmaece, dá um passo, traz um item à vista
   e vira parada de Tab. `Tabs`, `ButtonToggle`, `Stepper`, a tabela do
   `Markdown` e o corpo do `Dialog` passam a usá-lo por dentro, sem mudar a API
   deles.

O app apaga `ui/scroll-row.tsx` (relatório, seção 3.9: parceiros, links
externos e buscas recentes numa fileira, com margem negativa amarrada à margem
da página).

A E8 não toca no `useOverflowEdges` nem no esmaecimento: esta entrega é dona
dos dois. O item "um sistema só de esmaecimento de rolagem" da E8 e o
`useOverflowEdges` da lista de K8 saem de lá e ficam aqui (ver D6).

## Nome

**`ScrollRow`** (recomendado), com a parte composta `ScrollRowItem`.

- Diz o que a peça é: uma fileira que rola.
- É o nome que o app pediu.
- Não colide com `Slider` nem com `SliderField` (faixa de valor) e não sugere
  carrossel.
- "Row" aqui é a fileira visual, como `row` na família de dados. A página da
  peça avisa que a grade é `Row`/`Col`.

A alternativa `SlideGroup` lembra o `Slider` e o carrossel.

## Estado atual (medido em 2026-12-09)

| Onde                                   | Medida | Esmaecimento                         | Passo                                | Trazer à vista                             | Parada de Tab                                      |
| -------------------------------------- | ------ | ------------------------------------ | ------------------------------------ | ------------------------------------------ | -------------------------------------------------- |
| `tabs.tsx`                             | `:225` | máscara inline `:282`, `scroll-px-6` | `SCROLL_STEP_RATIO` 0,8 (`:163`)     | `scrollIntoView` (`:229-236`), rola a página | não                                                |
| `stepper.tsx`                          | `:491` | máscara inline `:355`                | não                                  | `revealCurrentStep` (`:265-280`)           | a faixa vira região sem etapa clicável (`:579-593`) |
| `button-toggle.tsx`                    | `:326` | máscara inline `:164`, `data-scroll-*` na raiz | não                        | `revealPressed` (`:176-186`)               | não                                                |
| `markdown-elements.tsx` (tabela)       | `:396` | máscara inline `:409`                | não                                  | não                                        | região sempre que rola                             |
| `dialog.tsx` (corpo)                   | `:659` | máscara inline `:680`, eixo vertical | não                                  | não                                        | região quando rola e não há focável (`tabbable`)   |
| `code-block`, `attachment`, `message-scroller` (primitivos legados) | não | `scroll-fade-x`/`-y`/`-b` do shadcn | não                  | não                                        | não                                                |

O `scroll-fade-*` do shadcn já chega ao app pelo `styles/theme.css:9`. Ele é só
CSS: uma animação ligada à rolagem (`animation-timeline: scroll()`) abre o
esmaecimento aos poucos e segue o RTL. Num navegador sem essa animação, as duas
pontas ficam sempre esmaecidas.

Defeitos que a unificação fecha:

- A máscara do kit usa `to_right` fixo e, em RTL, esmaece a ponta errada.
- O `useOverflowEdges` lê o `scrollLeft` como positivo. Em RTL ele vale ≤ 0, e
  `start` nunca liga.
- As setas das `Tabs` não espelham em RTL.
- O `scrollIntoView` das `Tabs` rola a página. A E1 corrige o caso; aqui o
  mecanismo o elimina.
- Há cinco cópias da mesma máscara em classe arbitrária, três funções de
  "trazer à vista", duas regras de parada de Tab e dois sistemas de
  esmaecimento.
- O `make docs:shots` (`hiddenScrolls`, `apps/docs/scripts/shots.mjs:246`) lê
  `--fade-start`/`--fade-end`, que deixam de existir.

## Escopo

**Dentro:**

- `ScrollRow` e `ScrollRowItem` em `components/shell/scroll-row/`.
- `useScrollRegion`, público em `helpers`.
- O esmaecimento único: o utilitário do shadcn com uma correção do kit e um
  token de tamanho.
- A migração interna de `Tabs`, `ButtonToggle`, `Stepper`, da tabela do
  `Markdown` e do corpo do `Dialog`.
- A variável `--page-gutter` na `Page` e no `Container`, para a sangria.
- Mensagens novas, ícones por papel (`prev`/`next`, já existentes) e a chave
  `ScrollRow` no `KitDefaults`.

**Fora:**

- **Carrossel:** autoplay, pontos de paginação, loop infinito e itens por vista
  (`perView`). Um modo futuro vale como **peça própria** (`Carousel`) sobre o
  mesmo `useScrollRegion`, não como props do `ScrollRow`. A semântica é outra:
  `aria-roledescription="carousel"`, slides, região viva e pausa no foco e no
  movimento reduzido.
- Seleção múltipla: fica com o `ChipGroup`.
- O eixo vertical na peça. O hook cobre o `block`.
- Converter a roda vertical do mouse em rolagem lateral: roubaria a rolagem da
  página.
- Virtualização e carga no fim. O app compõe com o `useInView` (E3) num
  sentinela no último item.
- `ChipGroup` e `Chip` roláveis por conta própria. Usam a fileira ou, depois, o
  hook.
- Editar os primitivos legados. Eles seguem com o utilitário do shadcn, que
  passa a ser o mesmo da peça.

## API

### `ScrollRow`

```ts
/** Quando as setas aparecem. */
export type ScrollRowArrows = "auto" | "always" | "never";
/** Quanto cada seta rola: a página visível alinhada a um item, ou um item. */
export type ScrollRowStep = "page" | "item";
/** Onde o item para ao fim do gesto (`scroll-snap`). */
export type ScrollRowSnap = "start" | "center";

export const scrollRowParts = ["viewport", "list", "item", "scrollButton"] as const;
export type ScrollRowPart = (typeof scrollRowParts)[number];

/** O estado que as classes recebem (os nomes seguem os `data-*`). */
export interface ScrollRowClassState {
  overflow: boolean;
  scrollStart: boolean;
  scrollEnd: boolean;
  /** Só na parte `item`. */
  selected: boolean;
  /** Só na parte `scrollButton`. */
  side: "start" | "end" | undefined;
}

export const scrollRowStates = [
  { part: "root", attr: "data-overflow", when: "O conteúdo passa da largura visível." },
  { part: ["root", "viewport"], attr: "data-scroll-start", when: "Há itens escondidos antes do início." },
  { part: ["root", "viewport"], attr: "data-scroll-end", when: "Há itens escondidos depois do fim." },
  { part: "root", attr: "data-dragging", when: "Arraste com o mouse em andamento." },
  { part: "item", attr: "data-selected", when: "O item marcado (`value`)." },
  { part: "item", attr: "data-disabled", when: "Item que não se marca (`disabled` do `ScrollRowItem`)." },
  { part: "scrollButton", attr: "data-side", values: ["start", "end"], when: "O lado da seta, no sentido da leitura." },
] as const satisfies readonly StateAttribute<ScrollRowPart>[];

export const scrollRowResponsiveProps = ["arrows", "swipe", "bleed", "gap"] as const;

export interface ScrollRowProps
  extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange">,
    KitCommonProps {
  /** Os itens. Cada filho direto é um item; `ScrollRowItem` dá valor e estado. */
  children: ReactNode;
  /** Nome acessível da fileira (a lista e, quando vira parada de Tab, a região). */
  label?: string;
  /** Setas: `auto` só com estouro, `always` sempre, `never` nunca. Por breakpoint. Padrão: `{ mobile: "never" }` sobre `auto` (D3). */
  arrows?: Responsive<ScrollRowArrows>;
  /** Rola pelo gesto (dedo, trackpad, arraste do mouse). `false`: só setas e foco. Por breakpoint. Padrão: `true`. */
  swipe?: Responsive<boolean>;
  /** Passo das setas. Padrão: `"page"`. */
  step?: ScrollRowStep;
  /** Onde o item para ao soltar o gesto. Padrão: `false` (sem snap). */
  snap?: ScrollRowSnap | false;
  /** O item ativo (o marcado ou o link da página atual) e o item clicado vão para o centro. Padrão: `false` (só entram à vista). */
  centerActive?: boolean;
  /** A fileira vaza até a borda da página (`--page-gutter`); o primeiro item segue alinhado ao conteúdo. Por breakpoint. Padrão: `false`. */
  bleed?: Responsive<boolean>;
  /** Espaço entre os itens, da escala. Por breakpoint. Padrão: `"sm"`. */
  gap?: Responsive<SpaceToken>;
  /** Item marcado (controlado). `null`: nenhum. */
  value?: string | null;
  /** Item marcado no início (não controlado). Padrão: `null`. */
  defaultValue?: string | null;
  /** Chamado com o valor do item marcado pelo `select()` do item. */
  onValueChange?: (value: string) => void;
  className?: string;
  classNames?: ClassNames<ScrollRowPart, ScrollRowClassState>;
  /** Props das subpeças: `scrollButton` vai às duas setas (`variant`, `color`, `rounded`, `className`…). */
  slotProps?: { scrollButton?: ScrollRowButtonProps };
}

/**
 * As props do `Button` que a seta aceita: as de estilo e as nativas do
 * `button`. A fileira guarda `size` ("icon"), `onClick`, `aria-label`,
 * `aria-controls`, `tabIndex` e o ícone.
 */
export type ScrollRowButtonProps = Partial<
  Pick<ButtonProps, "variant" | "color" | "rounded" | "className" | "classNames">
> &
  Omit<ComponentProps<"button">, "onClick" | "children" | "aria-label" | "aria-controls" | "tabIndex">;
```

`IconButtonProps` e `ButtonOwnProps` são internos no `button.tsx`. O
construtor confere se o `Pick` sobre a união `ButtonProps` dá o tipo esperado.
Se não der, ele exporta o tipo das props comuns do `Button`, sem mudar a API.

- `ref`, as props nativas e os eventos vão à raiz (K1). O tipo segue o `div`.
- `KitDefaults` (chave `ScrollRow`): `arrows`, `swipe`, `step`, `snap`,
  `centerActive`, `gap`, `className` e `classNames`. O padrão por breakpoint
  vai no `pieceDefaults` do `useKitDefaults`. A chave entra em
  `classStateComponents`.
- O `data-slot` interno marca `scroll-row`, `-viewport`, `-list` e `-item`.
  Ele não é API: o ajuste é por `classNames`.
  - Desvio registrado na T5: a seta é o `Button` do kit e mantém o
    `data-slot="button"` dele (como as setas das `Tabs`), não
    `scroll-row-button`. A parte `scrollButton` segue alcançável por
    `classNames.scrollButton`, `slotProps.scrollButton` e `slots.scrollButton`
    (este com `renderDefault`, acrescentado na revisão da T2).

Uso mínimo (o `@example` do TSDoc):

```tsx
<ScrollRow label="Categorias">{categorias.map((c) => <Chip key={c.id} href={c.href}>{c.nome}</Chip>)}</ScrollRow>
```

Avançado (seleção, centralizar, setas por breakpoint e sangria até a margem da
página):

```tsx
<ScrollRow
  label="Categorias de produto"
  value={categoria}
  onValueChange={setCategoria}
  centerActive
  snap="center"
  arrows={{ mobile: "never", md: "auto" }}
  bleed={{ mobile: true }}
>
  {categorias.map((c) => (
    <ScrollRowItem key={c.id} value={c.id} disabled={c.esgotada && "Sem estoque"}>
      {({ selected, select, disabled }) => (
        <Chip selected={selected} disabled={disabled} onClick={select}>
          {c.nome}
        </Chip>
      )}
    </ScrollRowItem>
  ))}
</ScrollRow>
```

### `ScrollRowItem`

```ts
export interface ScrollRowItemState {
  value: string | undefined;
  selected: boolean;
  /** O motivo (`string`) ou `true`, para o controle de dentro mostrar. */
  disabled: boolean | string;
  /** Marca este item (sem efeito se desabilitado ou já marcado). */
  select: () => void;
  /** Traz este item à vista; `"center"` o centraliza. */
  reveal: (align?: "nearest" | "center") => void;
}

export interface ScrollRowItemProps extends Omit<ComponentProps<"li">, "children" | "value"> {
  /** Valor do item na seleção. Único na fileira. */
  value?: string;
  /** Não se marca; `string` é o motivo (K2), repassado ao conteúdo. */
  disabled?: boolean | string;
  /** O conteúdo, ou uma função do estado (regra 6). */
  children: ReactNode | ((state: ScrollRowItemState) => ReactNode);
}
```

- **Composição.** O kit embrulha cada filho direto num `li` (a parte `item`).
  Um `ScrollRowItem` como filho direto vira esse `li`, com o valor, as props
  nativas e o estado. Qualquer outro filho vira um item sem valor.
- Arrays achatam (`Children.toArray`), e um `Fragment` conta como um item.
- O item é `flex-none` e `flex`. O filho estica na altura da fileira, e cards
  de alturas diferentes ficam iguais. Chip e avatar têm altura própria e não
  mudam.
- Marcar é explícito, pelo `select()`. O clique no item não marca sozinho, para
  que um botão secundário dentro do card não marque. O estado de seleção
  anunciado é do controle de dentro: `selected` no `Chip` (`aria-pressed`) e
  `aria-current` no link.

### `useScrollRegion` (público em `helpers`)

```ts
export interface ScrollRegionOptions {
  /** Eixo: `inline` (padrão) ou `block`. */
  axis?: OverflowAxis;
  /** Muda quando o conteúdo muda: refaz a medida e a lista de observados. */
  content?: unknown;
  /** Esmaece a ponta com conteúdo escondido. Padrão: `true`. */
  fade?: boolean;
  /** Os itens do passo e do "trazer à vista" (`"[role=tab]"`). Sem ele, o passo é 80% da largura visível. */
  itemSelector?: string;
  /**
   * Parada de Tab: `"auto"` (padrão) só quando rola e não há focável dentro;
   * `true` sempre que rola; `false` nunca.
   */
  focusable?: "auto" | boolean;
  /** Nome da região quando ela vira parada de Tab (um dos dois; sem nenhum, `messages.scrollableRegion`). */
  label?: string;
  labelledBy?: string;
}

export interface ScrollRegion<E extends HTMLElement = HTMLElement> {
  /**
   * Para a caixa que rola: `ref`, `className` (esmaecimento e rolagem suave),
   * `data-scroll-start`, `data-scroll-end` e, quando é parada de Tab,
   * `tabIndex`, `role="region"` e o nome. Overflow e barra ficam com quem usa.
   */
  regionProps: ScrollRegionProps<E>;
  edges: OverflowEdges;
  overflows: boolean;
  /** Rola um passo no sentido da leitura (RTL incluso). */
  scrollStep: (direction: "previous" | "next", step?: "page" | "item") => void;
  /** Traz o elemento à vista rolando só a região, nunca a página. */
  reveal: (element: Element, options?: { align?: "nearest" | "center"; instant?: boolean }) => void;
}

export function useScrollRegion<E extends HTMLElement = HTMLDivElement>(
  options?: ScrollRegionOptions,
): ScrollRegion<E>;
```

```tsx
// @example
const { regionProps, edges, scrollStep } = useScrollRegion({ content: pedidos, itemSelector: "[data-pedido]" });
<div {...regionProps} className={cn(regionProps.className, "flex gap-3 overflow-x-auto")}>…</div>
```

- **Por dentro:**
  - o `useOverflowEdges`, com a correção de RTL (`Math.abs(scrollLeft)`) e o
    ouvinte de `scroll` próprio, passivo (quem usa não precisa ligar
    `onScroll`);
  - as funções puras de `lib/scroll-region.ts`: `revealOffset` e `stepOffset`,
    sobre faixas lógicas (início/fim no sentido da leitura), e
    `toLogicalSpan`, que converte o retângulo em RTL;
  - a margem de "à vista" é a `scroll-padding-inline` (ou `-block`) da
    região, lida por `getComputedStyle`. O foco nativo, o snap e o JS respeitam
    a mesma folga.
- **Rolagem:**
  - `reveal` e `scrollStep` chamam `scrollBy` sem `behavior`, e vale o
    `scroll-behavior` do CSS: `motion-safe:scroll-smooth` na região, e o
    movimento reduzido já força `auto` (`tokens.css:375-394`);
  - `instant: true` (a montagem) passa `behavior: "instant"`.
- **`useOverflowEdges`** fica interno, como peça do hook (D6).

### Esmaecimento único (CSS)

- **O sistema é o `scroll-fade-x`/`scroll-fade-y` do shadcn,** que já está no
  `theme.css` (D4).
- **O kit soma um utilitário em `foundations/scroll.css` (novo, importado no
  `theme.css`):** `scroll-fade-edges`. Sem `animation-timeline`, ele zera
  `--scroll-fade-s`/`-t` na região sem `data-scroll-start` e
  `--scroll-fade-e`/`-b` na região sem `data-scroll-end`.
  - O seletor `.scroll-fade-edges:not([data-scroll-start])` vence o fallback do
    shadcn na mesma camada, por especificidade.
  - Os primitivos legados não levam a classe e ficam como estão.
- **O token `--scroll-fade-size`** fica no `:root` (`tokens.css`), com
  `calc(var(--spacing) * 6)` (24px, D5). O utilitário do shadcn já o lê.
- **A classe do hook:**
  - no eixo `inline`: `scroll-fade-x scroll-fade-edges motion-safe:scroll-smooth`;
  - no eixo `block`: `scroll-fade-y` e as mesmas duas.
- **Saem as cinco máscaras arbitrárias** (`[--fade-start:…]`,
  `[mask-image:…]`). O `scroll-px-6` das `Tabs` vira
  `scroll-px-(--scroll-fade-size)`.
- **O `hiddenScrolls` do `docs:shots`** passa a ler `--scroll-fade-s`/`-e`/`-t`/`-b`.
  São propriedades registradas, então o valor computado já vem em px e dispensa
  a sonda.

## Comportamento

### Setas

- **Sobrepostas às pontas da raiz** (D2): `absolute`, no meio da altura, em
  `start-0`/`end-0`. São um botão redondo de ícone, de superfície sólida (o
  visual sai do mockup), por cima da ponta esmaecida. Não ocupam espaço e não
  movem o layout ao aparecer.
  - Desvio registrado na T5: no `always`, a seta fixa da ponta (desabilitada)
    cobria o primeiro e o último item com a fileira parada (a folga só vale
    ao rolar). Nesse modo a lista recua a largura da seta mais `--spacing(2)`
    nas duas pontas (`--scroll-row-inset`, nas tabelas por breakpoint), e as
    setas passam a ocupar esse espaço. Com `always` e `bleed`, o primeiro item
    fica recuado do título pela largura da seta. No `auto` e no `never`, nada
    muda.
- **Os modos, por CSS,** pelas tabelas estáticas de tela e de contêiner
  (`useResponsiveClasses`; o escopo sai do contexto, como em toda peça):

  | Modo     | Sem estouro    | Com estouro, na ponta                                   | Com estouro, longe da ponta |
  | -------- | -------------- | ------------------------------------------------------- | --------------------------- |
  | `auto`   | não aparecem   | a seta da ponta some (`invisible`, sai da árvore acessível) | visíveis               |
  | `always` | desabilitadas  | a seta da ponta fica desabilitada (`aria-disabled`)     | visíveis                    |
  | `never`  | não aparecem   | não aparecem                                            | não aparecem                |

  As classes leem o `data-overflow` e o `data-scroll-*` da raiz
  (`group/scroll-row`). O JS só põe o `aria-disabled` pela medida das pontas.
- **O clique** chama `scrollStep`:
  - `page` leva o primeiro item cortado do lado da seta para a ponta oposta,
    fora da folga;
  - item mais largo que a vista cai em 80% da largura;
  - `item` traz o próximo item cortado inteiro à vista.
- **A folga** (`scroll-padding-inline`) soma o esmaecimento e, no breakpoint em
  que a seta aparece, a largura dela mais `--spacing(2)`. O item trazido à
  vista nunca fica sob a seta.

### Gesto: toque, trackpad e mouse

- **`swipe` ligado:** `overflow-x-auto overflow-y-hidden overscroll-x-contain`,
  sem barra (`no-scrollbar`). Toque e trackpad são nativos.
- **Arraste do mouse** (D9, hook interno `use-drag-scroll.ts`):
  - começa com `pointerdown` de mouse, botão principal, fora de campo de texto;
  - vira arraste depois de 6px. A raiz leva `data-dragging` (`cursor-grabbing`,
    `scroll-auto`, snap desligado durante o arraste) e o `pointer` é
    capturado;
  - ao soltar, o primeiro `click` é engolido na captura, e o link arrastado não
    navega;
  - o `dragstart` nativo de link e imagem é cancelado dentro da viewport.
- **O arraste lê o `overflow-x` computado** no `pointerdown`. Com `hidden`, o
  `swipe` está desligado naquele breakpoint e não há arraste. Assim o JS não
  resolve o breakpoint.
- **`swipe` desligado:** `overflow-hidden`. Só as setas e o foco rolam (o
  navegador ainda rola a caixa `hidden` para mostrar o foco).
- **Snap:** `snap-x snap-mandatory` na viewport e `snap-start`/`snap-center`
  no item. Sem snap por padrão.

### Item ativo e centralizar

- **O item ativo** é o `li` marcado (`value`). Sem seleção, é o item que contém
  `[aria-current]:not([aria-current="false"])`, o link da página atual. Assim
  uma fileira de links feita com o `linkRenderer` acha o ativo pela rota
  (regra 3) sem id do app.
- **Quando o ativo entra à vista:**
  - na montagem, `instant`;
  - a cada troca, suave;
  - quando a viewport muda de largura. Só a largura conta, como no
    `useRevealCurrentStep`: rolagem manual não é desfeita.
- **`centerActive`:** o ativo vai ao centro, e o clique em qualquer item o
  centraliza (`click` em bolha no `li`, só rolagem). Sem ele, o ativo só entra
  à vista (`nearest`) e o clique não rola.
- **O foco** num item fora da vista o traz à vista (`nearest`), pela folga do
  `scroll-padding`.

### Seleção

- **Estado:** `useControllableState<string | null>` (`value`,
  `defaultValue`, `onValueChange`; `name: "ScrollRow.value"`). Nunca um par
  `useState`.
- **Marcar:** o `select()` do item chama o `setValue`. Marcar o marcado não faz
  nada (`Object.is`), e clicar de novo não desmarca (D8). Item `disabled` não
  marca.
- **`data-selected`** vai no `li` marcado. O conteúdo recebe `selected` pela
  função.

### Teclado

- **Sem seleção:** Tab nativo. Cada focável dos itens é uma parada, e o foco
  traz o item à vista. É uma lista de links e cards, não um widget composto; os
  itens podem ter mais de um focável.
- **Com seleção, foco itinerante (D7):**
  - uma parada de Tab, no primeiro focável do item marcado (ou do primeiro
    habilitado);
  - `←`/`→` (invertidas em RTL), `Home` e `End` movem o foco entre itens, e o
    item focado entra à vista;
  - `disabled: true` sai das setas; com motivo, fica (como no `ChipGroup`);
  - `Enter` e `Espaço` são do controle de dentro.
  - Implementação: depois de cada commit, `tabIndex` 0/-1 no primeiro
    `tabbable` de cada item (lib `tabbable`, já dependência).
- **Sem focável nos itens** (imagens, texto): a viewport vira parada de Tab com
  estouro (`focusable: "auto"`), e as setas do teclado rolam de forma nativa.
- **As setas visuais** ficam fora da ordem do Tab (`tabIndex={-1}`), como nas
  `Tabs`. O teclado rola pelo foco e pelas setas do teclado, e o leitor de tela
  as alcança pelo nome.

### Leitor de tela (ARIA)

- A raiz é um `div`, a viewport é um `div` e a lista é um `ul` com
  `aria-label={label}`. Os itens são `li`, e a contagem é anunciada.
- A viewport que vira parada de Tab ganha `role="region"` e o mesmo nome. Sem
  `label`, usa `messages.scrollableRegion`.
- As setas são `Button` com `aria-label` (`messages.scrollRowPrevious`:
  "Itens anteriores"; `scrollRowNext`: "Próximos itens") e `aria-controls`
  apontando para a viewport.
- A seleção não muda papéis. O estado é do controle de cada item. Para um
  grupo de opções com papel próprio, o kit tem `ChipGroup`, `ButtonToggle` e
  `Tabs`; a página da peça diz quando usar cada um.

### Larguras (390, 820, 1440) e sangria

- **390:**
  - setas escondidas pelo padrão (D3);
  - gesto e esmaecimento indicam que há mais;
  - com `bleed`, a viewport vaza até a borda da tela:
    `-mx-(--page-gutter) px-(--page-gutter)`, com a folga somando o gutter.
    O primeiro item alinha com o texto da página, e os outros correm até a
    borda.
- **820 e 1440:** setas `auto`, passo `page` e arraste do mouse.
- **Nada cortado em silêncio:** o esmaecimento ou a seta sinalizam sempre, e o
  `docs:shots` confere. Não há rolagem lateral da página: a sangria é
  exatamente o gutter.
- **Foco e sombra:** a viewport tem `p-2 -m-2` (sem `bleed`) ou só o bloco
  (`py-2 -my-2`, com `bleed`). O contorno de foco e a sombra de card não são
  cortados (o recurso do `Stepper`).
- **`--page-gutter`** (D11): a `Page` e o `Container` com `gutters` o definem
  (`--spacing(4)`; `--spacing(8)` a partir de `md`) e passam a usar
  `px-(--page-gutter)`. Fora deles a variável cai em `0px`, e o `bleed` não faz
  nada.

### RTL

- Toda conta é lógica (início e fim no sentido da leitura) e vira física só no
  `scrollBy` (`toLogicalSpan`, sinal invertido).
- `useOverflowEdges` usa `Math.abs(scrollLeft)`.
- O esmaecimento do shadcn já segue o `dir`.
- As setas usam `start-0`/`end-0`, e o ícone (`icons.prev`/`icons.next`) leva
  `rtl:rotate-180`. As `Tabs` ganham o mesmo.
- As setas do teclado invertem.
- O arraste é físico e funciona igual.

### Movimento reduzido

- A rolagem suave vem só do CSS (`motion-safe:scroll-smooth`). Com
  `prefers-reduced-motion: reduce`, o kit já força `scroll-behavior: auto`. O
  JS nunca pede `smooth`.
- A seta que some (`auto`) usa os tokens de duração, que zeram nesse modo.
- O esmaecimento ligado à rolagem não é movimento e continua.

### Avisos em dev (regra 5, `warnOnce`)

- `ScrollRowItem` fora de um `ScrollRow`, ou embrulhado em outro componente
  (deixa de ser filho direto): diz para pô-lo como filho direto.
- `value`/`defaultValue` sem nenhum `ScrollRowItem` com `value`, ou um valor
  que não está nos itens (avisa só quando há itens com valor).
- `value` repetido entre itens.
- Seleção sem `label`: o grupo fica sem nome.
- O item marcado sem estado anunciado: nenhum descendente com `aria-pressed`,
  `aria-selected`, `aria-current` ou `aria-checked`. O aviso diz para passar
  `selected` ao `Chip` ou `aria-current` ao link.
- Num mesmo breakpoint, `arrows` resolvido em `never` e `swipe` em `false`:
  conteúdo inalcançável no mouse e no toque. A conta é pura, por
  `resolveResponsive` em cada breakpoint, sem DOM.

## Migração interna (sem mudar a API)

| Peça                     | Antes                                     | Depois                                                                                                                                      |
| ------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `Tabs`                   | máscara, 0,8, `scrollIntoView`            | `useScrollRegion({ content: tabs, itemSelector: '[role="tab"]', focusable: false })`; setas ao lado, uma por lado, como hoje; `scrollStep("…", "page")`; a ativa entra à vista com `reveal`, também na montagem (D14); setas espelham em RTL |
| `ButtonToggle`           | máscara pelo grupo, `revealPressed`       | hook no trilho; `data-scroll-*` seguem também na raiz (estado público em `buttonToggleStates`); `reveal(pressed, { instant })` na montagem e suave depois |
| `Stepper`                | máscara, `revealCurrentStep`, região à mão | hook na faixa (`focusable: "auto"`, `label: listLabel`); `useRevealCurrentStep` mantém a regra de largura e chama `reveal`; `-m-2 p-2` fica |
| `Markdown` (tabela)      | máscara, região sempre que rola           | hook com `focusable: true` e `label: messages.scrollableTable`; `data-scroll-*` seguem na parte                                              |
| `Dialog` (corpo)         | máscara vertical, `tabbable` à mão        | hook com `axis: "block"`, `focusable: "auto"` e `labelledBy` do título                                                                      |

Os testes existentes dessas peças continuam valendo sem mudança. É a prova de
que a migração não mudou o comportamento. O que muda à vista:

- o esmaecimento abre aos poucos ao rolar;
- o esmaecimento fica certo em RTL;
- a rolagem das setas fica suave e alinhada a uma aba;
- a ativa entra à vista na montagem.

## Decisões em aberto (com recomendação)

- **D1. Nome.** `ScrollRow` (recomendado) ou `SlideGroup`.
- **D2. Onde ficam as setas.** Sobrepostas às pontas, redondas e de superfície
  sólida (recomendado): não movem o layout, servem a chip e a capa e convivem
  com a sangria. A outra opção é ao lado da faixa, como nas `Tabs`, que seguem
  assim.
- **D3. Padrão de `arrows`.** `{ mobile: "never" }` sobre `auto`
  (recomendado): no celular, gesto e esmaecimento bastam. A outra opção é
  `auto` em toda largura.
- **D4. Sistema de esmaecimento.** Adotar o `scroll-fade-x/y` do shadcn como o
  único, com a correção por `data-scroll-*` no navegador sem animação ligada à
  rolagem (recomendado). A outra opção é um utilitário só do kit, com dois
  sistemas convivendo.
- **D5. Tamanho do esmaecimento.** Token único `--scroll-fade-size` de 24px no
  `:root`, que leva junto os primitivos legados de até 40px para 24px
  (recomendado). A outra opção é o token só nas peças do kit.
- **D6. Mecanismo público.** `useScrollRegion` em `helpers`, com o
  `useOverflowEdges` interno como peça dele (recomendado; o K8 do programa
  troca o nome). A outra opção é publicar os dois.
- **D7. Teclado com seleção.** Foco itinerante: uma parada de Tab, setas entre
  itens (recomendado). Sem seleção, Tab nativo.
- **D8. Seleção.** Única, marcada só pelo `select()`, e clicar de novo não
  desmarca (recomendado). A seleção múltipla fica com o `ChipGroup`.
- **D9. Arraste do mouse.** Faz parte do `swipe`, ligado por padrão, com
  limiar de 6px e clique engolido após arrastar (recomendado). A outra opção é
  uma prop separada e desligada.
- **D10. Passo.** `step: "page"`, alinhado a item, como padrão, e `"item"`
  como opção, no `KitDefaults` (recomendado). As `Tabs` deixam a fração fixa
  de 0,8.
- **D11. Sangria.** `--page-gutter` nasce aqui, na `Page` e no `Container`
  (recomendado). A E3 (K6) pode publicá-la junto com a geometria da casca.
- **D12. `slotProps`.** Consumir o tipo que a E2/E3b fixar. Se esta entrega
  chegar antes, ela cria o `SlotProps<M>` mínimo em `lib/customization`
  (recomendado).
- **D13. `Markdown` e `Dialog`** migram nesta entrega, com a parada de Tab
  mantida por `focusable` (recomendado). A outra opção é deixá-los para a E8.
- **D14. `Tabs` na montagem.** Trazer a ativa à vista na montagem
  (recomendado): agora isso rola só a lista, nunca a página.
- **D15. Seção e categoria.** `components/shell/scroll-row`, categoria
  "casca", ao lado de `Row` e `Stack` (recomendado). A outra opção é
  "contencao".
- **D16. Carrossel futuro.** Peça própria sobre o `useScrollRegion`, não props
  do `ScrollRow` (recomendado).

## Mockup antes do visual

Antes da T2, o dono aprova um mockup com:

- três fileiras: chips de categoria com seleção centralizada; avatares de
  parceiros de 64px com nome; capas de produto de 160px com título longo;
- cada fileira em 390, 820 e 1440, nos temas claro e escuro;
- as setas sobrepostas (D2) em `auto`: no início, no meio e no fim; em
  `always` desabilitada na ponta;
- o esmaecimento de 24px com a seta por cima;
- a sangria em 390 dentro de uma `Page`;
- uma fileira em RTL;
- as `Tabs` antes e depois (esmaecimento progressivo, setas em RTL);
- um primitivo legado com o esmaecimento de 40px e de 24px (D5).

A captura feita para avaliar não fica no repositório.

## Testes rápidos

Só unitário onde há lógica. Nenhum e2e novo e nenhum `play`.

- **`lib/scroll-region.test.ts`** (funções puras, valores literais):
  - `revealOffset` com `nearest` (escondido antes, depois, já visível = 0,
    com folga) e `center`;
  - `stepOffset` com `page` e `item` para os dois lados, incluindo o item mais
    largo que a vista (80%);
  - `toLogicalSpan` em RTL.
- **`lib/use-scroll-region.test.tsx`** (jsdom, com `scrollWidth`,
  `clientWidth` e `scrollLeft` definidos no elemento):
  - as pontas e o `data-scroll-*` ao rolar;
  - RTL com `scrollLeft` negativo;
  - `focusable` em `auto`/`true`/`false`, com e sem focável dentro;
  - `scrollStep` e `reveal` chamam `scrollBy` com o sinal certo em LTR e RTL;
  - `instant` passa `behavior: "instant"`.
- **`components/shell/scroll-row/scroll-row.test.tsx`:**
  - `aria-disabled` das setas nas pontas;
  - o clique em "Próximos itens" rola para a frente (e para trás em RTL);
  - seleção controlada e não controlada pelo `select()`, com `data-selected`;
  - `centerActive` centraliza na troca de valor;
  - foco itinerante: `→` vai ao próximo e pula `disabled: true`, `Home`/`End`,
    e RTL inverte;
  - os avisos de dev da seção acima.
- **Migração:** os testes atuais de `Tabs`, `ButtonToggle`, `Stepper`,
  `Markdown` e `Dialog` passam sem edição (o `button-toggle.test.tsx:164-179`
  cobre o `data-scroll-*` na raiz).
- **`apps/docs/scripts/shots.test.mjs`:** o caso do esmaecimento lê as
  variáveis novas.
- **A guarda de contrato da E2,** se já existir: o `ScrollRow` entra com uma
  fixture mínima.
- **Por task:** `make check:fast PATHS=…`.

## Documentação mínima

- TSDoc de toda prop, com o `@example` mínimo e o avançado no `ScrollRow` e um
  `@example` no `useScrollRegion`.
- Página `apps/docs/content/pt-BR/componentes/scroll-row.doc.tsx`, só no
  essencial:
  - resumo;
  - uso com controles (`arrows`, `swipe`, `snap`, `centerActive`);
  - um exemplo: `apps/docs/examples/scroll-row/categorias.example.tsx`, com
    chips, seleção centralizada e sangria;
  - `api: ["ScrollRow", "ScrollRowItem"]`;
  - uma linha sobre "quando usar `ChipGroup`/`Tabs`" e sobre o
    `useScrollRegion` para a faixa própria.
- `componentCategories` e `partsByKey`. A linha na tabela do guia do
  consumidor sai pelo `make docs:agent-guide`.
- Os exemplos de avatares, capas e links externos ficam para a E9.

## Tasks (em ordem; arquivos disjuntos onde dá)

- **T0. Mockup** (seção acima): o dono aprova D2, D3 e D5 antes da T2.
- **T1. Mecanismo:**
  - `lib/scroll-region.ts` e `.test.ts`;
  - `lib/use-scroll-region.ts` e `.test.tsx`;
  - `hooks/use-overflow-edges.ts` (RTL e ouvinte próprio);
  - `foundations/scroll.css` (novo), `styles/theme.css` (import) e
    `foundations/tokens.css` (`--scroll-fade-size`);
  - `lib/messages.ts` e `lib/messages/en-US.ts` (`scrollableRegion`,
    `scrollRowPrevious`, `scrollRowNext`; todas as mensagens desta entrega);
  - `helpers.ts` e `helpers.test.ts`;
  - `apps/docs/scripts/shots.mjs` e `shots.test.mjs`.
- **Depois da T1, em paralelo:**
  - **T2. Peça:**
    - `components/shell/scroll-row/scroll-row.tsx`,
      `scroll-row.styles.ts`, `use-drag-scroll.ts`,
      `use-roving-items.ts` e `scroll-row.test.tsx`;
    - `lib/kit-defaults.tsx`, `lib/kit-defaults-classes.ts` e
      `src/index.ts`;
    - `lib/customization.ts`, só se D12 pedir;
    - o changeset.
  - **T2b. Gutter:** `components/shell/page/page.tsx` e
    `components/shell/row/row.tsx` (`Container`).
  - **T3a. Tabs:** `components/navigation/tabs/tabs.tsx`. Rebase sobre a E1,
    que mexe no mesmo `scrollIntoView`. Conflito local com a E3b (`itemProps`
    nas abas): quem chega depois resolve.
  - **T3b. ButtonToggle:** `components/actions/button-toggle/button-toggle.tsx`.
  - **T3c. Stepper:** `components/navigation/stepper/stepper.tsx`.
  - **T3d. Markdown e Dialog:**
    `components/content/markdown/markdown-elements.tsx` e
    `components/overlay/dialog/dialog.tsx`.
- **T4. Vitrine mínima (depois da T2):**
  - `apps/storybook/stories/shell/scroll-row.stories.tsx`, sem `play`:
    `Playground` com chips e seleção, `Capas` com cards, sangria e snap, e
    `Customizado` com `classNames` em `item` e `scrollButton`;
  - a página e o exemplo do site;
  - `apps/docs/app/api/parts.ts` e `apps/docs/app/catalog/categories.ts`;
  - `make docs:agent-guide`.
- **T5. Crítica de UX** (skill `impeccable`: critique e polish) nas stories em
  390, 820 e 1440:
  - `make docs:shots PAGES="/componentes/scroll-row /componentes/tabs /componentes/button-toggle /componentes/stepper"`;
  - a correção vai na peça, nos arquivos da T2.

## Changeset previsto

`.changeset/e6b-scroll-row.md`, minor, sem release por entrega (o lote sai
junto):

```md
---
"@geminexus/reactify": minor
---

`ScrollRow` e `ScrollRowItem`: fileira que rola na horizontal para chips,
avatares, cards e capas, com setas por breakpoint (`auto`, `always`, `never`),
gesto ou só setas, seleção opcional, item ativo centralizado, snap e sangria até
a margem da página. `useScrollRegion` em `helpers`: mede as pontas, esmaece, dá
um passo, traz um item à vista e vira parada de Tab.

`Tabs`, `ButtonToggle`, `Stepper`, a tabela do `Markdown` e o corpo do `Dialog`
usam o mesmo mecanismo. O esmaecimento abre aos poucos ao rolar, fica certo em
RTL e mede 24px em todo o kit (`--scroll-fade-size`; nos primitivos
`CodeBlock`, `Attachment` e `MessageScroller` ele passa de até 40px para 24px).
As setas das `Tabs` espelham em RTL, rolam até o limite de uma aba e trazem a
aba ativa à vista já na montagem, sem rolar a página. A rolagem pelas setas é
suave, exceto com movimento reduzido. `Page` e `Container` publicam
`--page-gutter`.
```

## Riscos

- **O foco itinerante mexe no `tabIndex` de elemento do filho.**
  - O React não o sobrescreve se o filho não passa `tabIndex`.
  - Mitigação: só no modo seleção, só no primeiro `tabbable` do item, e
    documentado.
- **O suporte à animação ligada à rolagem varia por navegador.** O fallback do
  kit cobre a falta. O mockup confere Chromium e WebKit.
- **Snap com arraste:** o snap é desligado durante o arraste, e o navegador
  reencaixa ao religar. Isso se confere no mockup.
- **A seta sobreposta cobre parte do item pequeno.** A folga
  (`scroll-padding`) impede que o item trazido à vista fique sob ela. A crítica
  em 390 e 820 decide o tamanho do botão.
- **Conflitos de arquivo:** `tabs.tsx` (E1, E3b) e `--page-gutter` (E3, K6).
  A ordem está nas tasks.
