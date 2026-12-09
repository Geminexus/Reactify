import { useMemo, type ComponentPropsWithRef, type ReactNode } from "react";
import type { RowData } from "@tanstack/react-table";
import type { FieldValues } from "react-hook-form";

import type { ActionConfig, ActionMenuProps } from "../../actions/action-menu/action-menu";
import type { ActionBarProps } from "../../actions/action-bar/action-bar";
import type { ChipProps, ChipVariant } from "../../content/chip/chip";
import type { TruncatedTextProps } from "../../content/truncated-text/truncated-text";
import type { ProgressProps } from "../../feedback/progress/progress";
import type { PaginationProps } from "../../navigation/pagination/pagination";
import type { ColumnConfig } from "./columns";
import { isColumnSortable } from "./column-rules";
import { useDataTableModel } from "./use-data-table-model";
import { useTableSource } from "./use-table-source";
import { CardSortSelect } from "./row-card";
import { useCellDensity } from "./cell-density";
import type { Responsive } from "../../../lib/breakpoints";
import { TableView, nameColumnOf } from "./table-view";
import { warnOnce } from "../../../lib/dev-warning";
import { TableFilters, type FilterFieldConfig, type TableFiltersProps } from "../table-filters";
import type { KitDensity } from "../../../foundations/vocabulary";
import {
  QueryState,
  type EmptyConfig,
  type QueryStateProps,
} from "../../feedback/query-state/query-state";
import type { DataStateInput } from "../../../lib/data-state";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { cn } from "../../../lib/utils";
import {
  mergeSlotProps,
  type ClassNames,
  type ItemDomProps,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { tableTextVars, tableTexts, type TableTextSlots, type TableTextVars } from "./table-texts";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { BulkBar, PageFooter, StickyBottom } from "./table-parts";
import { TruncatedTextGroup } from "../../content/truncated-text/truncated-text";
import type { CollectionState, QueryContext } from "../../../lib/collection";
import { useCollectionCore } from "../../../lib/use-collection";
import { useShallowStable } from "../../../lib/use-shallow-stable";
import { useHiddenColumns } from "./use-hidden-columns";
import type { DistributiveOmit } from "../../../lib/distributive-omit";

/**
 * Estado de uma tabela; é o que o app consumidor liga à URL, se quiser. É o
 * `CollectionState` do motor de dados: no modo cliente, a chave de
 * `filters` é o `id` da coluna que filtra.
 */
export type TableState = CollectionState;

/** O que as ações em lote recebem além dos ids. */
export interface BulkActionHelpers {
  /** Desmarca tudo (por exemplo, depois que a ação terminou). */
  clear: () => void;
}

/** Os ids marcados: internos (sem `selected`) ou do app (com `selected`). */
type SelectionIds =
  | {
      /**
       * Seleção controlada: o que aparece marcado. O kit só chama
       * `onSelectedChange` com os próximos ids; sem o app atualizar, nada
       * muda na tela. No `single`, mais de um id é erro (lança).
       */
      selected: readonly string[];
      onSelectedChange: (ids: string[]) => void;
    }
  | {
      selected?: undefined;
      /** Avisa os ids marcados a cada mudança (a seleção fica na tabela). */
      onSelectedChange?: (ids: string[]) => void;
    };

/**
 * A seleção de linhas da `DataTable`.
 *
 * Os ids marcados persistem ao trocar de página e de ordem, nos dois modos.
 * Trocar os filtros pela tabela poda: no modo `client`, ficam só os ids que
 * casam com os filtros novos (limpar o filtro depois não devolve os que
 * saíram); no `server`, que só conhece a página, a seleção se esvazia. O
 * texto filtrado fora do painel entra com uma pausa (debounce), e cada valor
 * que assenta poda: digitar e apagar perde o que não casou com o meio do
 * caminho.
 *
 * O que a barra conta e o que `bulkActions` recebe é o conjunto efetivo: no
 * `client`, os marcados que estão em `items` e passam nos filtros (inclusive
 * filtro trocado por fora, pela URL ou pelo voltar); no `server`, os
 * marcados, mesmo de outras páginas, e filtro trocado por fora também esvazia
 * a seleção (controlada: o kit chama `onSelectedChange([])`). No `server` a
 * tabela não sabe que uma linha foi apagada: a ação que apaga chama `helpers.clear()`.
 *
 * Na linha: com alguma linha marcada (ou sem `onItemClick` nem `itemHref`),
 * clicar nela marca ou desmarca; sem nenhuma marcada, o clique abre
 * (`onItemClick`, ou segue o `itemHref`).
 * Pelo teclado, a linha focada marca ou desmarca com Espaço e abre com Enter.
 * As linhas da página são uma parada de Tab só (a última focada; as setas,
 * Home e End andam entre elas), a caixa e o radio ficam fora do Tab, e cada
 * `<tr>` tem `aria-selected`. No cartão (abaixo de `@2xl`), onde não há
 * cabeçalho, "Selecionar todas desta página" fica no começo do resumo. A linha marcada no `multiple`
 * ganha o fundo do `tonal` da primária e um fio à esquerda
 * (`--data-table-selected-rail`, 3px); no `single`, contorno da primária e
 * elevação leve. A barra de lote é uma ilha do tema oposto, presa embaixo
 * enquanto a tabela passa da tela: 12px acima do rodapé fixo (e da
 * `mobileNav`, no celular).
 *
 * @example
 * selection={{ bulkActions: (ids) => [{ id: "archive", label: "Arquivar", onSelect: () => archive(ids) }] }}
 */
export type DataTableSelection<R = unknown> = SelectionIds & {
  /** Os ids marcados de início, sem controlar (ignorado com `selected`). */
  defaultSelected?: readonly string[];
  /**
   * Quais linhas se marcam (padrão: todas). A linha travada tem a caixa (ou o
   * radio) desabilitada, o clique nela não marca, e o "Selecionar todas desta
   * página" e o "Selecionar os N" a deixam de fora. Um id travado que já
   * vem em `selected` ou `defaultSelected` continua marcado e vai ao lote; só
   * o "Limpar seleção" (ou o app) o tira.
   */
  isSelectable?: (item: R) => boolean;
  /**
   * Até onde vai o "Selecionar todas desta página" (padrão `"page"`). Com
   * `"filtered"`, depois de marcar a página inteira, o resumo do topo oferece
   * "Selecionar os N": marca todas as linhas que passam nos filtros e na
   * busca, de todas as páginas (só as que se marcam). Só no modo `client`: no
   * `server` a tabela não conhece as outras páginas, avisa no console e fica
   * na página.
   */
  strategy?: "page" | "filtered";
  /**
   * Com linha marcada, ou sem `onItemClick`, clicar na linha marca ou desmarca
   * em vez de chamar o `onItemClick` (padrão `true`). `false` deixa o clique
   * sempre abrir (sem `onItemClick`, o clique não faz nada); o Espaço continua
   * marcando.
   */
  selectOnRowClick?: boolean;
} & (
    | {
        /** Uma linha por vez: marcar outra troca; marcar a mesma desmarca. Sem barra de lote. */
        mode: "single";
        bulkActions?: never;
      }
    | {
        /** Várias linhas, com a barra de lote (o padrão). */
        mode?: "multiple";
        /** As ações da barra, com o conjunto efetivo de ids. */
        bulkActions: (ids: string[], helpers: BulkActionHelpers) => ActionConfig[];
      }
  );

// Sem distribuir: `R` nu distribuiria sobre `never`, e o `DataTableProps<never>`
// do `KitComponentDefaults.DataTable` viraria `never`.
type ItemIdProp<R> = [R] extends [{ id: string | number }]
  ? {
      /** Id estável do item: chave do React e valor da seleção. Padrão: `String(item.id)`. */
      getItemId?: (item: R) => string;
    }
  : {
      /** Id estável do item: chave do React e valor da seleção (o item não tem `id`). */
      getItemId: (item: R) => string;
    };

/**
 * Um campo de filtro da `DataTable`: o `name` é a chave em `state.filters`.
 * Sem `filter`, a chave é o `id` de uma coluna e vale a regra do tipo dela
 * (filtro sem coluna é ignorado, com aviso em dev).
 *
 * Aqui `filter` é o filtro das linhas: no `autocomplete`, ele toma o lugar do
 * `filter` das opções do campo, que a tabela não aceita (o padrão do campo,
 * por trecho sem caixa nem acento, continua valendo).
 */
export type DataTableFilterField<R> = DistributiveOmit<FilterFieldConfig, "filter"> & {
  /**
   * Vence a regra padrão; com ele, a chave não precisa de coluna.
   *
   * @example
   * { type: "number", name: "below", label: "Estoque abaixo de", filter: (p, v) => p.stock < Number(v) }
   */
  filter?: (item: R, value: unknown) => boolean;
};

/**
 * A busca da `DataTable`: `true` liga com o padrão (procura nas colunas de
 * texto, sem caixa nem acento, por trecho). `keys` troca onde procura (o `id`
 * de uma coluna ou uma propriedade do item) e `match`, como casa (recebe o
 * texto e a busca crus).
 */
export type DataTableSearch =
  | boolean
  | {
      placeholder?: string;
      keys?: readonly string[];
      match?: (text: string, query: string) => boolean;
    };

// A chave do campo de busca entre os filtros (o campo e a pílula); no estado,
// o texto vai a `state.search`, fora de `filters`.
const SEARCH_KEY = "__search";

interface DataTableBaseProps<R> extends KitCommonProps {
  /** Itens: a lista inteira no modo `client`, só a página no modo `server`. */
  items: readonly R[];
  /**
   * Colunas por configuração (`text`, `status`, `date`, `number`, `actions`
   * ou `custom`), com `priority` para o cartão do celular: 1 é o título, 2
   * aparece com rótulo e 3 some.
   */
  columns: readonly ColumnConfig<R>[];
  /**
   * Liga a seleção, única (`mode: "single"`) ou múltipla (o padrão, com
   * `bulkActions`). Persiste entre páginas e ordens; trocar o filtro poda (ver
   * `DataTableSelection`).
   */
  selection?: DataTableSelection<R>;
  /**
   * Classe por linha, a partir do item (destacar a fatura vencida, apagar o
   * pedido cancelado). Vale no `<tr>` da tabela e no cartão, junto da parte
   * `row`; no cartão, o fundo vai com `@max-2xl:` para vencer o do cartão.
   *
   * @example
   * rowClassName={(invoice) => (invoice.overdue ? "bg-state-danger/50" : undefined)}
   */
  rowClassName?: (item: R) => string | undefined;
  /**
   * Estado da busca dos itens (`DataStateInput` sem `data`): o resultado do
   * TanStack Query serve direto. Padrão: `status` `"success"`. O `status`
   * `"error"` vence o `loading`.
   */
  query?: Partial<Omit<DataStateInput<unknown>, "data">>;
  /**
   * Carregando, sem montar uma `query`: sem itens, o esqueleto; com itens, a
   * barra de "atualizando" sob o cabeçalho.
   */
  loading?: boolean;
  /** Lista vazia sem filtro: o que falta e a ação que resolve. Padrão: o `emptyTitle` das mensagens. */
  empty?: EmptyConfig;
  /** Lista vazia por causa dos filtros; ganha sempre "Limpar filtros". */
  emptyFiltered?: EmptyConfig;
  /** Texto do erro; sem ele, o `loadError` das mensagens do kit. */
  errorMessage?: string;
  /**
   * Campos de filtro, num cartão próprio acima da tabela (com a tabela dentro
   * de um `Card`, uma faixa com fio embaixo, sem outro quadro); o `name` de
   * cada campo é a chave em `state.filters`.
   */
  filterFields?: readonly DataTableFilterField<R>[];
  /**
   * Campo de busca na faixa dos filtros (com a lupa, à vista também no modo
   * painel). O texto vai a `state.search`, com a mesma pausa do filtro de
   * texto; conta como filtro no resumo, ganha a pílula "Buscar: termo" e sai
   * com "Limpar filtros". No `client`, a tabela busca nas colunas de texto
   * (ver `DataTableSearch`); no `server`, a busca só vai ao estado.
   */
  search?: DataTableSearch;
  /**
   * Painel e grade dos filtros (`collapse`, `fieldColumns`, `slots` do
   * `TableFilters`). As classes dos filtros seguem a chave `TableFilters` dos
   * padrões.
   */
  filterOptions?: Pick<TableFiltersProps<FieldValues>, "collapse" | "fieldColumns" | "slots">;
  /**
   * Respiro vertical das linhas na tabela larga. `compact` é o mais justo;
   * `default`, o padrão, tem mais ar. No cartão do celular não muda nada.
   * Aceita valor por breakpoint (`{ base: "compact", xl: "default" }`),
   * resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /**
   * Opções do seletor de itens por página. O `state.pageSize` precisa ser uma
   * delas: fora da lista, a tabela lança erro (o seletor ficaria sem valor).
   * Quem liga o estado à URL troca um tamanho fora da lista pelo inicial
   * antes de chegar aqui.
   *
   * No modo `server`, cada opção vira o tamanho de página pedido ao backend:
   * todas precisam ser tamanhos que ele aceita. O padrão vai até 100; opção
   * maior pede um backend que pagine além disso.
   */
  pageSizeOptions?: readonly number[];
  /**
   * Cabeçalho fixo: a tabela rola por dentro até `--data-table-max-height`
   * (padrão: 70% da área visível do `main` da casca, `70dvh` fora dela e num
   * `Dialog`; troque pelo `className`, como `[--data-table-max-height:32rem]`)
   * e o cabeçalho fica no topo, com o fundo do contêiner. No cartão do celular não muda nada.
   */
  stickyHeader?: boolean;
  /**
   * Menu "Colunas" para mostrar e esconder colunas de dados (as de ações e a
   * seleção ficam sempre). A escolha fica na tabela (`defaultHiddenColumns`
   * dá o começo) ou no app (`hiddenColumns` + `onHiddenColumnsChange`, para
   * guardar a escolha), fora do `state` e da URL. Coluna escondida sai do seletor de ordenação do cartão, mas a ordenação
   * ativa por ela continua valendo (e segue no seletor enquanto for a ativa):
   * esconder uma coluna muda o que se vê, não a ordem das linhas. O filtro
   * por ela também continua. Com `onItemClick` ou `itemHref`, a coluna do
   * nome não se esconde: fica marcada e desabilitada, com o motivo.
   */
  columnVisibility?: boolean;
  /**
   * Ids das colunas escondidas, controlados pelo app: o menu "Colunas" só
   * chama `onHiddenColumnsChange` com os próximos ids, e sem o app atualizar
   * nada muda na tela. Vale também sem `columnVisibility` (a tabela esconde,
   * sem menu). Com `itemHref` ou `onItemClick`, a coluna do nome não se
   * esconde: avisa em dev e fica à vista.
   */
  hiddenColumns?: readonly string[];
  /**
   * Ids das colunas escondidas de início, sem controlar (ignorado com
   * `hiddenColumns`). Sem `columnVisibility`, só esconde (não há menu).
   *
   * @example
   * <DataTable items={invoices} columns={invoiceColumns} columnVisibility defaultHiddenColumns={["issuedAt"]} />
   */
  defaultHiddenColumns?: readonly string[];
  /** Recebe os ids escondidos a cada troca pelo menu "Colunas", na ordem das colunas. */
  onHiddenColumnsChange?: (ids: string[]) => void;
  /**
   * Conteúdo da linha expandida. Liga o botão de expandir em cada linha
   * (`aria-expanded`); o conteúdo abre logo abaixo da linha, na largura da
   * tabela, ou no pé do cartão no celular.
   */
  renderExpanded?: (row: R) => ReactNode;
  /**
   * Clique na linha (no celular, no cartão inteiro). Não dispara em botão,
   * link, caixa de seleção ou outro controle dentro dela, nem quando há
   * linha marcada (o clique marca; ver `DataTableSelection`). Pelo teclado,
   * as linhas são uma parada de Tab só (as setas, Home e End andam entre
   * elas) e a focada abre com Enter. Para levar a outra página, prefira
   * `itemHref`.
   */
  onItemClick?: (item: R) => void;
  /**
   * Destino do item: o nome da linha (a coluna de prioridade 1 ou, sem ela, a
   * primeira de texto, sem `cell`) vira link pelo `linkRenderer`, e o clique
   * fora de controle e o Enter na linha seguem esse link. O link continua
   * real: mostra o destino e abre em nova aba com Ctrl ou ⌘. O item sem
   * destino (`undefined`) não abre. Com `href` na coluna do nome, o link
   * dela vence. O link do nome fica fora do Tab (a linha é a parada), salvo
   * quando o nome está cortado: aí ele volta a ser parada, para o tooltip com
   * o texto inteiro abrir pelo teclado. Com `columnVisibility`, a coluna do
   * nome não se esconde (marcada e desabilitada no menu, com o motivo). Junto
   * com `onItemClick` é uso inválido: avisa em dev e o `itemHref` vence. Para
   * o `selectOnRowClick`, conta como linha que abre.
   *
   * @example
   * <DataTable items={orders} columns={orderColumns} itemHref={(order) => `/pedidos/${order.id}`} />
   */
  itemHref?: (item: R) => string | undefined;
  /** Classes da raiz (margem, largura, `--data-table-max-height`). */
  className?: string;
  /**
   * Classes por parte (`dataTableParts`; ver a documentação da `DataTable`).
   * A parte que não aparece não recebe classe.
   */
  classNames?: ClassNames<DataTablePart>;
  /**
   * Textos do topo e do rodapé (`TableTextVars`): `summary` troca o resumo do
   * topo ("40 itens · 2 filtros") e `pageInfo`, o intervalo do rodapé
   * ("1–10 de 40"). Nó ou função (`SlotRender`); o slot `summary` é o texto,
   * e a parte `summary` de `classNames`, a faixa que o contém com o menu
   * "Colunas". A variante da paginação do rodapé vem só dos padrões
   * (`KitDefaults.Pagination`), não de uma prop da tabela.
   */
  slots?: DataTableSlots<R>;
  /**
   * Eventos e atributos de cada linha (o `<tr>` na tabela e o cartão abaixo
   * de `@2xl`): preload, `data-*`, `aria-*`. O kit vence nos atributos que
   * põe (`aria-selected`, `tabIndex`, `data-selected`, `data-expanded`);
   * `className` e `style` somam (com o `rowClassName`); os eventos encadeiam,
   * o do kit primeiro.
   *
   * @example
   * rowProps={(order) => ({ onPointerEnter: () => prefetchOrder(order.id) })}
   */
  rowProps?: (item: R, state: DataTableRowState) => ItemDomProps | undefined;
  /**
   * Props das subpeças do kit que a tabela desenha (`DataTableSlotProps`):
   * `pagination`, `actionMenu`, `bulkBar`, `statusChip`, `truncatedText`,
   * `tableFilters`, `progress` e `queryState`. Somam ao padrão da tabela (a
   * instância vence) e aceitam padrão pelo `KitDefaults.DataTable`.
   *
   * @example
   * slotProps={{ pagination: { layout: "compact" }, statusChip: { variant: "tonal" } }}
   */
  slotProps?: SlotProps<DataTableSlotProps>;
}

/** O estado de uma linha para o `rowProps`. */
export interface DataTableRowState {
  /** A posição na página, a partir de 0. */
  index: number;
  selected: boolean;
  expanded: boolean;
}

/** O que o slot `headerCell` recebe. */
export interface DataTableHeaderCellVars<R> {
  column: ColumnConfig<R>;
  /** O conteúdo padrão: o `header` da coluna (a `hint` fica do kit, ao lado). */
  children: ReactNode;
  sorted: false | "asc" | "desc";
}

/**
 * Os slots da `DataTable`: `summary` e `pageInfo` (os textos do topo e do
 * rodapé) e `headerCell`, o desenho de todo cabeçalho de coluna. O
 * `headerCell` recebe o conteúdo padrão (`children`, o `header`) e a coluna;
 * o botão de ordenar, o indicador de ordem e a `hint` seguem do kit em volta.
 * Aceita padrão pelo `KitDefaults.DataTable`.
 *
 * @example
 * slots={{ headerCell: ({ column, children }) => <>{icons[column.id]}{children}</> }}
 */
export type DataTableSlots<R> = TableTextSlots & Slots<{ headerCell: DataTableHeaderCellVars<R> }>;

/**
 * As subpeças do kit que a `DataTable` desenha, para o `slotProps`. Somam ao
 * que a tabela passa por dentro e vencem os padrões da chave da subpeça.
 */
export interface DataTableSlotProps {
  /** A paginação do rodapé: `layout`, `siblings`, `boundaries`, `showEdges`, `density`, `rounded`, classes e `slots`. */
  pagination: Pick<
    PaginationProps,
    | "layout"
    | "siblings"
    | "boundaries"
    | "showEdges"
    | "density"
    | "rounded"
    | "className"
    | "classNames"
    | "slots"
  >;
  /** O menu de ações de cada linha (coluna `actions`): `rounded`, `className`, `classNames`. */
  actionMenu: Pick<ActionMenuProps, "rounded" | "className" | "classNames">;
  /** As ações em lote (`ActionBar` da faixa): `variant`, classes e `slotProps`. */
  bulkBar: Pick<ActionBarProps, "variant" | "className" | "classNames" | "slotProps">;
  /** O selo das colunas `status` (`Chip`): `variant`, `density`, `className`, `classNames`. */
  statusChip: Pick<ChipProps, "density" | "className" | "classNames"> & {
    /** O estilo do selo (o padrão é `stamp`); `plain` não vale no chip estático. */
    variant?: Exclude<ChipVariant, "plain">;
  };
  /** O texto cortado das colunas de texto (`TruncatedText`): `lines`, `className`, `classNames`. */
  truncatedText: Pick<TruncatedTextProps, "lines" | "className" | "classNames">;
  /** Os filtros acima da tabela (`TableFilters`); somam ao `filterOptions`. */
  tableFilters: Pick<
    TableFiltersProps<FieldValues>,
    "collapse" | "fieldColumns" | "slots" | "className" | "classNames"
  >;
  /** A barra de "atualizando" sob o cabeçalho (`Progress`): `color`, `className`, `classNames`. */
  progress: Pick<ProgressProps, "color" | "className" | "classNames">;
  /** O carregando, vazio e erro (`QueryState`): `skeleton`, `slots`, `errorMessage` e classes. */
  queryState: Pick<
    QueryStateProps<unknown>,
    "skeleton" | "slots" | "errorMessage" | "className" | "classNames"
  >;
}

export type { TableTextVars };

/** As props da DataTable que aceitam valor por breakpoint. */
export const dataTableResponsiveProps = ["density"] as const;

/** As partes da DataTable que aceitam classe em `classNames`. */
export const dataTableParts = [
  "summary",
  "bulkBar",
  "table",
  "headerCell",
  "row",
  "cell",
  "card",
  "expanded",
  "totals",
  "bottom",
  "footer",
  "bulkCount",
  "hint",
  "cardLabel",
  "cardSort",
  "cardSelectAll",
] as const;
export type DataTablePart = (typeof dataTableParts)[number];

/** Os atributos `data-*` estáveis da DataTable (`StateAttribute`), na `row`. */
export const dataTableStates = [
  { part: "row", attr: "data-selected", when: "Linha marcada (seleção ou a linha atual)." },
  { part: "row", attr: "data-expanded", when: "Linha com o detalhe aberto (`expanded`)." },
] as const satisfies readonly StateAttribute<DataTablePart>[];

// As chaves próprias da tabela, fora das props nativas da raiz.
type DataTableOwnKey<R> =
  | keyof DataTableBaseProps<R>
  | "mode"
  | "state"
  | "defaultState"
  | "onStateChange"
  | "total"
  | "getItemId"
  | "children";

/** As props nativas da raiz (a `div`), com a `ref`. */
export type DataTableRootProps<R> = Omit<ComponentPropsWithRef<"div">, DataTableOwnKey<R>>;

// A forma achatada das props (a união dos modos e o `getItemId` condicional).
type FlatDataTableProps<R> = DataTableBaseProps<R> &
  DataTableRootProps<R> & {
    mode?: "client" | "server";
    state?: TableState;
    defaultState?: Partial<TableState>;
    onStateChange?: (state: TableState) => void;
    total?: number;
    getItemId?: (item: R) => string;
  };

/** Opções padrão do seletor de itens por página. */
export const defaultPageSizeOptions: readonly number[] = [10, 25, 50, 100];

/**
 * `client` (o padrão): a lista inteira chega em `items` e a tabela ordena,
 * filtra e pagina em memória, com o estado guardado nela (`defaultState`) ou
 * no app (`state` + `onStateChange`). `server`: `items` é a página já
 * filtrada e ordenada pelo servidor, `total` dá o número de páginas, só a
 * coluna com `sortable: true` ordena (a troca vai a `state.sort`, de volta à
 * página 1) e o estado é sempre do app.
 */
export type DataTableProps<R> = DataTableBaseProps<R> &
  DataTableRootProps<R> &
  ItemIdProp<R> &
  (
    | {
        /** `client`: a tabela ordena, filtra e pagina em memória (o padrão). */
        mode?: "client";
        /**
         * Página, tamanho da página, ordenação e filtros, controlados pelo app
         * (o que ele liga à URL). Sem ele, a tabela guarda o estado.
         */
        state?: TableState;
        /**
         * Estado inicial sem controlar: o que falta vem de `{ page: 1,
         * pageSize: pageSizeOptions[0], filters: {} }`.
         */
        defaultState?: Partial<TableState>;
        /** Recebe o estado novo a cada troca de página, tamanho, ordem ou filtro. */
        onStateChange?: (state: TableState) => void;
        total?: never;
      }
    | {
        /**
         * `server`: a página vem pronta do backend, `total` dá a quantidade
         * de páginas e só a coluna com `sortable: true` ordena pelo cabeçalho
         * (e pelo seletor do cartão); as linhas ficam na ordem recebida.
         */
        mode: "server";
        /** Página, tamanho, ordenação e filtros: o que o app pede ao backend. */
        state: TableState;
        /** Recebe o estado novo a cada troca de página, tamanho, ordem ou filtro. */
        onStateChange: (state: TableState) => void;
        /** Total de itens no servidor. */
        total: number;
        defaultState?: never;
      }
  );

/**
 * Tabela de dados sobre `@tanstack/react-table`, por configuração de colunas.
 *
 * Sem `state`, a tabela guarda página, ordem e filtros (`defaultState` dá o
 * início); com `state` + `onStateChange`, o app controla (para ligar à URL).
 * `loading` e `query` (o resultado do TanStack Query serve) dão a carga e o erro.
 *
 * Cobre a primeira carga (a mesma tabela, com o cabeçalho real e a ordenação
 * sobre linhas de esqueleto; com `width` em toda coluna, sem salto quando as
 * linhas chegam), o "atualizando" (barra sob o cabeçalho, com as linhas à
 * vista e sem pular), o vazio, o vazio por filtro, o erro e a página fora do
 * intervalo.
 * Abaixo de `@2xl` do contêiner (672px), cada linha vira cartão (ver
 * `row-card.tsx`), e o esqueleto também.
 *
 * `density` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `DataTable`, ou a `global`). Sem prop nem padrão, segue a densidade da subárvore
 * (`data-density` do ancestral, ou o `data-kit-density` do `<html>`; `default` sem
 * nenhum). Na mesma chave, `className` e
 * `classNames` somam às da instância.
 *
 * Partes (`dataTableParts`), com a raiz no `className`:
 * - `summary`: a faixa do topo, com o resumo (o slot `summary`) à esquerda e o
 *   menu "Colunas" à direita;
 * - `bulkBar`: a faixa das ações em lote (com linhas marcadas), presa
 *   embaixo, 12px acima do rodapé fixo;
 * - `table`: o `<table>`;
 * - `headerCell`: cada célula do cabeçalho, inclusive a da seleção e a do
 *   expandir;
 * - `row`: cada linha de dados (o `<tr>`), na tabela e no cartão. A linha
 *   marcada se customiza com `data-selected:` (que vence a do kit na
 *   tabela larga); no cartão, o kit pinta a marcada com
 *   `@max-2xl:data-selected:`, e a instância usa a mesma variante
 *   (`data-selected:bg-accent @max-2xl:data-selected:bg-accent`);
 * - `cell`: cada célula das linhas de dados;
 * - `card`: o mesmo `<tr>` de `row`, no modo cartão (abaixo de `@2xl` do
 *   contêiner). As classes do kit ali têm o prefixo `@max-2xl:`; a classe
 *   que deve valer só no cartão leva o mesmo prefixo, e o merge só resolve o
 *   conflito dentro da mesma variante (`@max-2xl:bg-muted` vence o
 *   `@max-2xl:bg-card` do kit; `bg-muted` sem prefixo, não). Vale também
 *   para a linha marcada: `@max-2xl:data-selected:`;
 * - `expanded`: o painel da linha expandida;
 * - `totals`: a linha de total (o `<tr>` do `<tfoot>`, com o `footer` das
 *   colunas) e, abaixo de `@2xl`, o cartão "Totais" que ela vira (as classes
 *   do kit no cartão têm o prefixo `@max-2xl:`, como em `card`);
 * - `bottom`: o grupo preso à base da tela com a faixa de lote e o rodapé
 *   (`sticky`, o vão de 12px entre os dois e o `z-10`). Para não prender o
 *   rodapé, `bottom: "static"`; no cartão (abaixo de `@2xl`) o grupo é
 *   `contents` e quem prende é a própria faixa;
 * - `footer`: o rodapé, numa linha: itens por página, o intervalo (slot
 *   `pageInfo`) e a paginação à direita (abaixo de `@2xl` pode quebrar).
 * - `bulkCount`: a contagem dos marcados, na faixa de lote;
 * - `hint`: o "?" da ajuda da coluna (`hint`), no cabeçalho e no cartão;
 * - `cardLabel`: o rótulo da coluna no cartão (prioridade 2); soma o
 *   `headerClassName` da coluna;
 * - `cardSort`: o seletor de ordem acima dos cartões;
 * - `cardSelectAll`: o "Selecionar todas desta página" do cartão.
 *
 * Por coluna, `headerClassName` e `cellClassName` somam a `headerCell` e
 * `cell`; o slot `headerCell` troca o desenho de todo cabeçalho (o botão de
 * ordenar segue do kit). Subpeças por `slotProps` (`DataTableSlotProps`) e
 * eventos por linha por `rowProps`; as props nativas vão à raiz.
 *
 * As linhas de esqueleto da primeira carga não recebem `row` nem `cell`. Os
 * filtros seguem a chave `TableFilters` dos padrões, não uma parte daqui.
 *
 * @example
 * <DataTable items={orders} columns={orderColumns} />
 */
export function DataTable<R extends RowData>(allProps: DataTableProps<R>) {
  // O `R` da instância não cabe no `DataTableProps<never>` dos padrões (o slot
  // `headerCell` recebe a coluna): a mescla é pelo formato, sem o `R`.
  const props = useKitDefaults(
    "DataTable",
    allProps as unknown as DataTableProps<never>,
  ) as unknown as FlatDataTableProps<R>;
  const {
    mode = "client",
    items,
    columns,
    total,
    selection,
    emptyFiltered,
    errorMessage,
    filterFields,
    filterOptions,
    search,
    density,
    pageSizeOptions = defaultPageSizeOptions,
    stickyHeader = false,
    columnVisibility = false,
    renderExpanded,
    itemHref,
    rowClassName,
    rowProps,
    className,
    classNames,
    slots,
    slotProps,
    // Lidas de `props` abaixo; saem aqui para não chegar à raiz.
    query: _query,
    loading: _loading,
    empty: _empty,
    onItemClick: _onItemClick,
    state: _state,
    defaultState: _defaultState,
    onStateChange: _onStateChange,
    hiddenColumns: _hiddenColumns,
    defaultHiddenColumns: _defaultHiddenColumns,
    onHiddenColumnsChange: _onHiddenColumnsChange,
    getItemId: _getItemId,
    ...rest
  } = props;
  const cellDensity = useCellDensity(density);
  // Os dois abrem a linha: o link vence, para o destino continuar real.
  if (itemHref && props.onItemClick) {
    warnOnce(
      "DataTable: `itemHref` e `onItemClick` juntos; vale o `itemHref`. Use um só: `itemHref` para ir a outra página, `onItemClick` para abrir algo na mesma tela.",
    );
  }
  const onItemClick = itemHref ? undefined : props.onItemClick;
  if (itemHref) warnItemLinkColumn(columns);
  const { messages, icons, locale } = useKit();
  const isClient = mode === "client";
  const empty = props.empty ?? { title: messages.emptyTitle };
  const { query, getItemId } = useTableSource({
    items,
    query: props.query,
    loading: props.loading,
    getItemId: props.getItemId,
  });
  const loaded = query.status === "success";
  // O `filter` de cada campo vira o `filterBy` do motor; `keys` e `match` da
  // busca vão ao motor. Comparados por conteúdo: objeto novo a cada render
  // não refaz a lista.
  const filterBy = useShallowStable(filterByOf(filterFields));
  const searchOptions = useShallowStable(
    typeof search === "object" ? { keys: search.keys, match: search.match } : undefined,
  );
  // Uma camada de estado só: o motor guarda (ou recebe) o estado e devolve a
  // página. No cliente, ele ordena, filtra e pagina; no servidor, só guarda.
  // Sem `state`, a tabela começa na página 1, com a primeira opção de tamanho.
  // Na tabela, a coluna é o contrato: filtro (com aviso) e ordem sem coluna são ignorados.
  const collection = useCollectionCore(
    items,
    {
      fields: columns,
      filterBy,
      search: searchOptions,
      state: props.state,
      defaultState: { pageSize: pageSizeOptions[0], ...props.defaultState },
      onStateChange: props.onStateChange,
      manual: !isClient,
      total,
      name: "DataTable.state",
    },
    { unknownKeys: "ignore" },
  );
  const { state } = collection;
  const context = useMemo<QueryContext<R>>(
    () => ({ fields: columns, filterBy, search: searchOptions, locale }),
    [columns, filterBy, searchOptions, locale],
  );
  const model = useDataTableModel({
    mode,
    items,
    columns,
    collection,
    context,
    getItemId,
    selection,
  });
  const { table, changeState } = model;
  const filteredCount = collection.total;
  const pageCount = collection.pageCount;
  const { selectedIds } = model.selection;
  const clearSelection = () => model.selection.replace([]);
  // Fica aqui, acima do vazio e do erro: a escolha sobrevive a um filtro sem resultado.
  const { hidden: hiddenColumns, setHidden: setHiddenColumns } = useHiddenColumns({
    columns,
    hiddenColumns: props.hiddenColumns,
    defaultHiddenColumns: props.defaultHiddenColumns,
    onHiddenColumnsChange: props.onHiddenColumnsChange,
    opens: !!itemHref || !!onItemClick,
  });
  // Tamanho desconhecido falha explícito: o seletor não teria opção marcada.
  assertPageSizeOption(state.pageSize, pageSizeOptions);

  // O campo de busca vive entre os filtros, com a chave interna; no estado, o
  // texto vai a `state.search`.
  const setFilters = ({ [SEARCH_KEY]: text, ...filters }: Record<string, unknown>) =>
    changeState({
      ...state,
      page: 1,
      filters,
      // Sem o campo, a busca que veio de fora (URL) fica como está.
      search: !search ? state.search : typeof text === "string" && text !== "" ? text : undefined,
    });
  const searchField: FilterFieldConfig | undefined = search
    ? {
        type: "text",
        name: SEARCH_KEY,
        label: messages.search,
        placeholder: typeof search === "object" ? search.placeholder : undefined,
        prependIcon: icons.search,
        inline: true,
      }
    : undefined;
  // O `filter` das linhas não chega ao campo (no autocomplete, seria o das opções).
  const stripFields: FilterFieldConfig[] = [
    ...(searchField ? [searchField] : []),
    ...(filterFields ?? []).map(({ filter: _rows, ...field }) => field as FilterFieldConfig),
  ];
  const stripValues = searchField
    ? { ...state.filters, [SEARCH_KEY]: state.search }
    : state.filters;

  // Vazio, vazio por filtro ou erro sem itens: não há o que ordenar no cartão.
  const nothingShown =
    (loaded && filteredCount === 0) || (query.status === "error" && items.length === 0);
  const sortableColumns = nothingShown
    ? []
    : sortableOf(columns, mode, hiddenColumns, state.sort?.id);
  const textVars = tableTextVars({
    // A página mostrada: além do fim, a última, até o motor corrigir o estado.
    state: { ...state, page: collection.page },
    pageRowCount: collection.items.length,
    total: filteredCount,
    pageCount,
    selected: selectedIds.length,
  });
  const { summary, pageInfo } = tableTexts(slots, textVars, messages);
  const filtersActive = textVars.filters > 0;
  const emptyConfig = filtersActive
    ? withClearFilters(emptyFiltered, messages, icons.clearFilters, () =>
        changeState({ ...state, page: 1, filters: {}, search: undefined }),
      )
    : empty;
  const viewProps = {
    table,
    columns,
    summary,
    density: cellDensity,
    selection: model.selection,
    selectOnRowClick: selection?.selectOnRowClick ?? true,
    stickyHeader,
    columnVisibility,
    renderExpanded,
    onItemClick,
    itemHref,
    rowClassName,
    rowProps,
    headerCellSlot: slots?.headerCell,
    slotProps,
    hidden: hiddenColumns,
    onHiddenChange: setHiddenColumns,
    classNames,
  };
  // A faixa de lote é o sinal da seleção que persiste entre páginas: fica com a
  // tabela, com o esqueleto (no servidor, a página nova carregando) e com o
  // erro ou o vazio, desenhada fora do `QueryState`.
  const bulkBar = selection?.bulkActions && selectedIds.length > 0 && (
    <BulkBar
      count={selectedIds.length}
      actions={selection.bulkActions(selectedIds, { clear: clearSelection })}
      onClear={() => clearSelection()}
      className={classNames?.bulkBar}
      countClassName={classNames?.bulkCount}
      actionBar={slotProps?.bulkBar}
    />
  );
  // Primeira carga: a mesma tabela, com o cabeçalho real (e a ordenação) e as
  // larguras declaradas, sobre linhas de esqueleto na altura da densidade; no
  // contêiner estreito, as linhas viram cartões como os reais.
  const skeleton = (
    <TableView
      {...viewProps}
      refreshing={false}
      loadingRows={Math.min(state.pageSize, 8)}
      bulkBar={bulkBar}
    />
  );

  return (
    // Um grupo por tabela: os tooltips dos textos cortados dividem o atraso.
    <TruncatedTextGroup>
      <div
        {...rest}
        data-slot="data-table"
        className={cn("@container flex w-full min-w-0 flex-col gap-3", className)}
      >
        {stripFields.length > 0 && (
          <TableFilters
            {...mergeSlotProps<DataTableSlotProps["tableFilters"]>(
              filterOptions,
              slotProps?.tableFilters,
            )}
            fields={stripFields}
            values={stripValues}
            onChange={setFilters}
            // O vazio por filtro já traz "Limpar filtros"; um botão só.
            showClearAll={!(loaded && filtersActive && filteredCount === 0)}
          />
        )}

        {sortableColumns.length > 0 && (
          <CardSortSelect
            columns={sortableColumns}
            sort={state.sort}
            onSortChange={(sort) => changeState({ ...state, page: 1, sort })}
            className={classNames?.cardSort}
          />
        )}

        <QueryState
          {...slotProps?.queryState}
          // O "atualizando" da tabela é a barra sob o cabeçalho, sem linha extra que
          // empurra a lista; por isso o `isFetching` não chega ao `QueryState`.
          query={{ ...query, isFetching: false }}
          isEmpty={() => filteredCount === 0}
          empty={emptyConfig}
          errorMessage={slotProps?.queryState?.errorMessage ?? errorMessage}
          skeleton={slotProps?.queryState?.skeleton ?? skeleton}
        >
          {() => (
            <TableView
              {...viewProps}
              refreshing={query.isFetching ?? false}
              selectFiltered={model.selectFiltered}
              bulkBar={bulkBar}
              totalsItems={collection.filtered}
              pagination={
                <PageFooter
                  pageInfo={pageInfo}
                  page={collection.page}
                  pageCount={pageCount}
                  onPageChange={(page) => changeState({ ...state, page })}
                  pageSize={state.pageSize}
                  // Mais itens que a menor opção: só então trocar o tamanho muda algo.
                  pageSizeOptions={
                    filteredCount > Math.min(...pageSizeOptions) ? pageSizeOptions : []
                  }
                  onPageSizeChange={(pageSize) => changeState({ ...state, page: 1, pageSize })}
                  className={classNames?.footer}
                  pagination={slotProps?.pagination}
                />
              }
            />
          )}
        </QueryState>
        {nothingShown && bulkBar && (
          <StickyBottom bulkBar={bulkBar} className={classNames?.bottom} />
        )}
      </div>
    </TruncatedTextGroup>
  );
}

/**
 * As colunas do seletor de ordenação do cartão: as mesmas que ordenam pelo
 * cabeçalho no modo (`isColumnSortable`). A coluna escondida só fica enquanto
 * é a ordenação ativa (ver `columnVisibility`).
 */
function sortableOf<R>(
  columns: readonly ColumnConfig<R>[],
  mode: "client" | "server",
  hidden: ReadonlySet<string>,
  activeId: string | undefined,
): ColumnConfig<R>[] {
  return columns.filter(
    (column) =>
      column.type !== "actions" &&
      isColumnSortable(column, mode) &&
      (!hidden.has(column.id) || column.id === activeId),
  );
}

/** Os `filter` dos campos pela chave: o `filterBy` do motor. */
function filterByOf<R>(
  fields: readonly DataTableFilterField<R>[] | undefined,
): Record<string, (item: R, value: unknown) => boolean> | undefined {
  const own = (fields ?? []).flatMap((field) =>
    field.filter ? [[field.name, field.filter] as const] : [],
  );
  return own.length > 0 ? Object.fromEntries(own) : undefined;
}

/** O link do item mora na coluna do nome: ela precisa desenhar texto. */
function warnItemLinkColumn<R>(columns: readonly ColumnConfig<R>[]) {
  const column = nameColumnOf(columns);
  if (column && (column.type ?? "text") === "text" && !column.cell) return;
  warnOnce(
    "DataTable: `itemHref` precisa de uma coluna de nome de texto sem `cell` (a de `priority: 1` ou a primeira de texto): é nela que o link do item aparece. Sem ela, a linha não abre.",
  );
}

function assertPageSizeOption(pageSize: number, options: readonly number[]) {
  if (!options.includes(pageSize)) {
    throw new Error(
      `DataTable: o tamanho de página ${pageSize} não está nas opções (${options.join(", ")}).`,
    );
  }
}

/** O vazio por filtro (o da tela ou o do kit) sempre oferece "Limpar filtros". */
function withClearFilters(
  config: EmptyConfig | undefined,
  messages: KitMessages,
  icon: ReactNode,
  clear: () => void,
): EmptyConfig {
  return {
    ...(config ?? {
      title: messages.filteredEmptyTitle,
      description: messages.filteredEmptyDescription,
    }),
    action: {
      id: "clear-filters",
      label: messages.clearFilters,
      icon,
      onSelect: clear,
    },
  };
}
