import { useState, type ReactNode } from "react";
import type { RowData } from "@tanstack/react-table";
import type { FieldValues } from "react-hook-form";

import type { ActionConfig } from "../../actions/action-menu/action-menu";
import type { ColumnConfig } from "./columns";
import { useDataTableModel } from "./use-data-table-model";
import { CardSortSelect } from "./row-card";
import { TableView } from "./table-view";
import { TableFilters, type FilterFieldConfig, type TableFiltersProps } from "../table-filters";
import type { KitDensity } from "../../../foundations/vocabulary";
import { QueryState, type EmptyConfig } from "../../feedback/query-state/query-state";
import { LoadingRegion } from "../../feedback/skeleton/loading-region";
import type { DataState } from "../../../lib/data-state";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { tableTextVars, tableTexts, type TableTextSlots, type TableTextVars } from "./table-texts";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { BulkBar, PageFooter } from "./table-parts";
import { TruncatedTextGroup } from "../../content/truncated-text/truncated-text";

/** Estado de uma tabela; é o que o app consumidor liga à URL, se quiser. */
export interface TableState {
  /** Página atual, a partir de 1. */
  page: number;
  pageSize: number;
  sort?: { id: string; desc: boolean };
  /** Filtros pela chave; no modo cliente, a chave é o `id` da coluna que filtra. */
  filters: Record<string, unknown>;
}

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
 * `client`, os marcados que estão em `rows` e passam nos filtros (inclusive
 * filtro trocado por fora, pela URL ou pelo voltar); no `server`, os
 * marcados, mesmo de outras páginas, e filtro trocado por fora também esvazia
 * a seleção (controlada: o kit chama `onSelectedChange([])`). No `server` a
 * tabela não sabe que uma linha foi apagada: a ação que apaga chama `helpers.clear()`.
 *
 * Na linha: com alguma linha marcada (ou sem `onRowClick`), clicar nela marca
 * ou desmarca; sem nenhuma marcada, o clique abre (`onRowClick`).
 * Pelo teclado, a linha focada marca ou desmarca com Espaço e abre com Enter.
 * Toda linha vira parada de Tab (a linha e a caixa, ou o radio: duas por
 * linha), e cada `<tr>` tem `aria-selected`. A linha marcada no `multiple`
 * ganha o fundo do `tonal` da primária e um fio à esquerda
 * (`--data-table-selected-rail`, 3px); no `single`, contorno da primária e
 * elevação leve. A barra de lote é uma ilha do tema oposto.
 */
export type DataTableSelection = SelectionIds & {
  /**
   * Com linha marcada, ou sem `onRowClick`, clicar na linha marca ou desmarca
   * em vez de chamar o `onRowClick` (padrão `true`). `false` deixa o clique
   * sempre abrir (sem `onRowClick`, o clique não faz nada); o Espaço continua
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

interface DataTableBaseProps<R> {
  /** Linhas: a lista inteira no modo `client`, só a página no modo `server`. */
  rows: R[];
  /**
   * Colunas por configuração (`text`, `status`, `date`, `number`, `actions`
   * ou `custom`), com `priority` para o cartão do celular: 1 é o título, 2
   * aparece com rótulo e 3 some.
   */
  columns: ColumnConfig<R>[];
  /**
   * Página, tamanho da página, ordenação e filtros (controlado). É o que o
   * app liga à URL.
   */
  state: TableState;
  /** Recebe o estado novo a cada troca de página, tamanho, ordem ou filtro. */
  onStateChange: (state: TableState) => void;
  /** Id estável da linha: chave do React e valor da seleção. */
  getRowId: (row: R) => string;
  /**
   * Liga a seleção, única (`mode: "single"`) ou múltipla (o padrão, com
   * `bulkActions`). Persiste entre páginas e ordens; trocar o filtro poda (ver
   * `DataTableSelection`).
   */
  selection?: DataTableSelection;
  /** Estado da busca das linhas (carregando, erro, atualizando). */
  query: Omit<DataState<unknown>, "data">;
  /** Lista vazia sem filtro: o que falta e a ação que resolve. */
  empty: EmptyConfig;
  /** Lista vazia por causa dos filtros; ganha sempre "Limpar filtros". */
  emptyFiltered?: EmptyConfig;
  /**
   * Campos de filtro, num cartão próprio acima da tabela (com a tabela dentro
   * de um `Card`, uma faixa com fio embaixo, sem outro quadro); o `name` de
   * cada campo é a chave em `state.filters`.
   */
  filters?: FilterFieldConfig[];
  /**
   * Painel e grade dos filtros (`collapse`, `fieldColumns`, `slots` do
   * `TableFilters`). As classes dos filtros seguem a chave `TableFilters` dos
   * padrões.
   */
  filterOptions?: Pick<TableFiltersProps<FieldValues>, "collapse" | "fieldColumns" | "slots">;
  /**
   * Respiro vertical das linhas na tabela larga. `compact` é o mais justo;
   * `default`, o padrão, tem mais ar. No cartão do celular não muda nada.
   */
  density?: KitDensity;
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
   * (padrão `70dvh`; troque pelo `className`, como
   * `[--data-table-max-height:32rem]`) e o cabeçalho fica no topo, com o
   * fundo do contêiner. No cartão do celular não muda nada.
   */
  stickyHeader?: boolean;
  /**
   * Menu "Colunas" para mostrar e esconder colunas de dados (as de ações e a
   * seleção ficam sempre). A escolha é estado local da tabela, fora da URL.
   * Coluna escondida sai do seletor de ordenação do cartão, mas a ordenação
   * ativa por ela continua valendo (e segue no seletor enquanto for a ativa):
   * esconder uma coluna muda o que se vê, não a ordem das linhas. O filtro
   * por ela também continua.
   */
  columnVisibility?: boolean;
  /**
   * Conteúdo da linha expandida. Liga o botão de expandir em cada linha
   * (`aria-expanded`); o conteúdo abre logo abaixo da linha, na largura da
   * tabela, ou no pé do cartão no celular.
   */
  renderExpanded?: (row: R) => ReactNode;
  /**
   * Clique na linha (no celular, no cartão inteiro). Não dispara em botão,
   * link, caixa de seleção ou outro controle dentro dela, nem quando há
   * linha marcada (o clique marca; ver `DataTableSelection`). Pelo teclado, a
   * linha recebe foco (Tab) e abre com Enter.
   */
  onRowClick?: (row: R) => void;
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
  slots?: TableTextSlots;
}

export type { TableTextVars };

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
  "footer",
] as const;
export type DataTablePart = (typeof dataTableParts)[number];

/** Opções padrão do seletor de itens por página. */
export const defaultPageSizeOptions: readonly number[] = [10, 25, 50, 100];

/**
 * `client`: a lista inteira chega em `rows` e a tabela ordena, filtra e pagina
 * em memória. `server`: `rows` é a página já filtrada pelo servidor, `total`
 * (obrigatório) dá o número de páginas e a ordenação fica desligada.
 */
export type DataTableProps<R> = DataTableBaseProps<R> &
  (
    | {
        /** `client`: a tabela ordena, filtra e pagina em memória. */
        mode: "client";
        total?: undefined;
      }
    | {
        /**
         * `server`: a página vem pronta do backend, `total` dá a quantidade
         * de páginas e a ordenação pelo cabeçalho fica desligada.
         */
        mode: "server";
        /** Total de linhas no servidor. */
        total: number;
      }
  );

/**
 * Tabela de dados sobre `@tanstack/react-table`, por configuração de colunas.
 * Cobre a primeira carga (a mesma tabela, com o cabeçalho real e a ordenação
 * sobre linhas de esqueleto; com `width` em toda coluna, sem salto quando as
 * linhas chegam), o "atualizando" (barra sob o cabeçalho, com as linhas à
 * vista e sem pular), o vazio, o vazio por filtro, o erro e a página fora do
 * intervalo.
 * Abaixo de `@2xl` do contêiner (672px), cada linha vira cartão (ver
 * `row-card.tsx`), e o esqueleto também.
 *
 * `density` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `DataTable`, ou a `global`). Não segue o `data-density` do ancestral: sem
 * prop nem padrão, fica em `default`. Na mesma chave, `className` e
 * `classNames` somam às da instância.
 *
 * Partes (`dataTableParts`), com a raiz no `className`:
 * - `summary`: a faixa do topo, com o resumo (o slot `summary`) à esquerda e o
 *   menu "Colunas" à direita;
 * - `bulkBar`: a faixa das ações em lote (com linhas marcadas);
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
 * - `footer`: o rodapé, numa linha: itens por página, o intervalo (slot
 *   `pageInfo`) e a paginação à direita (abaixo de `@2xl` pode quebrar).
 *
 * As linhas de esqueleto da primeira carga não recebem `row` nem `cell`. Os
 * filtros seguem a chave `TableFilters` dos padrões, não uma parte daqui.
 */
export function DataTable<R extends RowData>(allProps: DataTableProps<R>) {
  const {
    mode,
    rows,
    columns,
    state,
    onStateChange,
    total,
    getRowId,
    selection,
    query,
    empty,
    emptyFiltered,
    filters,
    filterOptions,
    density = "default",
    pageSizeOptions = defaultPageSizeOptions,
    stickyHeader = false,
    columnVisibility = false,
    renderExpanded,
    onRowClick,
    className,
    classNames,
    slots,
  } = useKitDefaults("DataTable", allProps);
  const { messages, icons } = useKit();
  const isClient = mode === "client";
  const loaded = query.status === "success";
  const model = useDataTableModel({
    mode,
    rows,
    columns,
    state,
    onStateChange,
    total,
    getRowId,
    selection,
    loaded,
  });
  const { table, changeState, filteredCount, pageCount, outOfRange } = model;
  const { selectedIds } = model.selection;
  const clearSelection = () => model.selection.replace([]);
  // Fica aqui, acima do vazio e do erro: a escolha sobrevive a um filtro sem resultado.
  const [hiddenColumns, setHiddenColumns] = useState<ReadonlySet<string>>(new Set());
  // Tamanho desconhecido falha explícito: o seletor não teria opção marcada.
  assertPageSizeOption(state.pageSize, pageSizeOptions);

  const setFilters = (next: Record<string, unknown>) =>
    changeState({ ...state, page: 1, filters: next });

  const sortableColumns = isClient ? sortableOf(columns, hiddenColumns, state.sort?.id) : [];
  const textVars = tableTextVars({
    state,
    pageRowCount: table.getRowModel().rows.length,
    total: filteredCount,
    pageCount,
    selected: selectedIds.length,
  });
  const { summary, pageInfo } = tableTexts(slots, textVars, messages);
  const filtersActive = textVars.filters > 0;
  const emptyConfig = filtersActive
    ? withClearFilters(emptyFiltered, messages, icons.clearFilters, () => setFilters({}))
    : empty;
  const viewProps = {
    table,
    columns,
    getRowId,
    summary,
    density,
    selection: model.selection,
    selectOnRowClick: selection?.selectOnRowClick ?? true,
    stickyHeader,
    columnVisibility,
    renderExpanded,
    onRowClick,
    hidden: hiddenColumns,
    onHiddenChange: setHiddenColumns,
    classNames,
  };
  // Primeira carga: a mesma tabela, com o cabeçalho real (e a ordenação) e as
  // larguras declaradas, sobre linhas de esqueleto na altura da densidade; no
  // contêiner estreito, as linhas viram cartões como os reais.
  const skeleton = (
    <TableView {...viewProps} refreshing={false} loadingRows={Math.min(state.pageSize, 8)} />
  );

  return (
    // Um grupo por tabela: os tooltips dos textos cortados dividem o atraso.
    <TruncatedTextGroup>
      <div
        data-slot="data-table"
        className={cn("@container flex w-full min-w-0 flex-col gap-3", className)}
      >
        {filters && filters.length > 0 && (
          <TableFilters
            {...filterOptions}
            fields={filters}
            values={state.filters}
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
          />
        )}

        <QueryState
          // O "atualizando" da tabela é a barra sob o cabeçalho, sem linha extra que
          // empurra a lista; por isso o `isFetching` não chega ao `QueryState`.
          query={{
            ...query,
            isFetching: false,
            data: query.status === "error" && rows.length === 0 ? undefined : rows,
          }}
          isEmpty={() => filteredCount === 0}
          empty={emptyConfig}
          skeleton={skeleton}
        >
          {() =>
            outOfRange ? (
              <LoadingRegion hideContent={false}>{skeleton}</LoadingRegion>
            ) : (
              <TableView
                {...viewProps}
                refreshing={query.isFetching}
                footer={
                  <PageFooter
                    pageInfo={pageInfo}
                    page={state.page}
                    pageCount={pageCount}
                    onPageChange={(page) => changeState({ ...state, page })}
                    pageSize={state.pageSize}
                    // Mais itens que a menor opção: só então trocar o tamanho muda algo.
                    pageSizeOptions={
                      filteredCount > Math.min(...pageSizeOptions) ? pageSizeOptions : []
                    }
                    onPageSizeChange={(pageSize) => changeState({ ...state, page: 1, pageSize })}
                    className={classNames?.footer}
                  />
                }
              />
            )
          }
        </QueryState>
        {/* Abaixo da tabela, no fluxo: aparecer não empurra as linhas nem cobre o rodapé. */}
        {selection?.bulkActions && selectedIds.length > 0 && (
          <BulkBar
            count={selectedIds.length}
            actions={selection.bulkActions(selectedIds, { clear: clearSelection })}
            onClear={() => clearSelection()}
            className={classNames?.bulkBar}
          />
        )}
      </div>
    </TruncatedTextGroup>
  );
}

/**
 * As colunas do seletor de ordenação do cartão. A coluna escondida só fica
 * enquanto é a ordenação ativa (ver `columnVisibility`).
 */
function sortableOf<R>(
  columns: ColumnConfig<R>[],
  hidden: ReadonlySet<string>,
  activeId: string | undefined,
): ColumnConfig<R>[] {
  return columns.filter(
    (column) => column.sortable && (!hidden.has(column.id) || column.id === activeId),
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
