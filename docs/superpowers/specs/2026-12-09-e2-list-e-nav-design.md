# E2. List e Nav: contrato de peça e de item

Data: 2026-12-09. Estado: proposta para aprovação do dono. Programa:
[`2026-12-09-programa-lista-design.md`](2026-12-09-programa-lista-design.md)
(entrega E2, contratos K1 e K2). Caminhos relativos a
`packages/reactify/src/`, salvo indicação.

## Objetivo

Fechar os contratos K1 (peça) e K2 (item) nas peças que o app Lista mais usa:
a `List` (com o `ListItem`) e a navegação (`NavList`, `Drawer`, `BottomNav`).

- Raiz e item aceitam props nativas e eventos.
- O conteúdo do item é `ReactNode`.
- A forma que varia sai por composição.
- A `List` monta cada conteúdo uma vez e solta a mídia.

Entra também a infraestrutura que a E3b estende: `slotProps`, o leitor de
texto de item (`textOf`) e a guarda genérica de contrato.

**Teste de fogo** (o caso do relatório), que a API desta spec tem de resolver
sem contorno (ver "Teste de fogo"):

- linha de música com a coluna do código à esquerda, o título forte, os
  artistas e uma terceira linha opcional;
- preload no `onPointerEnter` e no `onFocus` do item;
- ranking numerado.

O uso mínimo continua em uma linha.

## Estado atual (medido em `4d3b816f`)

- `className` vai no `ul` e no esqueleto, não na raiz (`list.tsx:355`,
  `:373`). A raiz `div @container` não recebe nada. Sem props nativas, sem
  `ref`.
- O `status` é montado duas vezes: no `meta` da ponta e numa cópia abaixo do
  texto (`list.tsx:504`, `:519`). Cada cópia é escondida por CSS de contêiner.
- Mídia em placa fixa de 40px (`size-10`, `list.tsx:203`). O fio `inset`
  presume essa largura (`data-media:before:left-16`, `:257`).
- `title` e `description` só aceitam `string` (`list.tsx:46`, `:48`). O
  `disabled` não aceita motivo (`:88`).
- Não há `renderItem`, `itemProps`, `getItemId` nem `ordered`. O `QueryState`
  não recebe `skeleton` nem `slots` de fora (`:356-370`).
- `ListItem`: grade de duas linhas implícitas com a mídia em
  `row-span-2` (`list-item.tsx:144`, `:149`). Com a mídia mais alta que o
  título e a descrição juntos, a sobra se divide entre as duas linhas `auto`.
  Abre-se então um vão entre o título e a descrição: o comentário da linha 149
  só vale para a mídia de 40px. `list-item-end` e o bloco de baixo emitem
  `data-slot` sem parte (`:188`, `:222`).
- Nav (`shell/nav/nav.ts`):
  - rótulo só `string` (`:10`, `:38`, `:58`, `:75`, `:90`, `:103`);
  - link sem `onSelect` nem props extras (só `data-testid`, `:32`);
  - a `NavAction` não tem `badge`, `disabled` nem `mobile` (`:87-96`);
  - grupo não aceita ação (`:66`, `:78`).
- `BottomNav` filtra grupo e ação (`bottom-nav.tsx:105-108`). O link
  desabilitado não mostra o motivo na tela, só na descrição acessível.
- `NavList` não repassa props nativas ao `<nav>` (`nav-list.tsx:80-110`).

## Escopo

1. **Infra comum** (contrato formal na E3b §1): tipo `SlotProps` e
   `mergeSlotProps`; `slotProps` como chave de customização do `KitDefaults`;
   `textOf` interno; `data-*` livres no `LinkRenderProps`; a guarda de
   contrato.
2. **`ListItem`**:
   - props nativas na raiz;
   - partes compostas;
   - `href` e `onClick` próprios;
   - `status`, `details` e `textValue`;
   - `disabled` com motivo;
   - grade corrigida;
   - no contexto da `List`, a raiz é o `li`.
3. **`List`**:
   - raiz na `div`;
   - `renderItem`, `getItemId` e `itemProps`;
   - `ordered` e `start`;
   - conteúdo `ReactNode`;
   - mídia livre;
   - `status` único;
   - `slotProps`;
   - partes completas.
4. **Nav**:
   - rótulo `ReactNode` com `textValue`;
   - `onSelect` em todo link;
   - ação em todos os níveis;
   - `badge`, `disabled` e `mobile` na ação;
   - `mobile` no grupo;
   - `disabled` em todo item;
   - `itemProps` na `NavList`, na `Drawer`, na `BottomNav` e no `AppShell`;
   - a `BottomNav` desenha ação e grupo e mostra o motivo;
   - props nativas na raiz da `NavList`.
5. **Guarda de contrato**, com fixtures da `List`, do `ListItem`, da `NavList`
   e da `BottomNav`.

## Fora de escopo

- Rolagem infinita da `List` (E3). Mídia de capa na grade (E6). Densidade
  "Padrão" e `{ mobile: v }` da `List` (E8).
- `headingLevel` do título de seção da `NavList` e montagem única do selo de
  contagem (E4). Os vazamentos `navItemName`, `NavIconBadge` e `visibleCount`
  (E8).
- Parts e States das demais peças e a guarda nelas (E3b). O `Empty` do
  `QueryState` (E4).
- Setas dentro da `List` (foco itinerante): a lista segue com uma parada de
  Tab por item interativo, como hoje.
- `renderItem` com peças compostas na Nav: a config cobre as formas da
  navegação; evento e atributo por item saem do `itemProps`.

## API proposta

### 1. Infra comum

O contrato completo do `slotProps` (regras de mescla, precedência e
convenção de nomes) é a E3b §1. Esta entrega o implementa e já o usa.

```ts
// lib/customization.ts (público, como o renderSlot)
export type SlotProps<M> = { [K in keyof M]?: Partial<M[K]> };
export function mergeSlotProps<P extends object>(
  ...layers: ReadonlyArray<Partial<P> | undefined>
): Partial<P>;
```

- `CustomizationKey` passa a incluir `"slotProps"`.
- `useKitDefaults` mescla o `slotProps` dos níveis e da instância, subpeça a
  subpeça, com `mergeSlotProps`.
- O `KitComponentDefaults` troca o `Pick` de cada chave por um
  `PickDefaults<P, K>`. Ele soma `"slotProps"` quando a peça tem a prop, para
  que as tasks paralelas da E3b não editem o `kit-defaults.tsx`.

```ts
// lib/item-text.ts (interno)
/**
 * O texto de um rótulo `ReactNode`: ele mesmo, se é texto; senão o
 * `textValue`; senão `undefined`, com `console.error` em dev
 * ("<where>: rótulo que não é texto pede `textValue`").
 */
export function textOf(label: ReactNode, textValue: string | undefined, where: string): string | undefined;
```

O `LinkRenderProps` (`lib/kit-provider.tsx`) ganha
`[key: \`data-${string}\`]: string | undefined`. A mudança é aditiva e deixa
os `data-*` do `itemProps` chegarem tipados ao `linkRenderer`.

### 2. `ListItem`

Duas formas sobre o mesmo desenho:

- **Por props** (como hoje, e o que a `List` usa por baixo). Com `title`, os
  `children` seguem como o conteúdo extra sob o texto.
- **Composta.** Sem `title`, os `children` são as partes (`ListItemTitle`…).
  Cada parte se posiciona sozinha na grade.

```ts
/** Tamanho da mídia: 32, 40, 56 ou 72px; `auto` segue o conteúdo (coluna de código, sigla). */
export type ListMediaSize = "sm" | "md" | "lg" | "xl" | "auto";
/** `plate`: placa neutra (borda e fundo), com a via do `accent`. `none`: só o conteúdo, com o raio. */
export type ListMediaFrame = "plate" | "none";

export interface ListItemProps
  extends Omit<HTMLAttributes<HTMLElement>, "title" | "children" | "onClick">,
    KitCommonProps {
  ref?: Ref<HTMLElement>;              // `div` solto; `li` dentro da List
  title?: ReactNode;                   // com ele, forma por props
  description?: ReactNode;
  details?: ReactNode;                 // novo: terceira linha, dados secundários
  icon?: ReactNode;
  media?: ReactNode;
  meta?: ReactNode;                    // ponta, nunca desce
  status?: ReactNode;                  // novo: ponta no contêiner largo; abaixo de `sm`, linha própria
  actions?: ReactNode;
  children?: ReactNode;                // com `title`: extra sob o texto; sem `title`: as partes
  textValue?: string;                  // novo: nome do item quando o título não é texto
  href?: string;                       // novo: o título vira link esticado
  onClick?: () => void;                // novo: o título vira botão esticado (Enter e Espaço)
  selected?: boolean;
  disabled?: boolean | string;         // texto: o motivo, na tela e no leitor
  density?: Responsive<KitDensity>;
  className?: string;
  classNames?: ClassNames<ListItemPart, ListItemClassState>;
}

export const listItemParts = [
  "position", "media", "title", "description", "details", "meta", "status", "actions",
] as const;
```

Peças compostas (todas com props nativas e `ref`; a classe soma por último às
de `classNames`):

```ts
type ListItemPartProps = HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> };

/** Sem filhos, a posição da linha na List `ordered` (`formatNumber("integer")`). */
export function ListItemPosition(props: ListItemPartProps): ReactElement;
export function ListItemMedia(
  props: ListItemPartProps & { size?: ListMediaSize; frame?: ListMediaFrame; accent?: ListAccent },
): ReactElement;
/** Leva o link ou o botão esticado do item (`href`, `onClick`). */
export function ListItemTitle(props: ListItemPartProps): ReactElement;
export function ListItemDescription(props: ListItemPartProps): ReactElement;
export function ListItemDetails(props: ListItemPartProps): ReactElement;
export function ListItemMeta(props: ListItemPartProps): ReactElement;
export function ListItemStatus(props: ListItemPartProps): ReactElement;
/** Com `actions`, desenha o `ActionMenu` do item, nomeado por `messages.actionsOf(textValue)`. */
export function ListItemActions(
  props: ListItemPartProps & { actions?: ReadonlyArray<ActionConfig> },
): ReactElement;
```

**Grade** (sem `gap`: a coluna vazia não deixa vão; o espaço é margem da
parte):

| Colunas | posição · mídia · texto (`minmax(0,1fr)`) · meta · status · ações |
| ------- | ----------------------------------------------------------------- |
| Linhas  | título · descrição · detalhes · status abaixo de `sm` · sobra `1fr` |

- A mídia ocupa todas as linhas (`row-[1/-1]`). Com a última linha em `1fr`, a
  sobra de uma mídia alta vai inteira para ela. O título e a descrição ficam
  colados em qualquer altura de mídia, o que corrige `list-item.tsx:149`.
- O `status` é um elemento só:
  - de `sm` do contêiner para cima, fica na coluna da ponta, na linha do
    título;
  - abaixo, passa para a 4ª linha, da coluna do texto até a borda
    (`@max-kit-sm:`).

  Sem contêiner em volta (`ListItem` solto), fica na ponta.
- `position`, `meta`, `status` e `actions` têm a altura de uma linha do título
  (`h-lh`) e centram nela o conteúdo, como a ponta de hoje.
- O fio `inset` sai de um elemento interno na coluna do texto, na última
  linha. Ele começa onde o texto começa, qualquer que seja a mídia, e
  substitui o `left-16` e o `data-media`.

**Comportamento:**

- `href`: o `ListItemTitle` embrulha o conteúdo no link do `linkRenderer`, com
  `after:inset-0` (o item todo é a área de clique).
- `onClick`: o mesmo, com um `button`. Com os dois juntos, vale o `href`, com
  aviso em dev, como hoje.
- O `onClick` do `ListItem` não é o clique nativo da raiz. O clique nativo
  pegaria o clique das ações e dos links internos. Ele é o do botão esticado,
  que já recebe o clique da linha toda.
- `disabled`: sem link nem clique; as ações ficam inertes; a mídia, o título e
  as ações esmaecem.
  - Com texto, o motivo aparece como uma linha de apoio depois da descrição,
    em `text-meta` legível, e é lido pelo leitor de tela.
  - Sem motivo e sem `description`, avisa em dev (como hoje).
- `textValue`: com o título em texto, é ele mesmo. Com o título em nó e
  `actions` em config, falta nome ao menu: `console.error` em dev, e o menu
  usa `messages.moreActions`.
- Em dev, `href` ou `onClick` sem `ListItemTitle` na forma composta avisa.
  Sem título, não há onde pôr o link.

**Dentro da `List`**, a raiz do `ListItem` é o `li` da linha. A `List` passa
por contexto:

- a forma (`layout`), o divisor e a densidade;
- a animação de entrada e saída (`listItemPresence`);
- a posição e o `itemProps` daquele item;
- as `classNames` dela, que somam às partes do item;
- o `onItemClick` (abre o item sem `href` nem `onClick` próprios).

O `li` leva:

- `aria-current="true"` quando `selected`;
- `data-selected` e `data-disabled`;
- as classes de linha ou cartão de hoje.

Fora da `List`, a raiz é um `div` sem papel, como hoje: a opção do
`Autocomplete` e o comando da `CommandPalette` seguem iguais.

### 3. `List`

```ts
export interface ListItemRenderState {
  /** Índice em `items`, a partir de 0. */
  index: number;
  /** A posição mostrada no `ordered`: `start + index`. */
  position: number;
  layout: ListLayout;
}

/** Props do `li` de cada item: eventos, `data-*`, `aria-*`, `className`, `style`. */
export type ListItemDomProps = Omit<ComponentProps<"li">, "children" | "onClick" | "ref" | "value">;

/** As subpeças que a List desenha, para `slotProps`. */
export interface ListSlotProps {
  queryState: Pick<
    QueryStateProps<unknown>,
    "skeleton" | "slots" | "errorMessage" | "className" | "classNames"
  >;
  actionMenu: Pick<ActionMenuProps, "rounded" | "className" | "classNames">;
}

interface ListBaseProps<R> extends Omit<ComponentPropsWithRef<"div">, "children">, KitCommonProps {
  items: ReadonlyArray<R>;
  label: string;
  layout?: Responsive<ListLayout>;
  density?: Responsive<KitDensity>;
  columns?: Responsive<ListColumns>;
  divider?: ListDivider;
  query?: Partial<Omit<DataStateInput<unknown>, "data">>;
  loading?: boolean;
  empty?: EmptyConfig;
  onItemClick?: (item: R) => void;
  /** Lista numerada: `ol`, com a posição de cada item na frente (`ListItemPosition`). */
  ordered?: boolean;
  /** Primeira posição (a página 2, com 20 por página, começa em 21). Padrão: 1. */
  start?: number;
  /** Tamanho da mídia de todos os itens. Padrão: `md` (40px, o de hoje). */
  mediaSize?: ListMediaSize;
  /** Moldura da mídia. Padrão: `plate` (a de hoje). */
  mediaFrame?: ListMediaFrame;
  /** Eventos e atributos do `li` de cada item (preload, `data-*`). */
  itemProps?: (item: R, state: ListItemRenderState) => ListItemDomProps | undefined;
  /** Classes da raiz (a `div` que é o contêiner das colunas e do carimbo, em todo estado). */
  className?: string;
  classNames?: ClassNames<ListPart>;
  slotProps?: SlotProps<ListSlotProps>;
}

export type ListProps<R> = ListBaseProps<R> &
  (
    | {
        /** Config por item: o caso comum. */
        render: (item: R, state: ListItemRenderState) => ListItemContent;
        renderItem?: never;
        /** Chave do item; sem ela, o `id` do `render`. */
        getItemId?: (item: R) => string;
      }
    | {
        /** Composição: devolve um `ListItem` (ou um componente seu que devolva um). */
        renderItem: (item: R, state: ListItemRenderState) => ReactNode;
        render?: never;
        getItemId: (item: R) => string;
      }
  );

/** `list` é o `ul`/`ol`; `item` é o `li`; o resto são as partes do item. */
export const listParts = ["list", "item", ...listItemParts] as const;
```

`ListItemContent` (o retorno do `render`):

- `title` e `description` passam a `ReactNode`;
- ganha `textValue?: string`;
- `disabled` passa a `boolean | string`;
- o resto fica igual.

O `render` ganha o segundo argumento (`state`).

**Decisões tomadas:**

- **Raiz na `div`**, não no `ul`. O `ul` só existe com itens; no
  carregando, no vazio e no erro a raiz seria outra, e a `ref` e os eventos
  sumiriam. `className`, `ref`, props nativas e o `hide` vão na `div`.
  - O `ul`/`ol` recebe `classNames.list`. A receita das colunas por classe
    (`max-md:grid-cols-2`) passa a `classNames.list`.
  - O esqueleto deixa de receber o `className`: ele já fica dentro da raiz.
- **`status` montado uma vez**, posicionado pelo CSS de contêiner do
  `ListItemStatus`. Some o `@max-kit-sm:[&>[data-slot=list-item-end]]:hidden`.
- **Mídia livre**. `mediaSize` e `mediaFrame` na `List`; na composição,
  `size` e `frame` no `ListItemMedia`. A forma `simple` segue sem mídia; a
  `media` e a `grid` a desenham. Na moldura `none`, a imagem direta preenche
  a casa (`object-cover`).
- **`ordered`**:
  - `ol` com `start`;
  - na config, a posição entra sozinha (`ListItemPosition`);
  - na composição, cada um põe `<ListItemPosition />` onde quiser (ele lê a
    posição do contexto).
  - O número é texto lido pelo leitor de tela, não `aria-hidden`.
- **`ul`/`ol` com `role="list"` explícito**. O `list-style: none` tira o papel
  de lista no Safari.
- **`QueryState` por `slotProps.queryState`**: o esqueleto próprio e os slots
  de carregando, vazio e erro. `query`, `loading` e `empty` seguem diretos.
  Precedência: instância > `KitDefaults` (`List.slotProps`) > o padrão da List
  (o preset `list`).
- **Nome do menu de ações**: `messages.actionsOf(textOf(title, textValue))`.
- **Marcadores internos** (para a guarda; não são API):
  - a raiz leva `data-slot="list"` e o `ul`/`ol` leva `list-list` (a parte
    `list`);
  - o `li` é a raiz do `ListItem` (`list-item`) e, ao mesmo tempo, a parte
    `item` da List: o nome da convenção coincide.
- **`KitDefaults` (chave `List`)**: entram `mediaSize`, `mediaFrame` e
  `slotProps`. Entram também no `valueKeys` (a `global` não os alcança).

### 4. Nav

```ts
interface NavItemBase {
  id: string;
  label: ReactNode;                     // era string
  /** Texto do rótulo quando ele não é texto: nome no rail, dica, inicial e contagem. */
  textValue?: string;
  badge?: number;
  /** Texto: o motivo, na dica (mouse, foco e toque) e na descrição acessível. */
  disabled?: boolean | string;
  "data-testid"?: string;               // mantido
}

export interface NavLink extends NavItemBase {
  href: string;
  icon?: ReactNode;
  exact?: boolean;
  target?: string;
  mobile?: boolean;
  /** Efeito ao seguir o link (registro, fechar um painel); não cancela a navegação. */
  onSelect?: () => void;
}
export interface NavChildLink extends NavItemBase {
  href: string;
  exact?: boolean;
  target?: string;
  onSelect?: () => void;
}
export interface NavAction extends NavItemBase {
  type: "action";
  icon?: ReactNode;
  mobile?: boolean;                     // novo: entra na BottomNav
  onSelect: () => void;
}
export interface NavChildGroup extends NavItemBase {
  children: ReadonlyArray<NavChildLink | NavAction>;  // ação no 3º nível
}
export interface NavGroup extends NavItemBase {
  icon?: ReactNode;
  mobile?: boolean;                     // novo: entra na BottomNav, abrindo um menu
  children: ReadonlyArray<NavChildItem>;
}
export type NavChildItem = NavChildLink | NavChildGroup | NavAction;  // ação no 2º nível
export interface NavSection {
  id: string;
  label?: ReactNode;
  items: ReadonlyArray<NavItem>;
}

/** O estado do item no `itemProps`. */
export interface NavItemState {
  active: boolean;
  disabled: boolean;
  level: 1 | 2 | 3;
}
/** Props do elemento interativo do item (o link ou o botão). */
export type NavItemDomProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  [key: `data-${string}`]: string | undefined;
};
export type NavItemPropsFn = (
  item: NavItem | NavChildItem,
  state: NavItemState,
) => NavItemDomProps | undefined;
```

- **`itemProps?: NavItemPropsFn`** na `NavList`, na `Drawer` (repassa à
  `NavList`) e na `BottomNav`. No `AppShell`, `navItemProps?: NavItemPropsFn`.
  - A `Drawer` e a `BottomNav` que leem a `nav` do shell leem também o
    `navItemProps` dele (`useNavActive`). A prop da peça vence, como na `nav`.
  - Vai no elemento interativo de todo item: o link, o botão do grupo, o
    botão da ação, o item do flyout e o do menu da `BottomNav`.
- **Mescla das props do item:**
  - o kit vence nos atributos que ele mesmo põe (`aria-current`,
    `aria-disabled`, `aria-label` no rail, `role`, `tabIndex`, `data-active`,
    `data-disabled`);
  - `className` e `style` somam;
  - os eventos se encadeiam: primeiro o do kit (o `preventDefault` do
    desabilitado), depois o `onSelect` do item, depois o do `itemProps`.
  - Tudo chega ao `linkRenderer` pelas `props`.
- **`textValue`**: o rail, a dica, a inicial (sem ícone) e o nome com contagem
  (`navItemWithCount`) usam `textOf(label, textValue)`. A cópia invisível em
  negrito da `BottomNav`, que reserva a largura, passa a usar esse texto e
  nunca o nó. Assim o rótulo em nó não é montado duas vezes.
- **Ação em todos os níveis**:
  - no acordeão, `button` com o visual do link filho;
  - no flyout, `DropdownMenuItem` com `onClick`;
  - na `BottomNav`, botão na barra (com `mobile`) ou item do menu do grupo.
  - A `Drawer` temporária fecha também no clique da ação de dentro, pelo
    marcador interno da ação (hoje `[data-slot=nav-action]`).
- **Desabilitado em todo item**:
  - link: como hoje;
  - ação: `aria-disabled` e focável, sem chamar o `onSelect`, com o motivo
    na dica e na descrição;
  - grupo: não abre, com o motivo igual.
  - No flyout, o item desabilitado do menu, com o motivo em
    `aria-describedby`.
- **`BottomNav`**:
  - desenha todo item com `mobile: true`: link (como hoje), ação (botão) e
    grupo (botão com `aria-haspopup="menu"` que abre um menu para cima com os
    filhos: links, ações e o 3º nível como submenu);
  - o "Mais" aparece quando sobra algum item sem `mobile`, de qualquer tipo;
  - o motivo do desabilitado abre no `ReasonTooltip` do kit (mouse, foco e
    toque) e segue na descrição acessível;
  - o grupo que contém a página aberta leva `data-active`;
  - partes: `item`, `more` e `submenu` (o menu do grupo, novo).
- Os itens do flyout (`FlyoutLink`, `FlyoutSubgroup`, `DisabledFlyoutItem` e
  a ação) saem da `nav-list.tsx` para `shell/nav/nav-menu-items.tsx`, um
  módulo interno usado pela `NavList` e pela `BottomNav`.
- **`NavList` com props nativas.** A raiz é o `<nav>`:
  `NavListProps extends Omit<ComponentPropsWithRef<"nav">, "children">`.
  Ganha também o marcador interno `data-slot="nav-list"`, e o da ação passa a
  `nav-list-action`. A delegação da `Drawer` (`drawer.tsx:409`) segue o nome
  novo.
- `isNavAction` e `isNavChildGroup` passam a aceitar `NavItem | NavChildItem`.
  O `findActiveNavId` ignora ações em qualquer nível.

### 5. Guarda de contrato de peça

Um verificador genérico, mais um arquivo curto de fixture por peça, ao lado
dela.

- **Onde.** O verificador fica em `src/test/piece-contract.tsx`: `src/test`
  fica fora do `dist` e não entra em `exports`. Cada peça tem
  `<arquivo>.contract.test.tsx` ao lado do componente (`list.contract.test.tsx`).
  O `*.test.*` já fica fora do build e entra no projeto `unit` do vitest. O
  arquivo por peça evita conflito entre as tasks paralelas da E3b.
- **Como roda.** No jsdom, pelo `make test:changed` e pelo
  `make check:fast PATHS=…` da task. São poucos renders por peça, em
  milissegundos. Sem layout e sem rede.
- **Como uma peça entra.** Ela cria o arquivo:

```tsx
// components/data/list/list.contract.test.tsx
import { describePieceContract } from "../../../test/piece-contract";
import { List, listParts, listStates } from "./list";

describePieceContract({
  name: "List",
  slot: "list",                       // o data-slot da raiz; todo data-slot da peça começa por ele
  parts: listParts,
  states: listStates,
  subpieceSlots: ["list-item"],       // prefixos de subpeça: a guarda deles está no próprio arquivo
  render: (probe) => (
    <List {...probe} layout="media" divider="inset" label="Produtos" items={products}
      render={(p, { index }) => ({ id: p.id, title: p.name, status: <Chip>Novo</Chip>,
        selected: index === 0, disabled: index === 1 ? "Sem estoque" : undefined,
        actions: productActions })} />
  ),
});
```

O contrato:

```ts
export interface PieceContract {
  name: string;
  /** O `data-slot` da raiz (interno); a peça é dona dos que começam por `${slot}-`. */
  slot: string;
  parts: readonly string[];
  states?: readonly StateAttribute[];
  /** `data-slot` da peça que não é parte (moldura interna). Cada um com o porquê num comentário. */
  internalSlots?: readonly string[];
  /** `data-*` da peça que não é estado (chave interna, como `data-nav-id`). */
  internalAttrs?: readonly string[];
  /** Prefixos de `data-slot` das subpeças: elementos delas ficam para a guarda delas. */
  subpieceSlots?: readonly string[];
  /** A fixture mínima e rica (estados visíveis), com `probe` espalhado na raiz. */
  render: (probe: RootProbe) => ReactElement;
  /** Outras fixtures, só para as checagens 2 e 3 (estados que não convivem: carregando, vazio). */
  extra?: ReadonlyArray<() => ReactElement>;
  /** Acha a raiz em portal (Dialog, Popover). Padrão: o elemento do `data-testid` da sonda. */
  root?: () => HTMLElement;
}
/** A sonda: `data-testid`, `className`, `onPointerEnter` (espião) e `ref` (espião). */
export interface RootProbe { /* … */ }
```

As três checagens, com todas as violações listadas numa mensagem só:

1. **Raiz.**
   - O elemento da sonda existe e é o primeiro do contêiner (salvo `root`).
   - Tem a classe da sonda.
   - A `ref` aponta para ele.
   - `pointerEnter` nele chama o espião uma vez.
2. **`data-slot`.**
   - Todo `data-slot` do documento cujo dono é a peça é o da raiz,
     `${slot}-${kebab(parte)}` de uma parte, ou está em `internalSlots`.
   - O dono é o maior prefixo entre o `slot` e os `subpieceSlots`.
   - Os de outro prefixo (primitivos do shadcn, outra peça) ficam de fora.
3. **`data-*`.**
   - Vale para o elemento cujo `data-slot` mais próximo (nele ou acima) é da
     peça.
   - Todo `data-*` desse elemento está nos `states` (pelo nome) ou em
     `internalAttrs`.
   - Ficam de fora:
     - `data-slot`;
     - o `data-testid`;
     - a lista fixa de atributos do Base UI no verificador
       (`data-open`, `data-closed`, `data-popup-open`, `data-panel-open`,
       `data-highlighted`, `data-starting-style`, `data-ending-style`,
       `data-side`, `data-align`, `data-orientation`, `data-pressed` e afins,
       com comentário). Quando a peça o lista nos `States`, ele conta como
       dela.

A consequência é a convenção: toda parte visível ganha um `data-slot` interno
com o prefixo da raiz. A guarda o usa para atribuir os `data-*` ao dono.
Público continua só o `classNames`.

## Teste de fogo

Config (o caso comum; a terceira linha é o `details`):

```tsx
<List
  label="Repertório"
  layout="media"
  mediaSize="auto"
  mediaFrame="none"
  items={songs}
  classNames={{ media: "w-12 font-mono text-meta text-muted-foreground", title: "font-semibold" }}
  render={(song) => ({
    id: song.id,
    href: `/musicas/${song.id}`,
    media: song.code,
    title: song.title,
    description: song.artists.join(", "),
    details: song.note,
  })}
  itemProps={(song) => ({ onPointerEnter: () => preload(song.id), onFocus: () => preload(song.id) })}
/>
```

O `onFocus` no `li` recebe o foco do link de dentro: o `focus` do React
borbulha.

Ranking em uma linha:

```tsx
<List ordered label="Mais tocadas" items={top} render={(s) => ({ id: s.id, title: s.title, description: s.artists })} />
```

Composição, quando a forma varia (selo no título, artistas como links):

```tsx
<List
  label="Repertório"
  items={songs}
  getItemId={(song) => song.id}
  renderItem={(song) => (
    <ListItem href={`/musicas/${song.id}`} textValue={song.title} onPointerEnter={() => preload(song.id)}>
      <ListItemMedia size="auto" className="w-12 font-mono">{song.code}</ListItemMedia>
      <ListItemTitle className="font-semibold">
        {song.title} {song.explicit && <Chip density="compact">E</Chip>}
      </ListItemTitle>
      <ListItemDescription>{song.artists.map((a) => a.name).join(", ")}</ListItemDescription>
      {song.note && <ListItemDetails>{song.note}</ListItemDetails>}
      <ListItemActions actions={songActions(song)} />
    </ListItem>
  )}
/>
```

Uso mínimo, inalterado:

```tsx
<List label="Clientes" items={customers} render={(c) => ({ id: c.id, title: c.name, href: `/clientes/${c.id}` })} />
```

Nav com preload em todo link:

```tsx
<AppShell nav={nav} navItemProps={(item) => ("href" in item ? { onPointerEnter: () => preloadRoute(item.href) } : undefined)} … />
```

Nos exemplos do site e nos testes, o mesmo caso vai em domínio genérico:
produtos com o SKU à esquerda, o nome, os fornecedores e uma observação; e o
"Mais vendidos" numerado.

## Comportamento

- **Teclado.**
  - `List`: uma parada de Tab por item interativo (o link ou o botão
    esticado do título) e outra pelo menu de ações, como hoje. Enter e Espaço
    no botão esticado abrem. Desabilitado: fora do Tab.
  - Nav: inalterada (Tab entre itens; setas no flyout e no menu do grupo da
    `BottomNav`; Esc fecha e devolve o foco ao botão).
  - A ação e o grupo desabilitados com motivo seguem focáveis, para a dica
    abrir no foco.
- **ARIA.**
  - `ul`/`ol` com `role="list"` e `aria-label={label}`.
  - `li` com `aria-current="true"` no escolhido.
  - O motivo do desabilitado é texto visível no item da `List` e
    `aria-describedby` na Nav.
  - O grupo da `BottomNav` leva `aria-haspopup="menu"` e `aria-expanded`.
  - A contagem entra no nome acessível pelo `textValue` quando o rótulo é nó.
- **Responsivo.**
  - O `status` muda de lugar pelo contêiner da `List` (`sm` = 640px), sem JS
    e sem segunda cópia.
  - A coluna de posição e a de mídia `auto` ficam na largura do conteúdo.
  - Em 390px, o título quebra inteiro (sem corte), e a mídia alta não abre vão.
  - A `BottomNav` com grupo e ação respeita o teto de rótulo de hoje.

## Decisões em aberto

1. **Nome do "abrir" no `ListItem` composto.** Recomendação: `onClick` no
   botão esticado, o mesmo nome do `ListItemContent`. O clique nativo da raiz
   não é exposto (pegaria as ações e os links internos).
2. **`skeleton` direto na `List`**, além de `slotProps.queryState.skeleton`.
   Recomendação: só pelo `slotProps`, um formato por ideia. Vira prop direta se
   o uso mostrar que é comum.
3. **`AppShell.navItemProps`.** Recomendação: entra, para o preload valer na
   `Drawer` e na `BottomNav` com uma linha.
4. **Rótulo `ReactNode` na Nav já nesta entrega** (está no apêndice C, não na
   lista da E2 nem na da E3b). Recomendação: entra aqui, com `textValue`,
   porque esta entrega já mexe em todos os leitores do rótulo.
5. **Teste do vão da mídia alta.** Ele é CSS e o jsdom não mede.
   Recomendação: um `play` numa story que já existe da `List`, medindo com
   `getBoundingClientRect` que o vão entre o título e a descrição não passa de
   4px com mídia de 72px. É um bug corrigido, e a política pede o teste visto
   falhar. Não é story nova nem e2e.
6. **Forma do `ListItem` decidida pela presença de `title`** (com ele, por
   props; sem ele, composta). Recomendação: sim, documentado no TSDoc. É o que
   mantém o `children` de hoje sem quebrar.
7. **O grupo na `BottomNav` abre menu para cima**, e não a drawer.
   Recomendação: menu (`DropdownMenu`, `side="top"`), que mantém o lugar. A
   drawer continua no "Mais".

## Testes

Unitário só onde há lógica, mais a guarda. Rodam no jsdom, pelo
`make check:fast PATHS=…` da task.

- `customization.test.tsx`:
  - o `mergeSlotProps` (valor: vence a camada mais forte; `className` e
    `classNames` somam pelo `cn` com o conflito para a mais forte; `slots`
    parte a parte com `null` contando; eventos encadeados na ordem do
    contrato);
  - a função de estado em `classNames`.
- `kit-defaults.test.tsx`: `slotProps` de dois níveis e da instância, com a
  precedência instância > interno > externo.
- `list-item.test.tsx`:
  - `href` no item composto vira o link do título (nome acessível = título);
  - `onClick` abre pelo clique e pelo Enter;
  - `disabled="Sem estoque"` mostra o motivo e não navega;
  - título em nó com `actions` e sem `textValue` gera `console.error`.
- `list.test.tsx`:
  - `renderItem` desenha os itens em `li` com o `aria-current` do escolhido;
  - `itemProps` recebe o item, e o `onPointerEnter` e o `onFocus` do link
    chamam o preload;
  - `ordered` com `start={21}` é um `ol` com as posições 21, 22…;
  - o `status` aparece uma vez (`getAllByText` com tamanho 1). É o teste do
    bug de montagem dupla: falha antes da correção;
  - `slotProps.queryState.skeleton` troca o esqueleto do carregando.
  - O teste de `aria-current` de hoje continua valendo.
- `nav-list.test.tsx`:
  - ação no 2º e no 3º nível chama `onSelect` (acordeão e flyout);
  - a ação desabilitada com motivo não chama e é descrita pelo motivo;
  - `itemProps` chega ao `linkRenderer` (evento e `data-*`), e o kit vence o
    `aria-current`;
  - `onSelect` do link roda no clique e não no desabilitado.
- `bottom-nav.test.tsx`:
  - ação `mobile` vira botão na barra;
  - o grupo `mobile` abre o menu com os filhos;
  - o "Mais" aparece só com sobra de qualquer tipo;
  - o link desabilitado com motivo tem a descrição.
- **Guarda**: `list.contract.test.tsx`, `list-item.contract.test.tsx`,
  `nav-list.contract.test.tsx` e `bottom-nav.contract.test.tsx`.
- Story: só o `play` da decisão 5. Nenhum e2e.

## Documentação mínima

- **TSDoc** de toda prop e peça nova, com o `@example` mínimo e o avançado
  (os desta spec, em domínio genérico).
- **`apps/docs/content/pt-BR/componentes/list.doc.tsx`**: as props novas
  (`renderItem`, `getItemId`, `itemProps`, `ordered`, `start`, `mediaSize`,
  `mediaFrame`, `slotProps`), as peças `ListItem*` e um exemplo novo:
  `apps/docs/examples/list/produtos-por-codigo.example.tsx`, com o código
  à esquerda, `details`, o preload por `itemProps` e um bloco `ordered`.
- **`bottom-nav.doc.tsx` e `drawer.doc.tsx`**: `itemProps`, ação e grupo
  `mobile`, o motivo. **`app-shell.doc.tsx`**: `navItemProps`.
- `make docs:agent-guide` regrava o `packages/reactify/AGENTS.md`.

## Tasks (em ordem)

A T1 vem antes de tudo. Depois, a T2 e a T4 rodam em paralelo (arquivos
disjuntos). A T3 depende da T2, e a T5 da T4. A T6 fecha.

1. **T1. Infra.**
   - `lib/customization.ts` (+ `customization.test.tsx`);
   - `lib/kit-defaults.tsx`, `lib/kit-defaults-classes.ts` (+
     `kit-defaults.test.tsx`): `slotProps` e `PickDefaults`;
   - `lib/item-text.ts` (novo);
   - `lib/kit-provider.tsx` (`data-*` no `LinkRenderProps`);
   - `test/piece-contract.tsx` (novo).
2. **T2. `ListItem`.**
   - `components/data/list/list-item.tsx` e
     `components/data/list/list-item-parts.tsx` (novo: partes compostas e o
     contexto da linha);
   - `list-item.test.tsx` e `list-item.contract.test.tsx`;
   - `index.ts` (`export *` do arquivo novo).
3. **T3. `List`.**
   - `components/data/list/list.tsx`;
   - `list.test.tsx` e `list.contract.test.tsx`;
   - `lib/kit-defaults.tsx` (chave `List` e `valueKeys`);
   - o `play` da decisão 5 em `apps/storybook/stories/data/list.stories.tsx`.
4. **T4. Nav e `NavList`.**
   - `components/shell/nav/nav.ts`, `nav-list.tsx`, `nav-badge.tsx` e
     `render-nav-link.tsx`;
   - `nav-menu-items.tsx` (novo);
   - `nav-list.test.tsx` e `nav-list.contract.test.tsx`;
   - `components/shell/drawer/drawer.tsx`: só o `itemProps` e o seletor da
     ação.
5. **T5. `BottomNav` e `AppShell`.**
   - `components/shell/bottom-nav/bottom-nav.tsx`, `bottom-nav.test.tsx` e
     `bottom-nav.contract.test.tsx`;
   - `components/shell/app-shell/app-shell.tsx` e `app-shell-context.ts`;
   - `components/shell/nav/use-nav-active.ts`.
6. **T6. Docs e changeset.**
   - `apps/docs/content/pt-BR/componentes/list.doc.tsx`, `bottom-nav.doc.tsx`,
     `drawer.doc.tsx` e `app-shell.doc.tsx`;
   - `apps/docs/examples/list/produtos-por-codigo.example.tsx`;
   - `make docs:agent-guide` (`packages/reactify/AGENTS.md`);
   - `.changeset/e2-list-e-nav.md`.

## Changeset previsto

`@geminexus/reactify`: **minor** (pacote em 0.x). Texto, em resumo:

- `List`:
  - composição (`renderItem`, `getItemId` e as peças `ListItem*`),
    `itemProps`, `ordered` com `start`, `mediaSize` e `mediaFrame`;
  - `slotProps.queryState` e `slotProps.actionMenu`;
  - `title` e `description` em `ReactNode` com `textValue`, e `disabled` com
    motivo.
- **Mudança de DOM e de classe** na `List`:
  - o `className` vai para a raiz (`div`); as classes do `ul` agora vão em
    `classNames.list`;
  - o `status` é montado uma vez;
  - dentro da `List`, o `ListItem` é o próprio `li` (um nível a menos);
  - sai o `data-media`.
- Nav:
  - rótulo em `ReactNode` com `textValue`;
  - `onSelect` nos links e ação em qualquer nível;
  - `badge`, `disabled` e `mobile` na ação e `mobile` no grupo;
  - `itemProps` na `NavList`, na `Drawer` e na `BottomNav`, e `navItemProps`
    no `AppShell`;
  - a `BottomNav` desenha ação e grupo e mostra o motivo do desabilitado.
- **Tipos alargados** (quebram só quem lê o campo como `string` ou
  `boolean`): `ListItemContent.title`/`description`, o `label` dos itens da
  Nav e o `disabled` do item da `List`. Para ler o texto, use o `textValue`
  ou confira `typeof label === "string"`.
- Novo em `lib/customization`: `SlotProps` e `mergeSlotProps`.
