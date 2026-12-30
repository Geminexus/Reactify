import { Suspense, type ReactNode, type RefObject } from "react";
import type { RowData } from "@tanstack/react-table";

import { cardBelowAttribute, type CardBelow } from "./card-below";
import type { DataTableModel } from "./use-data-table-model";
import { TableView, type TableViewProps } from "./table-view";
import type { FilterFieldConfig } from "../table-filters";
import { LazyTableFilters } from "./lazy-table-filters";
import { QueryState, type EmptyConfig } from "../../feedback/query-state/query-state";
import type { DataStateInput } from "../../../lib/data-state";
import { cn } from "../../../lib/utils";
import type { ClassNames, SlotProps } from "../../../lib/customization";
import { BulkBar, PageFooter, StickyBottom } from "./table-parts";
import { TruncatedTextGroup } from "../../content/truncated-text/truncated-text";
import type { CollectionResult } from "../../../lib/use-collection";
import { ListEnd, ListStart, type useListEnd } from "../list/list-end";
import type { DataTableSelection, DataTableSlotProps, DataTableSlots } from "./data-table-types";
import type { DataTablePart, DataTableRootProps } from "./data-table";

// O desenho da `DataTable` a partir do estado já resolvido: a faixa de
// filtros, o `QueryState` com a tabela (ou o esqueleto, o vazio e o erro), a
// faixa de lote e a paginação. Uso interno da `DataTable`.

// Leva o topo da tabela à vista quando ele ficou acima da área visível.
function scrollTableIntoView(root: HTMLElement | null) {
  if (root && root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start" });
}

// A `ref` da raiz: a do app e a interna, no mesmo nó.
function mergeRootRef(
  outer: DataTableRootProps<unknown>["ref"],
  inner: { current: HTMLDivElement | null },
) {
  return (node: HTMLDivElement | null) => {
    inner.current = node;
    if (typeof outer === "function") outer(node);
    else if (outer) outer.current = node;
  };
}

interface DataTableLayoutProps<R extends RowData> {
  /** As props nativas da raiz. */
  rest: DataTableRootProps<R>;
  rootRef: RefObject<HTMLDivElement | null>;
  className: string | undefined;
  classNames: ClassNames<DataTablePart> | undefined;
  slots: DataTableSlots | undefined;
  slotProps: SlotProps<DataTableSlotProps> | undefined;
  cardBelow: CardBelow;
  tableFiltersProps: DataTableSlotProps["tableFilters"] | undefined;
  /** A faixa de filtros (`filterStripOf`). */
  strip: {
    fields: FilterFieldConfig[];
    values: Record<string, unknown>;
    onChange: (values: Record<string, unknown>) => void;
  };
  query: DataStateInput<readonly R[]>;
  empty: EmptyConfig;
  emptyFiltered: EmptyConfig | undefined;
  filtersActive: boolean;
  errorMessage: string | undefined;
  /** O que a tabela com dado e a da primeira carga dividem. */
  viewProps: Omit<TableViewProps<R>, "refreshing">;
  /** As linhas do esqueleto da primeira carga. */
  loadingRows: number;
  /** Vazio, vazio por filtro ou erro sem itens: sem tabela na tela. */
  nothingShown: boolean;
  bulkActions: DataTableSelection<R>["bulkActions"];
  model: DataTableModel<R>;
  collection: CollectionResult<R>;
  end: ReturnType<typeof useListEnd>;
  paginate: boolean;
  pageInfo: ReactNode;
  pageSizeOptions: readonly number[];
  scrollToTopOnPageChange: boolean | undefined;
}

export function DataTableLayout<R extends RowData>({
  rest,
  rootRef,
  className,
  classNames,
  slots,
  slotProps,
  cardBelow,
  tableFiltersProps,
  strip,
  query,
  empty,
  emptyFiltered,
  filtersActive,
  errorMessage,
  viewProps,
  loadingRows,
  nothingShown,
  bulkActions,
  model,
  collection,
  end,
  paginate,
  pageInfo,
  pageSizeOptions,
  scrollToTopOnPageChange,
}: DataTableLayoutProps<R>) {
  const { state } = collection;
  const { changeState } = model;
  const filteredCount = collection.total;
  const pageCount = collection.pageCount;
  const { selectedIds } = model.selection;
  const clearSelection = () => model.selection.replace([]);
  const loaded = query.status === "success";
  const clearFilters = () => changeState({ ...state, page: 1, filters: {}, search: undefined });
  // A faixa de lote é o sinal da seleção que persiste entre páginas: fica com a
  // tabela, com o esqueleto (no servidor, a página nova carregando) e com o
  // erro ou o vazio, desenhada fora do `QueryState`.
  const bulkBar = bulkActions && selectedIds.length > 0 && (
    <BulkBar
      count={selectedIds.length}
      actions={bulkActions(selectedIds, { clear: clearSelection })}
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
    <TableView {...viewProps} refreshing={false} loadingRows={loadingRows} bulkBar={bulkBar} />
  );

  return (
    // Um grupo por tabela: os tooltips dos textos cortados dividem o atraso.
    <TruncatedTextGroup>
      <div
        {...rest}
        ref={mergeRootRef(rest.ref, rootRef)}
        data-slot="data-table"
        data-card-below={cardBelowAttribute(cardBelow)}
        className={cn("@container flex w-full min-w-0 flex-col gap-3", className)}
      >
        {strip.fields.length > 0 && (
          <Suspense fallback={null}>
            <LazyTableFilters
              {...tableFiltersProps}
              fields={strip.fields}
              values={strip.values}
              onChange={strip.onChange}
              // O vazio por filtro já traz "Limpar filtros"; um botão só.
              showClearAll={!(loaded && filtersActive && filteredCount === 0)}
            />
          </Suspense>
        )}

        <QueryState
          {...slotProps?.queryState}
          // O "atualizando" da tabela é a barra sob o cabeçalho, sem linha extra que
          // empurra a lista; por isso o `isFetching` não chega ao `QueryState`.
          query={{ ...query, isFetching: false }}
          isEmpty={() => filteredCount === 0}
          empty={empty}
          // O vazio por filtro é o do `QueryState`: o mesmo texto e o mesmo
          // "Limpar filtros" (contorno neutro) em toda peça de dados.
          filtered={filtersActive}
          emptyFiltered={emptyFiltered}
          onClearFilters={clearFilters}
          errorMessage={errorMessage}
          skeleton={slotProps?.queryState?.skeleton ?? skeleton}
        >
          {() => (
            <TableView
              {...viewProps}
              // A parte de uma borda carregando não é "Atualizando".
              refreshing={(query.isFetching ?? false) && !end.loadingMore && !end.loadingPrevious}
              selectFiltered={model.selectFiltered}
              bulkBar={bulkBar}
              totalsItems={collection.filtered}
              listProps={end.paged || end.twoWay ? end.listProps : undefined}
              before={<ListStart end={end} layout="simple" />}
              after={
                <ListEnd
                  end={end}
                  layout="simple"
                  gridClassName={undefined}
                  className={classNames?.end}
                  slot={slots?.end}
                  slotProps={slotProps?.end}
                />
              }
              pagination={
                paginate && (
                  <PageFooter
                    pageInfo={pageInfo}
                    page={collection.page}
                    pageCount={pageCount}
                    onPageChange={(page) => {
                      changeState({ ...state, page });
                      if (scrollToTopOnPageChange) scrollTableIntoView(rootRef.current);
                    }}
                    pageSize={state.pageSize}
                    // Mais de uma opção e mais itens que a menor: só então
                    // trocar o tamanho muda algo.
                    pageSizeOptions={
                      pageSizeOptions.length > 1 && filteredCount > Math.min(...pageSizeOptions)
                        ? pageSizeOptions
                        : []
                    }
                    onPageSizeChange={(pageSize) => changeState({ ...state, page: 1, pageSize })}
                    className={classNames?.footer}
                    pagination={slotProps?.pagination}
                  />
                )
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
