import { useId, type ReactNode } from "react";

import { ActionBar } from "../../actions/action-bar/action-bar";
import type { ActionConfig } from "../../actions/action-menu/action-menu";
import { Button } from "../../actions/button/button";
import type { ColumnConfig } from "./columns";
import { alignClass, columnAlign } from "./column-rules";
import { Pagination } from "../../navigation/pagination/pagination";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import { useOptionalTheme } from "../../../lib/theme";
import { tableHeaderCellClass } from "../../../lib/table-header";
import { cn } from "../../../lib/utils";
import { Checkbox } from "../../../primitives/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../primitives/select";

// Peças de apresentação da `DataTable` (cabeçalho, faixa de lote, rodapé).
// Uso interno da tabela.

/**
 * Faixa que aparece com linhas marcadas: quantas, limpar, e as ações em lote.
 * É uma ilha do tema oposto (escura no claro, clara no escuro; escura sem
 * `KitProvider` de tema): `bg-background` e `text-foreground` da ilha, com os
 * pares de contraste que esse tema já tem, e os botões de sempre. Fica no
 * fluxo, logo abaixo da tabela (e do rodapé): entra sem empurrar as linhas e
 * sem cobrir a paginação, com sombra para se soltar da página.
 */
export function BulkBar({
  count,
  actions,
  onClear,
  className,
}: {
  count: number;
  actions: ActionConfig[];
  onClear: () => void;
  /** A parte `bulkBar` da `DataTable`. */
  className?: string;
}) {
  const { messages, icons } = useKit();
  const island = useOptionalTheme()?.resolvedTheme === "dark" ? "light" : "dark";
  return (
    <div
      role="region"
      aria-label={messages.bulkActions}
      className={cn(
        island,
        "flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-foreground shadow-md motion-rise-in",
        className,
      )}
    >
      <p className="text-ui font-medium tabular-nums" aria-live="polite">
        {messages.selectedCount(count)}
      </p>
      <Button variant="text" color="neutral" size="sm" onClick={onClear}>
        {icons.clear}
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
  className,
}: {
  column: ColumnConfig<R>;
  canSort: boolean;
  sorted: false | "asc" | "desc";
  onToggleSort?: (event: unknown) => void;
  /** A parte `headerCell` da `DataTable`. */
  className?: string;
}) {
  const sortIcon =
    sorted === "asc" ? "sortAscending" : sorted === "desc" ? "sortDescending" : "sortable";
  const ariaSort = sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined;
  return (
    <th
      scope="col"
      aria-sort={ariaSort}
      className={cn(
        tableHeaderCellClass,
        alignClass[columnAlign(column)],
        column.type === "actions" && "w-12",
        className,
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
          <KitIcon name={sortIcon} className={cn("[&_svg]:size-3.5!", !sorted && "opacity-50")} />
        </Button>
      ) : (
        column.header
      )}
    </th>
  );
}

/**
 * Rodapé fixo da tabela, numa linha: o seletor de itens por página, o
 * intervalo ("1–20 de 134") e a paginação à direita (abaixo de `@2xl` pode
 * quebrar em duas). Fica preso à base da tela enquanto a tabela passa
 * dela (tabela longa); o fundo cobre as linhas que rolam por baixo. No cartão
 * (abaixo de `@2xl`, 672px do contêiner) não fica preso: no celular ele
 * disputaria a base da tela com a barra de navegação e cobriria os cartões.
 */
export function PageFooter({
  pageInfo,
  page,
  pageCount,
  onPageChange,
  pageSize,
  pageSizeOptions,
  onPageSizeChange,
  className,
}: {
  /** O intervalo ("1–10 de 40"; o slot `pageInfo` da `DataTable`). */
  pageInfo: ReactNode;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  pageSize: number;
  /** Vazio esconde o seletor (poucas linhas: trocar o tamanho não muda nada). */
  pageSizeOptions: readonly number[];
  onPageSizeChange: (pageSize: number) => void;
  /** A parte `footer` da `DataTable`. */
  className?: string;
}) {
  const { messages } = useKit();
  const labelId = useId();
  return (
    <div
      data-slot="data-table-footer"
      className={cn(
        // Acima da `mobileNav` quando o documento rola (`--shell-sticky-bottom`
        // do `AppShell`); `0px` quando o `main` rola ou fora do shell.
        "sticky bottom-[var(--shell-sticky-bottom,0px)] z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border bg-surface py-2 @max-2xl:static",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {pageSizeOptions.length > 0 && (
          <div className="flex items-center gap-2">
            <span id={labelId} className="text-meta text-muted-foreground">
              {messages.rowsPerPage}
            </span>
            <Select
              items={pageSizeOptions.map((option) => ({ value: option, label: String(option) }))}
              value={pageSize}
              onValueChange={(next) => {
                if (typeof next === "number") onPageSizeChange(next);
              }}
            >
              <SelectTrigger aria-labelledby={labelId} className="tabular-nums @max-2xl:min-h-11">
                <SelectValue />
              </SelectTrigger>
              {/* Abre alinhado à borda inicial do gatilho, que é mais estreito que a lista. */}
              <SelectContent align="start">
                {pageSizeOptions.map((option) => (
                  <SelectItem
                    key={option}
                    value={option}
                    className="tabular-nums @max-2xl:min-h-11"
                  >
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        <div className="text-meta text-muted-foreground tabular-nums">{pageInfo}</div>
      </div>
      {/* A `nav` da paginação ocupa a largura toda; o invólucro a deixa do
          tamanho do conteúdo, na mesma linha do intervalo quando cabe. */}
      <div className="ml-auto flex items-center">
        <Pagination page={page} pageCount={pageCount} onPageChange={onPageChange} />
      </div>
    </div>
  );
}

/** Cabeçalho da coluna do botão de expandir: sem rótulo à vista, com nome para leitor de tela. */
export function ExpandHeader({ className }: { className?: string }) {
  const { messages } = useKit();
  return (
    <th scope="col" className={cn("w-10 px-3", className)}>
      <span className="sr-only">{messages.rowDetailsShort}</span>
    </th>
  );
}

/** Cabeçalho da coluna do radio (seleção única): sem rótulo à vista, com nome para leitor de tela. */
export function SelectionHeader({ className }: { className?: string }) {
  const { messages } = useKit();
  return (
    <th scope="col" className={cn("w-10 px-3", className)}>
      <span className="sr-only">{messages.selectionColumn}</span>
    </th>
  );
}

/** Marca ou desmarca as linhas da página atual. */
export function SelectAllHeader({
  className,
  ...props
}: {
  checked: boolean;
  indeterminate: boolean;
  onCheckedChange: (checked: boolean) => void;
  className?: string;
}) {
  const { messages } = useKit();
  return (
    <th scope="col" className={cn("w-10 px-3", className)}>
      <Checkbox aria-label={messages.selectAllOnPage} {...props} />
    </th>
  );
}
