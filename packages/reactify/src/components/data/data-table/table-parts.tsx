import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, XIcon } from "lucide-react";

import { ActionBar } from "../../actions/action-bar/action-bar";
import type { ActionConfig } from "../../actions/action-menu/action-menu";
import { Button } from "../../actions/button/button";
import type { ColumnConfig } from "./columns";
import { Skeleton } from "../../feedback/skeleton/skeleton";
import { Pagination } from "../../navigation/pagination/pagination";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Checkbox } from "../../../primitives/checkbox";

// Peças de apresentação da `DataTable` (cabeçalho, faixa de lote, rodapé,
// esqueleto). Uso interno da tabela.

/** Esqueleto em forma de tabela: primeira carga e troca de página fora do intervalo. */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  const { messages } = useKit();
  return (
    <div role="status" aria-label={messages.loading} className="flex flex-col gap-3 py-2">
      <Skeleton className="h-4 w-1/3" />
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} className="h-9 w-full" />
      ))}
    </div>
  );
}

/** Faixa que aparece com linhas marcadas: quantas, limpar, e as ações em lote. */
export function BulkBar({
  count,
  actions,
  onClear,
}: {
  count: number;
  actions: ActionConfig[];
  onClear: () => void;
}) {
  const { messages } = useKit();
  return (
    <div
      role="region"
      aria-label={messages.bulkActions}
      className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted px-3 py-2"
    >
      <p className="text-ui font-medium tabular-nums" aria-live="polite">
        {messages.selectedCount(count)}
      </p>
      <Button variant="text" color="neutral" size="sm" onClick={onClear}>
        <XIcon aria-hidden />
        {messages.clearSelection}
      </Button>
      <div className="ml-auto min-w-0 flex-1">
        <ActionBar actions={actions} />
      </div>
    </div>
  );
}

export function HeaderCell<R>({
  column,
  canSort,
  sorted,
  onToggleSort,
}: {
  column: ColumnConfig<R>;
  canSort: boolean;
  sorted: false | "asc" | "desc";
  onToggleSort?: (event: unknown) => void;
}) {
  const SortIcon =
    sorted === "asc" ? ArrowUpIcon : sorted === "desc" ? ArrowDownIcon : ArrowUpDownIcon;
  const ariaSort = sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined;
  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={cn(
        "h-10 px-3 text-left text-meta font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase",
        column.type === "number" && "text-right",
        column.type === "actions" && "w-12",
      )}
    >
      {column.type === "actions" ? (
        <span className="sr-only">{column.header}</span>
      ) : canSort ? (
        <Button
          variant="text"
          color="neutral"
          size="sm"
          // A mesma tinta apagada dos cabeçalhos fixos; o ícone diz que ordena.
          className="-mx-3 text-meta font-semibold tracking-wide text-muted-foreground uppercase hover:not-data-disabled:text-foreground"
          onClick={onToggleSort}
        >
          {column.header}
          <SortIcon aria-hidden className={cn("size-3.5", !sorted && "opacity-50")} />
        </Button>
      ) : (
        column.header
      )}
    </th>
  );
}

/** "1–20 de 134" e a paginação. */
export function PageFooter({
  from,
  to,
  total,
  page,
  pageCount,
  onPageChange,
}: {
  from: number;
  to: number;
  total: number;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  const { messages } = useKit();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-meta text-muted-foreground tabular-nums">
        {messages.pageRange(from, to, total)}
      </p>
      <Pagination page={page} pageCount={pageCount} onPageChange={onPageChange} />
    </div>
  );
}

/** Marca ou desmarca as linhas da página atual. */
export function SelectAllHeader(props: {
  checked: boolean;
  indeterminate: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const { messages } = useKit();
  return (
    <th scope="col" className="w-10 px-3">
      <Checkbox aria-label={messages.selectAllOnPage} {...props} />
    </th>
  );
}
