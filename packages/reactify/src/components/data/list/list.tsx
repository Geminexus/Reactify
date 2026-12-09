import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";
import { cva } from "class-variance-authority";
import { AnimatePresence } from "motion/react";

import { visibleActions, type ActionConfig } from "../../actions/action-menu/action-menu";
import { Button } from "../../actions/button/button";
import {
  QueryState,
  type EmptyConfig,
  type QueryStateProps,
} from "../../feedback/query-state/query-state";
import { Skeleton } from "../../feedback/skeleton/skeleton";
import type { KitDensity } from "../../../foundations/vocabulary";
import { normalizeResponsive, type Responsive } from "../../../lib/breakpoints";
import { gridColumnsClass } from "../../../lib/grid-columns";
import type { DataStateInput } from "../../../lib/data-state";
import { useAnnounce } from "../../../lib/announcer";
import { warnOnce } from "../../../lib/dev-warning";
import { errorDetail } from "../../../lib/error-detail";
import { useKit } from "../../../lib/kit-provider";
import { resolveDataState } from "../../../lib/resolve-data-state";
import { cn } from "../../../lib/utils";
import {
  mergeSlotProps,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { useInView } from "../../../lib/use-in-view";
import { ListItem, listItemParts } from "./list-item";
import {
  ListItemActions,
  ListItemDescription,
  ListItemDetails,
  ListItemMedia,
  ListItemPosition,
  ListItemStatus,
  ListItemTitle,
  ListRowContext,
  type ActionMenuSlotProps,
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
  href?: string;
  /**
   * Abre o item na mesma tela: o título vira um botão esticado, como o link
   * (o item todo é a área de clique; Enter e Espaço no título abrem). Vence o
   * `onItemClick` da lista. Com `href` junto, vale o `href` (aviso em dev).
   */
  onClick?: () => void;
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
    "skeleton" | "slots" | "errorMessage" | "className" | "classNames"
  >;
  /** O menu de ações de cada item (a config `actions`). */
  actionMenu: ActionMenuSlotProps;
}

export interface ListBaseProps<R>
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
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
  query?: Partial<Omit<DataStateInput<unknown>, "data">>;
  /**
   * Carregando: sem itens, o esqueleto; com itens, eles ficam e aparece a
   * marca “Atualizando”. O `status: "error"` da `query` vence.
   */
  loading?: boolean;
  /** Lista vazia: o que falta e a ação que resolve. Padrão: `{ title: messages.emptyTitle }`. */
  empty?: EmptyConfig;
  /** Nome acessível da lista ("Clientes", "Faturas do mês"). */
  label: string;
  /**
   * Abre o item na mesma tela (o título vira um botão esticado). Vale para o
   * item sem `href` nem `onClick` próprios, e nunca para o desabilitado.
   */
  onItemClick?: (item: R) => void;
  /**
   * Respiro vertical dos itens. Sem a prop nem padrão (`KitDefaults`), segue a
   * densidade da subárvore (`data-density` num ancestral, `data-kit-density` do
   * `<html>`); sem nenhuma, `comfortable` nas linhas e `default` na grade.
   * Aceita valor por breakpoint (`{ base: "compact", md: "default" }`),
   * resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão.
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
  /** Tamanho da mídia de todos os itens da config. Padrão: `md` (40px). */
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
   * a linha ou o cartão) e as partes do item (`position`, `media`, `title`,
   * `description`, `reason`, `details`, `meta`, `status`, `actions`). A parte que não
   * aparece não recebe classe.
   */
  classNames?: ClassNames<ListPart>;
  /**
   * Props das subpeças do kit que a lista desenha (`ListSlotProps`):
   * `queryState` (o esqueleto próprio e o conteúdo de carregando, vazio e
   * erro) e `actionMenu`. Somam com o padrão do `KitDefaults` (a instância
   * vence).
   */
  slotProps?: SlotProps<ListSlotProps>;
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
   * `onEndReached`. `null` e `undefined` são "sem erro".
   */
  loadMoreError?: unknown;
  /**
   * O que aparece no fim quando `hasMore` é `false` (só com `onEndReached` e
   * algum item). Padrão: `messages.listEnd`. `false` não mostra nada.
   */
  endLabel?: ReactNode | false;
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
  { part: "end", attr: "data-loading", when: "Carregando a próxima parte (`loadingMore`)." },
  { part: "end", attr: "data-error", when: "A próxima parte falhou (`loadMoreError`)." },
] as const satisfies readonly StateAttribute<ListPart>[];

// As colunas da grade seguem a largura da própria lista (`gridColumnsClass`,
// variantes `@kit-md:`). Só CSS: sem salto na primeira pintura.
const defaultColumns: Responsive<ListColumns> = { base: 1, sm: 2, md: 3 };

// A antecipação da carga: meia altura do rolador abaixo da área visível.
// Geometria interna, não um tempo que a pessoa percebe (fica fora do `KitDefaults`).
const END_ROOT_MARGIN = "0px 0px 50% 0px";

// O que recebe o foco no item novo, quando o "Tentar de novo" some com ele.
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

// O cartão do esqueleto na grade: uma fileira só, com as colunas da lista. As
// fileiras implícitas ficam com altura zero e são cortadas.
const gridEndSkeletonClass = "auto-rows-[0] grid-rows-[auto] gap-y-0 overflow-hidden";

/** As props da List que aceitam valor por breakpoint. */
export const listResponsiveProps = ["density", "columns", "layout"] as const;

// A densidade padrão dos itens: mais respiro nas linhas que na grade.
function layoutDensity(layout: ListLayout | undefined): KitDensity {
  return layout === "grid" ? "default" : "comfortable";
}

// Nas linhas sem densidade, o item lê `--density-row-padding-y` da subárvore:
// a lista a aponta para a dela, que segue o `data-density` do ancestral e o
// `data-kit-density` do `<html>` e, sem nenhum, vale a `comfortable`.
const listRowDensityClass = "[--density-row-padding-y:var(--density-list-row-padding-y)]";

// A grade separa por cartão; as linhas, pelo `divider`.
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
      grid: "rounded-xl border border-border px-4 py-2 shadow-xs",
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
 * número). `mediaSize` e `mediaFrame` ajustam a mídia da config.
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
  // A forma vem antes dos padrões: a densidade padrão depende dela.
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
    hasMore,
    onEndReached,
    loadingMore = false,
    loadMoreError,
    endLabel,
    ...rest
  } = useKitDefaults("List", allProps, {
    density: layoutDensity(layout),
    columns: defaultColumns,
  });
  // O `{ mobile: v }` sai daqui já resolvido com o padrão da forma: o item
  // sozinho voltaria, acima do celular, à densidade da subárvore. Sem
  // densidade (nem prop nem `KitDefaults`), o item segue a da subárvore:
  // nas linhas, pela variável da `List` (`comfortable` sem densidade no
  // `<html>` nem num ancestral); na grade, pela linha comum (`default`).
  const itemDensity =
    density === undefined
      ? undefined
      : normalizeResponsive(
          density,
          display.mobileBreakpoint,
          layoutDensity(layout),
          "List.density",
        );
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
  if (allProps.start !== undefined && !ordered) {
    warnOnce("List: `start` só vale com `ordered`; sem ele a lista não é numerada. Use `ordered`.");
  }
  if (render === undefined && renderItem === undefined) {
    warnOnce(
      "List: passe `render` (config por item) ou `renderItem` (composição com `ListItem`); sem um deles nenhum item aparece.",
    );
  }
  if (
    onEndReached === undefined &&
    (hasMore !== undefined || allProps.loadingMore !== undefined || loadMoreError != null)
  ) {
    warnOnce(
      "List: `hasMore`, `loadingMore` e `loadMoreError` são da rolagem infinita e só valem com `onEndReached`; sem ela nada carrega no fim. Passe `onEndReached` (a função que carrega a próxima parte).",
    );
  }
  const end = useListEnd({
    paged: onEndReached !== undefined,
    hasMore: hasMore === true,
    loadingMore,
    loadMoreError,
    onEndReached,
    count: items.length,
  });
  const listClass =
    layout === "grid"
      ? cn(
          gridClass,
          gridColumnsClass(columns, defaultColumns, display.mobileBreakpoint, "List.columns"),
        )
      : cn(rowsClass[divider], density === undefined && listRowDensityClass);
  const rowClassName: ListRowContextValue["rowClassName"] = ({ selected, interactive }) =>
    itemVariants({ layout, divider, interactive, selected });
  const buildRows = () =>
    items.map((item, index) => {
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
    className: cn(listClass, classNames?.list),
    "aria-busy": (end.paged && loadingMore) || undefined,
    // Recebe o foco quando o "Tentar de novo" some e não há item novo focável.
    tabIndex: end.paged ? -1 : undefined,
    ref: end.listRef,
  };
  // A área do fim: o erro (com o botão em `loading` enquanto carrega de novo),
  // o esqueleto ou o `endLabel`.
  const endContent = !end.paged ? null : end.hasError ? (
    <div className="flex flex-col items-center gap-2 py-3 text-center">
      <div>
        <p className="text-body">{messages.loadMoreFailed}</p>
        {end.detail && <p className="text-meta text-muted-foreground">{end.detail}</p>}
      </div>
      <EndRetry
        loading={loadingMore}
        onRetry={() => onEndReached?.()}
        onRemovedWithFocus={end.focusAfterRetry}
      />
    </div>
  ) : loadingMore ? (
    layout === "grid" ? (
      <div
        aria-hidden
        className={cn(
          gridClass,
          gridColumnsClass(columns, defaultColumns, display.mobileBreakpoint, "List.columns"),
          gridEndSkeletonClass,
        )}
      >
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    ) : (
      <Skeleton
        preset="list"
        rows={2}
        avatar={layout !== "simple"}
        aria-label={messages.loadingMore}
      />
    )
  ) : !hasMore && endLabel !== false && items.length > 0 ? (
    <p className="py-3 text-center text-meta text-muted-foreground">
      {endLabel ?? messages.listEnd}
    </p>
  ) : null;
  const queryProps = mergeSlotProps<QueryStateProps<ReadonlyArray<R>>>(
    {
      skeleton: {
        preset: "list",
        rows: layout === "grid" ? 6 : 4,
        avatar: layout !== "simple",
      },
    },
    slotProps?.queryState as Partial<QueryStateProps<ReadonlyArray<R>>> | undefined,
  );
  return (
    // O contêiner das colunas e do carimbo, em todo estado.
    <div {...rest} data-slot="list" className={cn("@container w-full min-w-0", className)}>
      <QueryState
        {...queryProps}
        query={resolveDataState({
          query,
          loading,
          data: items,
          hasData: items.length > 0,
        })}
        isEmpty={() => items.length === 0}
        empty={empty ?? { title: messages.emptyTitle }}
      >
        {() => {
          // Item novo entra e item removido sai; a primeira renderização não anima.
          const presence = <AnimatePresence initial={false}>{buildRows()}</AnimatePresence>;
          const list = ordered ? (
            <ol {...listProps} start={start}>
              {presence}
            </ol>
          ) : (
            <ul {...listProps}>{presence}</ul>
          );
          if (!end.paged) return list;
          return (
            <>
              {list}
              {/* A sentinela: fora do Tab e do leitor de tela, inerte no HTML do servidor. */}
              <div ref={end.setSentinel} aria-hidden className="h-px w-full" />
              {endContent && (
                <div
                  ref={end.endRef}
                  data-slot="list-end"
                  data-loading={loadingMore || undefined}
                  data-error={end.hasError || undefined}
                  className={cn("mt-2", classNames?.end)}
                >
                  {endContent}
                </div>
              )}
            </>
          );
        }}
      </QueryState>
    </div>
  );
}

interface ListEndInput {
  paged: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  loadMoreError: unknown;
  onEndReached: (() => void) | undefined;
  count: number;
}

// A rolagem infinita: observa a sentinela, chama `onEndReached` uma vez por
// estado, anuncia a carga e o erro e devolve o foco quando o "Tentar de novo"
// some com ele.
function useListEnd({
  paged,
  hasMore,
  loadingMore,
  loadMoreError,
  onEndReached,
  count,
}: ListEndInput) {
  const { messages } = useKit();
  const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);
  const inView = useInView(sentinel, { rootMargin: END_ROOT_MARGIN, enabled: paged && hasMore });
  const hasError = paged && loadMoreError != null;
  const detail = hasError ? errorDetail(loadMoreError) : undefined;
  const canLoad = paged && hasMore && !loadingMore && !hasError;
  // A sentinela some fora do ramo de sucesso: o último valor do `useInView` não conta.
  const reached = inView && sentinel !== null;

  // Chamada única por estado: só quando a assinatura muda. O `StrictMode`
  // repete o efeito com a mesma assinatura e não chama de novo.
  const onEndReachedRef = useRef(onEndReached);
  useLayoutEffect(() => {
    onEndReachedRef.current = onEndReached;
  });
  const signatureRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    const signature = `${reached}|${canLoad}|${count}`;
    if (signature === signatureRef.current) return;
    signatureRef.current = signature;
    if (reached && canLoad) onEndReachedRef.current?.();
  }, [reached, canLoad, count]);

  // O anúncio pela região viva do kit, na subida da carga e na do erro.
  const announce = useAnnounce();
  const announced = useRef({ loading: false, error: false });
  const loadingNow = paged && loadingMore;
  useEffect(() => {
    if (loadingNow && !announced.current.loading) announce(messages.loadingMore);
    if (hasError && !announced.current.error) {
      announce(detail ? `${messages.loadMoreFailed} ${detail}` : messages.loadMoreFailed);
    }
    announced.current = { loading: loadingNow, error: hasError };
  }, [loadingNow, hasError, detail, announce, messages]);

  // O foco do "Tentar de novo" que sumiu: guarda quantos itens havia e, quando
  // a carga termina, vai ao primeiro item novo focável, ao botão do erro que
  // voltou ou, sem nenhum, ao `ul`.
  const listRef = useRef<HTMLElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef(count);
  useLayoutEffect(() => {
    countRef.current = count;
  });
  const pendingFocus = useRef<number | null>(null);
  useEffect(() => {
    const from = pendingFocus.current;
    if (from === null || loadingMore) return;
    pendingFocus.current = null;
    const retry = hasError ? endRef.current?.querySelector<HTMLElement>("button") : null;
    const list = listRef.current;
    const fresh = list?.children[from]?.querySelector<HTMLElement>(FOCUSABLE);
    (retry ?? fresh ?? list)?.focus();
  }, [loadingMore, hasError, count]);

  return {
    paged,
    hasError,
    detail,
    setSentinel,
    endRef,
    listRef: (node: HTMLElement | null) => {
      listRef.current = node;
    },
    focusAfterRetry: () => {
      pendingFocus.current = countRef.current;
    },
  };
}

// O "Tentar de novo" da área do fim. Ao sair do DOM com o foco, avisa a lista
// para devolvê-lo: a limpeza do efeito de layout roda antes de o nó sair.
function EndRetry({
  loading,
  onRetry,
  onRemovedWithFocus,
}: {
  loading: boolean;
  onRetry: () => void;
  onRemovedWithFocus: () => void;
}) {
  const { messages } = useKit();
  const ref = useRef<HTMLButtonElement | null>(null);
  const onRemovedRef = useRef(onRemovedWithFocus);
  useLayoutEffect(() => {
    onRemovedRef.current = onRemovedWithFocus;
  });
  useLayoutEffect(() => {
    const button = ref.current;
    return () => {
      if (button && button.ownerDocument.activeElement === button) onRemovedRef.current();
    };
  }, []);
  return (
    <Button
      ref={ref}
      variant="outlined"
      color="neutral"
      size="sm"
      loading={loading}
      onClick={onRetry}
    >
      {messages.retry}
    </Button>
  );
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
  const { title, description, media, accent, details, status, actions, selected, disabled } =
    content;
  const hasActions = actions !== undefined && visibleActions(actions).length > 0;
  return (
    <ListItem
      href={content.href}
      onClick={content.onClick}
      selected={selected}
      disabled={disabled}
      textValue={content.textValue}
    >
      {ordered && <ListItemPosition />}
      {layout !== "simple" && media !== undefined && (
        <ListItemMedia size={mediaSize ?? "md"} frame={mediaFrame ?? "plate"} accent={accent}>
          {media}
        </ListItemMedia>
      )}
      <ListItemTitle>{title}</ListItemTitle>
      {description ? <ListItemDescription>{description}</ListItemDescription> : null}
      {details ? <ListItemDetails>{details}</ListItemDetails> : null}
      {status ? <ListItemStatus>{status}</ListItemStatus> : null}
      {hasActions && <ListItemActions actions={actions} />}
    </ListItem>
  );
}
