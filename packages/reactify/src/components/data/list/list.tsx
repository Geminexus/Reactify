import {
  useContext,
  useEffect,
  type ComponentPropsWithoutRef,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";
import { cva } from "class-variance-authority";

import { visibleActions, type ActionConfig } from "../../actions/action-menu/action-menu";
import {
  QueryState,
  type EmptyConfig,
  type QueryStateProps,
} from "../../feedback/query-state/query-state";
import type { KitDensity } from "../../../foundations/vocabulary";
import { normalizeResponsive, type Responsive } from "../../../lib/breakpoints";
import { gridColumnsClass } from "../../../lib/grid-columns";
import type { DataStateInput } from "../../../lib/data-state";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import { resolveDataState } from "../../../lib/resolve-data-state";
import { PresenceList, type PresenceMode } from "../../../lib/presence-list";
import { cn } from "../../../lib/utils";
import {
  mergeSlotProps,
  type ClassNames,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { listRowDensityTables } from "../../../lib/density-tables";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { SUBTREE_DENSITY } from "../../../lib/use-density-class";
import { ListEnd, ListStart, useListEnd, type ListEndProps } from "./list-end";
import { useListReorder, type ListReorderChange } from "./use-list-reorder";
import { ListItem, listItemParts } from "./list-item";
import { swipeActionList, type ListSwipeActions } from "./list-item-swipe";
import {
  ListItemActions,
  ListItemCover,
  ListItemDescription,
  ListItemDetails,
  ListItemMedia,
  ListItemPosition,
  ListItemStatus,
  ListItemTitle,
  ListRowContext,
  type ListItemActionMenuProps,
  type ListItemDomProps,
  type ListMediaFrame,
  type ListMediaSize,
  type ListRowContextValue,
} from "./list-item-parts";

export type ListLayout = "simple" | "media" | "grid";

/**
 * Separação entre as linhas (formas `simple` e `media`; a grade separa por
 * cartão). `none`: espaço entre os itens, cada um arredondado. `line`: fio de
 * borda a borda. `inset`: fio recuado até o texto, depois da mídia.
 */
export type ListDivider = "none" | "line" | "inset";

/** Via de cor da placa da mídia. */
export type ListAccent = "progress" | "warning" | "success" | "danger";

/** Colunas da grade (`layout="grid"`) por breakpoint do contêiner. */
export type ListColumns = 1 | 2 | 3 | 4;

/** O que um item mostra; a tela converte o registro nisto no `render`. */
export interface ListItemContent {
  /** Chave estável do item. */
  id: string;
  /**
   * Título do item; quebra inteiro, sem corte. Aceita nó (selo, ícone): com
   * `actions`, passe também `textValue`, o nome do menu de ações.
   */
  title: ReactNode;
  /** O nome do item quando o `title` não é texto (o menu de ações, o aviso do desabilitado). */
  textValue?: string;
  /** Texto de apoio na linha de baixo, da coluna do título até a borda direita. */
  description?: ReactNode;
  /** Ícone, avatar ou miniatura (formas `media` e `grid`). */
  media?: ReactNode;
  /**
   * Capa do cartão na grade: no topo, de ponta a ponta, com o raio do cartão
   * menos o fio. Nas linhas (`simple`, `media`), sem `media`, vira a
   * miniatura na casa da mídia, no `mediaSize` (padrão `lg`, 56px). Com
   * `layout` por breakpoint (`{ base: "media", md: "grid" }`), o mesmo item
   * serve às duas formas. Em geral uma `Image` com `aspect` e `alt=""` (o
   * título já nomeia o item).
   *
   * @example
   * cover: <Image src={product.photo} alt="" aspect="square" />
   */
  cover?: ReactNode;
  /**
   * Tinge a placa da mídia com a via de um estado, para marcar um tipo de
   * registro (pedido, fatura…). É reforço: o ícone e o texto dizem o tipo;
   * a borda do item não muda.
   */
  accent?: ListAccent;
  /** Linha discreta com dados secundários (cliente, data, valor), sob a descrição. */
  details?: ReactNode;
  /**
   * Situação do registro: em geral um `Chip` (`variant="stamp"` na vitrine).
   * No contêiner largo fica ao lado das ações; abaixo de `sm` (640px de
   * contêiner), abaixo do texto.
   */
  status?: ReactNode;
  actions?: ReadonlyArray<ActionConfig>;
  /** Destino ao abrir o item; o título vira o link (o item todo é a área de clique). */
  href?: string | undefined;
  /**
   * Abre o item na mesma tela: o título vira um botão esticado, como o link
   * (o item todo é a área de clique; Enter e Espaço no título abrem). Vence o
   * `onItemClick` da lista. Com `href` junto, vale o `href` (aviso em dev).
   */
  onClick?: (() => void) | undefined;
  /**
   * Item atual (o aberto ao lado, o escolhido): o fundo de destaque neutro
   * (`accent`), fio interno no raio do item, título no peso 600 e
   * `aria-current="true"` para o leitor de tela. Marcada (caixa de seleção,
   * várias, como na tabela) = `muted`; atual (`aria-current`, uma) =
   * `accent` + fio.
   */
  selected?: boolean;
  /**
   * Item indisponível: sem link nem clique, e o menu de ações fica inerte
   * (desabilitado, fora do Tab). A mídia, o título e o menu esmaecem; o
   * carimbo (`status`) e a `description` ficam com o contraste normal. Com
   * texto (`disabled="Sem estoque"`), ele é o motivo, mostrado e lido; sem
   * texto, diga o motivo na `description` (sem ela, aviso em dev).
   */
  disabled?: boolean | string;
}

/** O lugar do item na lista, o segundo argumento do `render`, do `renderItem` e do `itemProps`. */
export interface ListItemRenderState {
  /** Índice em `items`, a partir de 0. */
  index: number;
  /** A posição mostrada no `ordered`: `start + index`. */
  position: number;
  layout: ListLayout;
}

/** As subpeças do kit que a List desenha, para o `slotProps`. */
export interface ListSlotProps {
  /** O estado de carregando, vazio e erro: esqueleto próprio e conteúdo de cada estado. */
  queryState: Pick<
    QueryStateProps<unknown>,
    "skeleton" | "slots" | "error" | "errorMessage" | "className" | "classNames"
  >;
  /** O menu de ações de cada item (a config `actions`). */
  actionMenu: ListItemActionMenuProps;
  /**
   * A área do fim da rolagem infinita (a parte `end`): atributos, eventos,
   * `className` e `style`. O kit vence no `data-slot` e nos `data-*` de estado.
   */
  end: Omit<ComponentPropsWithoutRef<"div">, "children">;
}

/** O que o slot `end` da `List` recebe (o fim da rolagem infinita). */
export interface ListEndSlotVars {
  /** Carregando a próxima parte (`loadingMore`). */
  loadingMore: boolean;
  /** O erro da próxima parte (`loadMoreError`); `undefined` sem erro. O texto sai do `errorDetail`. */
  error: unknown;
  /**
   * Pede a próxima parte (chama o `onEndReached`): o "Tentar de novo" e o
   * "Carregar mais". Chamado com o foco na área do fim, o kit leva o foco,
   * quando a carga termina, ao primeiro item novo (ou à lista; com erro de
   * novo, ao primeiro botão da área).
   */
  retry: () => void;
  /** Há mais itens (`hasMore`). */
  hasMore: boolean;
}

/**
 * Os slots da `List`. `end` troca o fim da rolagem infinita inteiro; o padrão
 * (`renderDefault`) traz a sentinela da carga automática e o esqueleto, o erro
 * ou o `endLabel`. Sem chamar o `renderDefault`, não há carga automática: o
 * slot desenha o próprio "Carregar mais" com o `retry`. O anúncio ao leitor de
 * tela e a devolução do foco seguem do kit.
 *
 * @example
 * slots={{ end: ({ hasMore, loadingMore, retry }) =>
 *   hasMore && <Button loading={loadingMore} onClick={retry}>Carregar mais</Button> }}
 */
export type ListSlots = Slots<{ end: ListEndSlotVars }>;

export type { ListReorderChange } from "./use-list-reorder";
export type { ListSwipeActions } from "./list-item-swipe";

export interface ListBaseProps<R>
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "className">,
    KitCommonProps,
    ListEndProps {
  /**
   * `simple`: linhas de texto. `media`: linhas com ícone, avatar ou
   * miniatura. `grid`: grade de cartões, com as colunas de `columns`.
   * Padrão: `simple`.
   *
   * Aceita valor por breakpoint (`{ base: "media", lg: "grid" }`), pela tela
   * ou pelo contêiner em volta (cartão, painel), não pela largura da própria
   * lista como as `columns`. Resolvido por JS, porque troca a mídia, a forma
   * dos itens e a densidade padrão: no servidor vale o da `base`, e a troca
   * acontece na hidratação.
   */
  layout?: Responsive<ListLayout>;
  /** Registros a listar, na ordem em que aparecem. */
  items: ReadonlyArray<R>;
  /**
   * Estado da busca dos itens, parcial (`status`, `error`, `isFetching`,
   * `refetch`). Sem ela, a lista mostra os `items` (ou o vazio).
   */
  query?: Partial<Omit<DataStateInput<unknown>, "data">> | undefined;
  /**
   * Carregando: sem itens, o esqueleto; com itens, eles ficam e aparece a
   * marca “Atualizando”. O `status: "error"` da `query` vence.
   */
  loading?: boolean | undefined;
  /** Lista vazia: o que falta e a ação que resolve. Padrão: `{ title: messages.emptyTitle }`. */
  empty?: EmptyConfig | undefined;
  /** Nome acessível da lista ("Clientes", "Faturas do mês"). */
  label: string;
  /**
   * Abre o item na mesma tela (o título vira um botão esticado). Vale para o
   * item sem `href` nem `onClick` próprios, e nunca para o desabilitado.
   */
  onItemClick?: (item: R) => void;
  /**
   * Respiro vertical dos itens. Nas linhas, a escala da célula da `DataTable`
   * (8, 12 e 16px em `compact`, `default` e `comfortable`), posta no `ul`: a
   * linha da lista se alinha à da tabela. Na grade, cada cartão usa a escala
   * da linha. Sem a prop nem padrão (`KitDefaults`), segue a densidade da
   * subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`);
   * sem nenhuma, vale a `default`, igual a escolher "Padrão". Aceita valor
   * por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS;
   * com `{ mobile: v }`, acima do celular volta ao padrão do `KitDefaults` ou,
   * sem ele, à densidade da subárvore.
   *
   * @example
   * <List label="Pedidos" items={orders} render={toItem} density={{ mobile: "compact" }} />
   */
  density?: Responsive<KitDensity>;
  /**
   * Colunas da grade (`layout="grid"`), pela largura da própria lista (o
   * contêiner), não da tela. Padrão: `{ base: 1, sm: 2, md: 3 }` (duas a
   * partir de 640px de contêiner, três a partir de 768px). Fora da grade é
   * ignorada, com aviso em dev. Aceita valor por breakpoint, sempre da largura
   * da lista, em qualquer escopo. `{ mobile: v }` é o aparelho: vale com a
   * tela abaixo do breakpoint de celular do provider (`max-md:`); fora dele, o
   * padrão em vigor pela largura da lista, com os degraus presos à tela
   * (`md:@kit-sm:`). Para trocar por classe, use a mesma variante em
   * `classNames.list` (`max-md:grid-cols-2`, `md:@kit-sm:grid-cols-3`).
   */
  columns?: Responsive<ListColumns>;
  /** Separação entre as linhas; a grade a ignora. Padrão: `none`. */
  divider?: ListDivider;
  /** Lista numerada: `ol`, com a posição de cada item na frente (`ListItemPosition`). */
  ordered?: boolean;
  /** Primeira posição do `ordered` (a página 2, com 20 por página, começa em 21). Padrão: 1. */
  start?: number;
  /**
   * Tamanho da mídia de todos os itens da config. Padrão: `md` (40px). A capa
   * (`cover`) como miniatura nas linhas usa o mesmo tamanho, com padrão `lg`
   * (56px); o `auto` não vale para ela, que fica em `lg`.
   */
  mediaSize?: ListMediaSize;
  /** Moldura da mídia de todos os itens da config. Padrão: `plate` (a placa). */
  mediaFrame?: ListMediaFrame;
  /**
   * Eventos e atributos do `li` de cada item (preload, `data-*`). Os eventos
   * rodam junto com os do item (o `onFocus` recebe o foco do link de dentro).
   */
  itemProps?: (item: R, state: ListItemRenderState) => ListItemDomProps | undefined;
  /**
   * Classes da raiz (a `div` que é o contêiner das colunas e do carimbo, em
   * todo estado: carregando, vazio, erro e lista). O `ul`/`ol` leva
   * `classNames.list`.
   */
  className?: string;
  /**
   * Classes por parte (`listParts`): `list` (o `ul`/`ol`), `item` (cada `li`,
   * a linha ou o cartão) e as partes do item (`position`, `cover`, `media`, `title`,
   * `description`, `reason`, `details`, `meta`, `status`, `actions`). A parte que não
   * aparece não recebe classe. Para mudar o respiro lateral do cartão da grade,
   * troque a variável, não o `px-*`: `classNames={{ item: "[--list-card-bleed:--spacing(6)]" }}`
   * (a capa usa a mesma variável para encostar nas bordas). O raio do cartão é
   * a `--list-card-radius` (padrão `--radius-xl`), que a capa também segue:
   * `classNames={{ item: "[--list-card-radius:var(--radius-2xl)]" }}`.
   */
  classNames?: ClassNames<ListPart>;
  /**
   * Props das subpeças do kit que a lista desenha (`ListSlotProps`):
   * `queryState` (o esqueleto próprio e o conteúdo de carregando, vazio e
   * erro) e `actionMenu`. Somam com o padrão do `KitDefaults` (a instância
   * vence).
   */
  slotProps?: SlotProps<ListSlotProps>;
  /** Conteúdo trocável por parte (`ListSlots`): `end`, o fim da rolagem infinita. */
  slots?: ListSlots;
  /**
   * A pessoa muda a ordem dos itens: cada linha ganha uma alça, que arrasta
   * com mouse e toque e, pelo teclado, pega a linha (espaço ou Enter), anda
   * com as setas (Home e End vão às pontas), solta (espaço ou Enter) e
   * cancela (Esc), com cada passo anunciado. O app é dono dos dados: grave a
   * ordem no `onReorder`; sem isso, a lista guarda a ordem nova até os
   * `items` mudarem. Item `disabled` não move.
   *
   * Só nas linhas (`simple` e `media`) e com a lista inteira carregada: na
   * grade e com rolagem infinita a prop é ignorada, com aviso em dev. A
   * lista não sabe se os `items` vieram filtrados, ordenados ou paginados
   * (`useCollection`): nesses casos a posição na tela não é a posição real,
   * então desligue (`reorderable={!busca}`).
   *
   * @example
   * <List label="Fila" items={fila} getItemId={(m) => m.id} render={toItem} reorderable onReorder={({ items }) => setFila(items)} />
   */
  reorderable?: boolean | undefined;
  /**
   * Chamado ao soltar o item num lugar novo, com o item, a posição de antes
   * (`from`) e a nova (`to`), de 0, e os `items` na ordem nova.
   */
  onReorder?: ((change: ListReorderChange<R>) => void) | undefined;
  /**
   * Ações de deslizar de cada item, uma por lado (`start` e `end`, que seguem
   * a direção do texto): no toque, a linha acompanha o dedo, mostra a faixa
   * da ação e, solta além do limiar (40% da largura, ou um deslize rápido),
   * a executa; antes dele, volta. É atalho do toque: a mesma ação entra
   * sozinha no menu do item, onde o mouse, o teclado e o leitor de tela a
   * acham. Cada ação é uma `ActionConfig` (com `confirm`, `destructive` e
   * `onSelect` assíncrono, que deixa a linha em andamento).
   *
   * Só nas linhas (`simple` e `media`); na grade é ignorada, com aviso em
   * dev. No `renderItem`, o item precisa de um `ListItemActions` com
   * `actions` (sem ele o gesto fica desligado, com aviso). O desfazer é do
   * app: um toast com ação no `onSelect`.
   *
   * @example
   * <List label="Tarefas" items={tasks} render={toItem} swipeActions={(task) => ({ end: { id: "archive", label: "Arquivar", onSelect: () => archive(task) } })} />
   */
  swipeActions?: ((item: R) => ListSwipeActions | undefined) | undefined;
  /**
   * O quanto os itens animam ao entrar e sair. `true`: entram com fade,
   * saem com fade e os vizinhos deslizam. `"enter"`: só o fade de entrada do
   * item novo (o removido sai na hora, os vizinhos não deslizam). `false`:
   * nada anima (a troca de filtro ou de página não pisca). Padrão: `true`;
   * com `onStartReached`, `"enter"` (o deslize brigaria com a âncora do item
   * do topo).
   */
  animate?: boolean | "enter" | undefined;
}

export type ListProps<R> = ListBaseProps<R> &
  (
    | {
        /** Converte um registro no conteúdo do item (título, mídia, carimbo, ações). */
        render: (item: R, state: ListItemRenderState) => ListItemContent;
        renderItem?: never;
        /** Chave do item; sem ela, o `id` do `render`. */
        getItemId?: (item: R) => string;
      }
    | {
        /** Composição: devolve um `ListItem` (ou um componente seu que devolva um). */
        renderItem: (item: R, state: ListItemRenderState) => ReactNode;
        render?: never;
        /** Chave do item. */
        getItemId: (item: R) => string;
      }
  );

/**
 * As partes da List que aceitam classe em `classNames`: `list` é o `ul`/`ol`,
 * `item` o `li`, `end` a área do fim da rolagem infinita (esqueleto, erro ou
 * `endLabel`) e o resto são as partes do item (`listItemParts`).
 */
export const listParts = ["list", "item", "end", ...listItemParts] as const;
export type ListPart = (typeof listParts)[number];

/** Os atributos `data-*` estáveis da List (`StateAttribute`), em cada `item` e no `end`. */
export const listStates = [
  { part: "item", attr: "data-selected", when: "O item atual (`selected`)." },
  { part: "item", attr: "data-disabled", when: "Item indisponível (`disabled`)." },
  { part: "root", attr: "data-reorderable", when: "A lista reordena (`reorderable` em vigor)." },
  { part: "item", attr: "data-grabbed", when: "Com `reorderable`: a linha pega pelo teclado." },
  { part: "item", attr: "data-dragging", when: "Com `reorderable`: a linha em arrasto." },
  {
    part: "item",
    attr: "data-drop",
    values: ["before", "after"],
    when: "Com `reorderable`: a vizinha do lugar onde a linha arrastada cai.",
  },
  { part: "item", attr: "data-swiping", when: "Com `swipeActions`: a linha acompanhando o dedo." },
  {
    part: "item",
    attr: "data-swipe-side",
    values: ["start", "end"],
    when: "Durante o deslize: o lado da ação que aparece.",
  },
  { part: "item", attr: "data-swipe-armed", when: "Durante o deslize: soltar executa a ação." },
  { part: "item", attr: "data-swipe-pending", when: "A ação de deslizar em andamento." },
  { part: "end", attr: "data-loading", when: "Carregando a próxima parte (`loadingMore`)." },
  { part: "end", attr: "data-error", when: "A próxima parte falhou (`loadMoreError`)." },
] as const satisfies readonly StateAttribute<ListPart>[];

// As colunas da grade seguem a largura da própria lista (`gridColumnsClass`,
// variantes `@kit-md:`). Só CSS: sem salto na primeira pintura.
const defaultColumns: Responsive<ListColumns> = { base: 1, sm: 2, md: 3 };

/** As props da List que aceitam valor por breakpoint. */
export const listResponsiveProps = ["density", "columns", "layout"] as const;

// A grade separa por cartão; as linhas, pelo `divider`.
const rootClass = "@container w-full min-w-0";
const gridClass = "grid w-full min-w-0 gap-3";
const rowsClass: Record<ListDivider, string> = {
  none: "flex w-full min-w-0 flex-col gap-1",
  // Fio só entre os itens, como entre as linhas da tabela: nada acima do
  // primeiro nem abaixo do último.
  line: "flex w-full min-w-0 flex-col divide-y divide-border",
  inset: "flex w-full min-w-0 flex-col",
};

// O foco do link ou do botão esticado do título aparece como contorno do item
// inteiro. Só o do título: um link dentro de `details` ou do conteúdo extra
// tem o próprio anel e não acende o item. Para dentro (`-inset`): as linhas se
// encostam, e o contorno afastado passaria por cima da vizinha.
const itemVariants = cva("min-w-0", {
  variants: {
    layout: {
      simple: "px-3",
      media: "px-3",
      // `isolate`: a capa (`-z-1`) pinta acima do fundo do cartão e abaixo do
      // contorno de foco. O cartão com capa zera o respiro de cima (a capa
      // encosta no fio em qualquer densidade), por especificidade (o `:has`
      // vence o `py-*`), sem `!important`: o `classNames.item` ainda o troca
      // com a mesma variante. `--list-card-bleed` é o respiro lateral, que a
      // capa desfaz; `--list-card-radius` é o raio do cartão, que a capa segue.
      grid: "isolate rounded-(--list-card-radius) border border-border px-(--list-card-bleed) py-2 shadow-xs [--list-card-bleed:--spacing(4)] [--list-card-radius:var(--radius-xl)] has-[>[data-slot=list-item-cover]]:pt-0",
    },
    divider: { none: "", line: "", inset: "" },
    interactive: {
      true: "transition-colors duration-(--duration-fast)",
      false: "",
    },
    selected: { true: "", false: "" },
  },
  compoundVariants: [
    // Escolhido (atual, `aria-current`, um só): o destaque neutro (`accent`;
    // a linha marcada da tabela, várias, usa `muted`), na linha e no cartão,
    // com um fio interno no raio do item: a escolha não depende só do fundo
    // nem do peso do título. A primária fica para a ação principal. No
    // cartão, o fio é a própria borda, que escurece.
    {
      layout: ["simple", "media"],
      selected: true,
      className: "bg-accent ring-1 ring-muted-foreground ring-inset",
    },
    { layout: "grid", selected: true, className: "border-muted-foreground bg-accent" },
    { layout: "grid", selected: false, className: "bg-card" },
    // Sem fio, cada linha é um item arredondado (raio de item de menu).
    { layout: ["simple", "media"], divider: "none", className: "rounded-sm" },
    { interactive: true, selected: false, className: "hover:bg-muted/60" },
  ],
});

/**
 * Lista de registros a partir de uma config por item (`render`) ou da
 * composição (`renderItem`, que devolve um `ListItem`): linhas simples, linhas
 * com mídia ou grade de cartões, sobre a mesma base, o `ListItem`. A raiz é uma
 * `div` (contêiner das colunas e do carimbo), em todo estado; a lista em si é
 * o `ul` (ou o `ol` do `ordered`) com `role="list"`. Props nativas, `ref` e
 * `className` vão à raiz. Carregando (o `Skeleton` de lista), vazio e erro vêm
 * do `QueryState`, com padrão: sem `query` nem `empty`, a lista vazia mostra
 * `messages.emptyTitle`, e `loading` sem itens mostra o esqueleto (troque-o por
 * `slotProps.queryState`). O link do título vem do `KitProvider`.
 *
 * A busca, a ordem e a página ficam fora da lista: componha com o
 * `useCollection` (de `helpers`) e a `Pagination`.
 *
 * Tudo segue a largura da própria lista (o contêiner), não a da tela: as
 * colunas da grade (`columns`, padrão uma, duas a partir de 640px e três a
 * partir de 768px) e o carimbo, que desce para baixo do texto abaixo de
 * 640px (é um elemento só, posicionado por CSS). Partes (`listParts`): `list`,
 * `item` e as do item. `itemProps` põe eventos e `data-*` no `li` de cada item
 * (preload no `onPointerEnter`). `ordered` numera (`start` muda o primeiro
 * número). `mediaSize` e `mediaFrame` ajustam a mídia da config. `cover` põe a
 * capa no topo do cartão da grade (a miniatura nas linhas).
 *
 * `density`, `columns`, `empty`, `mediaSize`, `mediaFrame`, `className`,
 * `classNames` e `slotProps` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `List`). O conteúdo de cada item é um `ListItem`, que
 * segue a chave `ListItem`. `layout`, `density` e `columns` aceitam valor por
 * breakpoint (`listResponsiveProps`).
 *
 * @example
 * <List label="Clientes" items={customers} render={(c) => ({ id: c.id, title: c.name, href: `/clientes/${c.id}` })} />
 *
 * @example
 * <List
 *   label="Produtos"
 *   layout="media"
 *   mediaSize="auto"
 *   mediaFrame="none"
 *   items={products}
 *   classNames={{ media: "w-12 font-mono text-meta" }}
 *   render={(p) => ({ id: p.id, href: `/produtos/${p.id}`, media: p.sku, title: p.name, description: p.suppliers.join(", "), details: p.note })}
 *   itemProps={(p) => ({ onPointerEnter: () => preload(p.id) })}
 * />
 *
 * @example
 * <List
 *   label="Produtos"
 *   items={products}
 *   getItemId={(p) => p.id}
 *   renderItem={(p) => (
 *     <ListItem href={`/produtos/${p.id}`} textValue={p.name}>
 *       <ListItemTitle>{p.name}</ListItemTitle>
 *       <ListItemDescription>{p.suppliers.join(", ")}</ListItemDescription>
 *     </ListItem>
 *   )}
 * />
 */
export function List<R>(allProps: ListProps<R>) {
  // A forma vem antes dos padrões: a densidade vai ao `ul` ou ao cartão.
  const layout =
    useResponsiveValue<ListLayout>(allProps.layout ?? "simple", {
      fallback: "simple",
      label: "List.layout",
    }) ?? "simple";
  const { messages, display } = useKit();
  const {
    items,
    render,
    renderItem,
    getItemId,
    query,
    loading,
    empty,
    label,
    onItemClick,
    density,
    columns = defaultColumns,
    divider = "none",
    ordered = false,
    start = 1,
    mediaSize,
    mediaFrame,
    itemProps,
    layout: _layout,
    className,
    classNames,
    slotProps,
    hasMore: _hasMore,
    onEndReached: _onEndReached,
    loadingMore: _loadingMore,
    loadMoreError: _loadMoreError,
    endLabel: _endLabel,
    scrollRoot: _scrollRoot,
    hasPrevious: _hasPrevious,
    onStartReached: _onStartReached,
    loadingPrevious: _loadingPrevious,
    loadAhead: _loadAhead,
    loadMoreSkeleton: _loadMoreSkeleton,
    animate,
    slots,
    reorderable = false,
    onReorder,
    swipeActions,
    ...rest
  } = useKitDefaults("List", allProps, {
    density: SUBTREE_DENSITY,
    columns: defaultColumns,
  });
  const { rowsDensityClass, itemDensity } = useListDensity(density, layout);
  warnListMisuse(allProps, layout, ordered);
  // As props da rolagem infinita saem do `rest` acima e são lidas daqui.
  const end = useListEnd(allProps, items.length);
  const listClass =
    layout === "grid"
      ? gridListClass(columns, display.mobileBreakpoint)
      : // Com o deslizar, a faixa da ação fica fora da linha: a lista corta o que passa dela.
        cn(rowsClass[divider], rowsDensityClass, swipeActions && "overflow-x-clip");
  const rowClassName: ListRowContextValue["rowClassName"] = ({ selected, interactive }) =>
    itemVariants({ layout, divider, interactive, selected });
  const reorder = useListReorder<R>(allProps, { start, layout, reorderable, onReorder });
  const buildRows = () =>
    reorder.ordered.map((item, index) => {
      const state: ListItemRenderState = { index, position: start + index, layout };
      const content = render?.(item, state);
      const id = getItemId?.(item) ?? content?.id;
      const claimed = { current: false };
      const row: ListRowContextValue = {
        layout,
        divider,
        density: itemDensity,
        position: ordered ? state.position : undefined,
        itemProps: itemProps?.(item, state),
        classNames,
        onOpen: onItemClick && (() => onItemClick(item)),
        rowClassName,
        actionMenu: slotProps?.actionMenu,
        claimed,
        reorder: reorder.rowAt(index),
        swipe: layout === "grid" ? undefined : swipeActions?.(item),
      };
      return (
        <ListRowContext key={id ?? index} value={row}>
          {content ? (
            <ListContentItem
              content={content}
              ordered={ordered}
              mediaSize={mediaSize}
              mediaFrame={mediaFrame}
              layout={layout}
            />
          ) : (
            renderItem && (
              <RenderItemGuard claimed={claimed}>{renderItem(item, state)}</RenderItemGuard>
            )
          )}
        </ListRowContext>
      );
    });
  const listProps = {
    role: "list",
    "aria-label": label,
    "data-slot": "list-list",
    className: cn(listClass, end.listClassName, classNames?.list),
    ...end.listProps,
  };
  const queryProps = listQueryStateProps<R>(layout, density, slotProps?.queryState);
  return (
    // O contêiner das colunas e do carimbo, em todo estado.
    <div {...rest} {...reorder.root} data-slot="list" className={cn(rootClass, className)}>
      <QueryState
        {...queryProps}
        query={resolveDataState({
          // A parte de uma borda carregando (o `fetchNextPage` também liga o
          // `isFetching`) já tem o esqueleto dela: não é "Atualizando".
          query:
            query && (end.loadingMore || end.loadingPrevious)
              ? { ...query, isFetching: false }
              : query,
          loading,
          data: items,
          hasData: items.length > 0,
        })}
        isEmpty={() => items.length === 0}
        empty={empty ?? { title: messages.emptyTitle }}
      >
        {() => {
          // Item novo entra e item removido sai; a primeira renderização não anima.
          const presence = (
            <PresenceList mode={presenceMode(animate, end.twoWay)}>{buildRows()}</PresenceList>
          );
          return (
            <>
              <ListStart end={end} layout={layout} />
              <ListTag {...listProps} start={ordered ? start : undefined}>
                {presence}
              </ListTag>
              <ListEnd
                end={end}
                layout={layout}
                gridClassName={layout === "grid" ? listClass : undefined}
                className={classNames?.end}
                slot={slots?.end}
                slotProps={slotProps?.end}
              />
            </>
          );
        }}
      </QueryState>
    </div>
  );
}

// A lista em si: o `ol` numerado (com `start`) ou o `ul`.
function ListTag({ start, ...props }: ComponentPropsWithoutRef<"ol">) {
  return start === undefined ? <ul {...props} /> : <ol {...props} start={start} />;
}

// As props do `QueryState` da lista: o esqueleto que imita os itens, somado
// ao `slotProps.queryState`.
function listQueryStateProps<R>(
  layout: ListLayout,
  density: Responsive<KitDensity> | undefined,
  queryState: Partial<ListSlotProps["queryState"]> | undefined,
) {
  return mergeSlotProps<QueryStateProps<ReadonlyArray<R>>>(
    {
      // O esqueleto imita os itens: nas linhas, recebe a densidade da lista e
      // usa a mesma escala da célula do `ul`; na grade, a variável da lista
      // aponta para a escala da linha, como os cartões (a densidade simples
      // fixa o degrau; sem ela, a da subárvore).
      skeleton:
        layout === "grid"
          ? {
              preset: "list",
              rows: 6,
              avatar: true,
              className:
                gridSkeletonDensityClass[typeof density === "string" ? density : SUBTREE_DENSITY],
            }
          : { preset: "list", rows: 4, avatar: layout !== "simple", density },
    },
    queryState as Partial<QueryStateProps<ReadonlyArray<R>>> | undefined,
  );
}

// O modo da presença: o `animate` da instância (ou do `KitDefaults`) ou, na
// lista que cresce para cima, só a entrada.
function presenceMode(animate: boolean | "enter" | undefined, twoWay: boolean): PresenceMode {
  const value = animate ?? (twoWay ? "enter" : true);
  return value === true ? "full" : value === false ? "none" : "enter";
}

// Nas linhas, a densidade sai do `ul` (`listRowDensityTables`), na escala da
// célula da `DataTable` (8, 12 e 16px): a classe define o
// `--density-row-padding-y` que os itens herdam. Sem densidade (`inherit`),
// aponta para a variável da lista, que segue o `data-density` do ancestral e o
// `data-kit-density` do `<html>` e, sem nenhum, vale a célula `default`
// (12px): "Padrão" é igual a não escolher. Com densidade na `List`, o item
// recebe `inherit` (lê a variável do `ul`), e o `KitDefaults.ListItem` não a
// desfaz. Na grade, cada cartão recebe a densidade na escala da linha, com o
// `{ mobile: v }` já resolvido: acima do celular, a da subárvore.
function useListDensity(density: Responsive<KitDensity> | undefined, layout: ListLayout) {
  const { mobileBreakpoint } = useKit().display;
  // Na grade não há classe no `ul`: calcular só nas linhas evita o aviso de
  // dev em dobro (o cartão já normaliza a mesma prop).
  const rowsDensityClass = useResponsiveClasses(
    layout === "grid" ? undefined : (density ?? "inherit"),
    listRowDensityTables,
    "inherit",
    "List.density",
  );
  const itemDensity =
    density === undefined
      ? undefined
      : layout === "grid"
        ? normalizeResponsive(density, mobileBreakpoint, SUBTREE_DENSITY, "List.density")
        : SUBTREE_DENSITY;
  return { rowsDensityClass, itemDensity };
}

// O esqueleto da grade: redefine a variável da lista na escala da linha, que
// a forma `list` do `Skeleton` lê (sem densidade própria).
const gridSkeletonDensityClass: Record<string, string> = {
  inherit: "[--density-list-row-padding-y:var(--density-row-padding-y)]",
  default: "[--density-list-row-padding-y:var(--density-default-row-padding-y)]",
  comfortable: "[--density-list-row-padding-y:var(--density-comfortable-row-padding-y)]",
  compact: "[--density-list-row-padding-y:var(--density-compact-row-padding-y)]",
};

// A classe do `ul` da grade: o espaço entre os cartões e as colunas pela
// largura da lista.
function gridListClass(
  columns: Responsive<ListColumns>,
  mobileBreakpoint: Parameters<typeof gridColumnsClass>[2],
): string {
  return cn(gridClass, gridColumnsClass(columns, defaultColumns, mobileBreakpoint, "List.columns"));
}

// Os avisos de uso inválido da List (regra 5), lidos da prop da instância.
function warnListMisuse<R>(allProps: ListProps<R>, layout: ListLayout, ordered: boolean) {
  // Só a prop da instância: um padrão do `KitDefaults` vale para as grades do app.
  // Com `layout` por breakpoint, basta a grade valer em algum deles.
  const gridSomewhere =
    typeof allProps.layout === "object"
      ? Object.values(allProps.layout).includes("grid")
      : layout === "grid";
  if (allProps.columns !== undefined && !gridSomewhere) {
    warnOnce(
      `List: \`columns\` só vale com \`layout="grid"\`; com \`layout="${layout}"\` ela é ignorada. Use \`layout="grid"\` ou tire \`columns\`.`,
    );
  }
  if (allProps.swipeActions !== undefined && layout === "grid") {
    warnOnce(
      'List: `swipeActions` só vale nas linhas (`layout="simple"` ou `"media"`); na grade é ignorada. As ações seguem no menu de cada cartão, em `actions`.',
    );
  }
  if (allProps.start !== undefined && !ordered) {
    warnOnce("List: `start` só vale com `ordered`; sem ele a lista não é numerada. Use `ordered`.");
  }
  if (allProps.render === undefined && allProps.renderItem === undefined) {
    warnOnce(
      "List: passe `render` (config por item) ou `renderItem` (composição com `ListItem`); sem um deles nenhum item aparece.",
    );
  }
}

// Em dev, avisa o `renderItem` que não devolveu um `ListItem`: nenhum consumiu a linha.
function RenderItemGuard({
  claimed,
  children,
}: {
  claimed: { current: boolean };
  children: ReactNode;
}) {
  useEffect(() => {
    if (!claimed.current) {
      warnOnce(
        "List: `renderItem` deve devolver um `ListItem` (ou um componente que o renderize); sem ele o item não vira um `li` da lista.",
      );
    }
  });
  return children;
}

const NO_ACTIONS: ReadonlyArray<ActionConfig> = [];

// O item montado da config: as partes do `ListItem` na ordem da grade.
function ListContentItem({
  content,
  ordered,
  mediaSize,
  mediaFrame,
  layout,
}: {
  content: ListItemContent;
  ordered: boolean;
  mediaSize: ListMediaSize | undefined;
  mediaFrame: ListMediaFrame | undefined;
  layout: ListLayout;
}) {
  // As ações de deslizar do item entram no menu mesmo sem `actions` na config.
  const swipe = useContext(ListRowContext)?.swipe;
  const { title, description, media, cover, accent, details, status, actions, selected, disabled } =
    content;
  const hasActions =
    visibleActions(actions ?? NO_ACTIONS).length > 0 || swipeActionList(swipe).length > 0;
  const showMedia = layout !== "simple" && media !== undefined;
  // Na grade, a capa vai ao topo junto com a mídia; nas linhas, só sem mídia.
  const showCover = cover !== undefined && cover !== null && (layout === "grid" || !showMedia);
  return (
    <ListItem
      href={content.href}
      onClick={content.onClick}
      selected={selected}
      disabled={disabled}
      textValue={content.textValue}
    >
      {ordered && <ListItemPosition />}
      {showCover && (
        <ListItemCover size={mediaSize === undefined || mediaSize === "auto" ? "lg" : mediaSize}>
          {cover}
        </ListItemCover>
      )}
      {showMedia && (
        <ListItemMedia size={mediaSize ?? "md"} frame={mediaFrame ?? "plate"} accent={accent}>
          {media}
        </ListItemMedia>
      )}
      <ListItemTitle>{title}</ListItemTitle>
      {description ? <ListItemDescription>{description}</ListItemDescription> : null}
      {details ? <ListItemDetails>{details}</ListItemDetails> : null}
      {status ? <ListItemStatus>{status}</ListItemStatus> : null}
      {hasActions && <ListItemActions actions={actions ?? NO_ACTIONS} />}
    </ListItem>
  );
}
