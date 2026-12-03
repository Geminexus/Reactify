import { useState, type ReactNode } from "react";
import type { RowData } from "@tanstack/react-table";

import type { ActionConfig } from "../../actions/action-menu/action-menu";
import type { ColumnConfig } from "./columns";
import { useDataTableModel } from "./use-data-table-model";
import { CardSortSelect } from "./row-card";
import { TableView } from "./table-view";
import { TableFilters, isEmptyFilter, type FilterFieldConfig } from "../table-filters";
import type { KitDensity } from "../../../foundations/vocabulary";
import { QueryState, type EmptyConfig } from "../../feedback/query-state/query-state";
import type { DataState } from "../../../lib/data-state";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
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
   * Liga a seleção; as ações em lote recebem os ids marcados (só de linhas que
   * estão em `rows`). Trocar de página, ordem ou filtro desmarca tudo.
   */
  selection?: {
    bulkActions: (ids: string[], helpers: BulkActionHelpers) => ActionConfig[];
  };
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
   * link, caixa de seleção ou outro controle dentro dela. Pelo teclado, a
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
}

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
 * - `summary`: a faixa do topo, com o total e o menu "Colunas";
 * - `bulkBar`: a faixa das ações em lote (com linhas marcadas);
 * - `table`: o `<table>`;
 * - `headerCell`: cada célula do cabeçalho, inclusive a da seleção e a do
 *   expandir;
 * - `row`: cada linha de dados (o `<tr>`), na tabela e no cartão;
 * - `cell`: cada célula das linhas de dados;
 * - `card`: o mesmo `<tr>` de `row`, no modo cartão (abaixo de `@2xl` do
 *   contêiner). As classes do kit ali têm o prefixo `@max-2xl:`; a classe
 *   que deve valer só no cartão leva o mesmo prefixo, e o merge só resolve o
 *   conflito dentro da mesma variante (`@max-2xl:bg-muted` vence o
 *   `@max-2xl:bg-card` do kit; `bg-muted` sem prefixo, não);
 * - `expanded`: o painel da linha expandida;
 * - `footer`: o rodapé (total, itens por página e paginação).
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
    density = "default",
    pageSizeOptions = defaultPageSizeOptions,
    stickyHeader = false,
    columnVisibility = false,
    renderExpanded,
    onRowClick,
    className,
    classNames,
  } = useKitDefaults("DataTable", allProps);
  const { messages, icons } = useKit();
  const isClient = mode === "client";
  const loaded = query.status === "success";
  const { table, changeState, selectedIds, clearSelection, filteredCount, pageCount, outOfRange } =
    useDataTableModel({
      mode,
      rows,
      columns,
      state,
      onStateChange,
      total,
      getRowId,
      selectable: !!selection,
      loaded,
    });
  // Fica aqui, acima do vazio e do erro: a escolha sobrevive a um filtro sem resultado.
  const [hiddenColumns, setHiddenColumns] = useState<ReadonlySet<string>>(new Set());
  // Tamanho desconhecido falha explícito: o seletor não teria opção marcada.
  if (!pageSizeOptions.includes(state.pageSize)) {
    throw new Error(
      `DataTable: o tamanho de página ${state.pageSize} não está nas opções (${pageSizeOptions.join(", ")}).`,
    );
  }

  const filtersActive = Object.values(state.filters).some((value) => !isEmptyFilter(value));
  const setFilters = (next: Record<string, unknown>) =>
    changeState({ ...state, page: 1, filters: next });

  const emptyConfig = filtersActive
    ? withClearFilters(emptyFiltered, messages, icons.clearFilters, () => setFilters({}))
    : empty;

  // A coluna escondida só fica no seletor enquanto é a ordenação ativa (ver `columnVisibility`).
  const sortableColumns = isClient
    ? columns.filter(
        (column) =>
          column.sortable && (!hiddenColumns.has(column.id) || column.id === state.sort?.id),
      )
    : [];
  const firstIndex = (state.page - 1) * state.pageSize;
  const pageRowCount = table.getRowModel().rows.length;
  // "1–10 de 40": no topo e no rodapé, para o total ficar à vista nas duas pontas.
  const range = messages.pageRange(firstIndex + 1, firstIndex + pageRowCount, filteredCount);
  const viewProps = {
    table,
    columns,
    getRowId,
    range,
    density,
    selectable: !!selection,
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
            fields={filters}
            values={state.filters}
            onChange={setFilters}
            // O vazio por filtro já traz "Limpar filtros"; um botão só.
            showClearAll={!(loaded && filtersActive && filteredCount === 0)}
          />
        )}

        {selection && selectedIds.length > 0 && (
          <BulkBar
            count={selectedIds.length}
            actions={selection.bulkActions(selectedIds, { clear: clearSelection })}
            onClear={() => clearSelection()}
            className={classNames?.bulkBar}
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
              skeleton
            ) : (
              <TableView
                {...viewProps}
                refreshing={query.isFetching}
                footer={
                  <PageFooter
                    range={range}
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
      </div>
    </TruncatedTextGroup>
  );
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
