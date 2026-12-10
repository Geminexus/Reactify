import { useId, type ReactNode } from "react";

import { ActionBar } from "../../actions/action-bar/action-bar";
import type { ActionConfig } from "../../actions/action-menu/action-menu";
import { Button } from "../../actions/button/button";
import { ColumnHeaderText, columnText, type ColumnConfig } from "./columns";
import type { DataTableHeaderCellVars, DataTableSlotProps } from "./data-table-types";
import { Tooltip } from "../../overlay/tooltip/tooltip";
import { hasContent, mergeSlotProps, renderSlot, type Slot } from "../../../lib/customization";
import { alignClass, columnAlign } from "./column-rules";
import { Pagination } from "../../navigation/pagination/pagination";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { KitIcon } from "../../../lib/kit-icon";
import { useOptionalTheme } from "../../../lib/theme";
import { labelFamilyClass } from "../../../lib/role-family";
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
 * pares de contraste que esse tema já tem, e os botões de sempre. Fica presa
 * à base da tela enquanto a tabela passa dela, 12px acima do rodapé fixo (o
 * grupo do `TableView`); no fim da tabela, volta ao fluxo, entre as linhas e
 * o rodapé. Entra sem empurrar as linhas e sem cobrir a paginação, com sombra
 * para se soltar da página. No cartão (abaixo de `@2xl`), em que o rodapé não
 * prende, ela mesma prende 12px acima da base (e da `mobileNav`).
 */
export function BulkBar({
  count,
  actions,
  onClear,
  className,
  countClassName,
  actionBar,
}: {
  count: number;
  actions: ActionConfig[];
  onClear: () => void;
  /** A parte `bulkBar` da `DataTable`. */
  className?: string;
  /** A parte `bulkCount` (a contagem). */
  countClassName?: string;
  /** O `slotProps.bulkBar` (a `ActionBar` das ações). */
  actionBar?: Partial<DataTableSlotProps["bulkBar"]>;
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
        "@max-2xl:sticky @max-2xl:bottom-[calc(var(--shell-sticky-bottom,0px)+--spacing(3))] @max-2xl:z-10",
        className,
      )}
    >
      <p
        data-slot="data-table-bulk-count"
        // Alvo do foco quando o "Selecionar os N" some (ver `SelectFilteredButton`).
        tabIndex={-1}
        className={cn(
          "rounded-xs text-ui font-medium tabular-nums outline-none focus-visible:focus-outline",
          countClassName,
        )}
        aria-live="polite"
      >
        {messages.selectedCount(count)}
      </p>
      {/* No contêiner estreito (toque), o alvo chega a 44px. */}
      <Button
        variant="text"
        color="neutral"
        size="sm"
        className="@max-2xl:min-h-11"
        onClick={onClear}
      >
        {icons.clear}
        {messages.clearSelection}
      </Button>
      {/* Base de 12rem: sem espaço ao lado da contagem (celular), as ações descem
          para a linha de baixo em vez de espremer e encavalar os botões. */}
      <div className="ml-auto min-w-0 flex-1 basis-48">
        {/* As ações do lote ficam à vista: descem de linha em vez de recolher. */}
        <ActionBar {...actionBar} actions={actions} overflowBelow={false} />
      </div>
    </div>
  );
}

/**
 * Rodapé fixo e faixa de lote num grupo só, preso à base da tela (acima da
 * `mobileNav`): a faixa fica 12px acima do rodapé e o vão deixa ver as
 * linhas. No cartão (abaixo de `@2xl`) o rodapé não prende (disputaria a base
 * com a `mobileNav`): o grupo some do layout (`contents`) e só a faixa prende.
 */
export function StickyBottom({
  bulkBar,
  footer,
  className,
}: {
  bulkBar?: ReactNode;
  footer?: ReactNode;
  /** A parte `bottom` da `DataTable`. */
  className?: string;
}) {
  // A primeira carga não tem rodapé nem faixa: sem grupo vazio.
  if (!bulkBar && !footer) return null;
  return (
    <div
      data-slot="data-table-bottom"
      className={cn(
        "sticky bottom-[var(--shell-sticky-bottom,0px)] z-10 flex flex-col gap-3 @max-2xl:contents",
        className,
      )}
    >
      {bulkBar}
      {footer}
    </div>
  );
}

/**
 * O "Selecionar os N" ao lado do resumo (`strategy: "filtered"`): botão com
 * cara de link, que some quando todos os filtrados estão marcados. O número
 * sai do `formatCount` do locale ("Selecionar os 1.340"). Ao marcar, o foco
 * vai à contagem da faixa de lote, e não cai no `body` com o botão sumindo.
 */
export function SelectFilteredButton({ count, select }: { count: number; select: () => void }) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  return (
    <Button
      variant="text"
      color="primary"
      size="sm"
      className="px-2 tabular-nums @max-2xl:min-h-11"
      onClick={(event) => {
        // O botão some ao marcar: o foco passa antes à contagem da faixa de lote
        // (já na tela, com a página marcada), que anuncia o novo total.
        event.currentTarget
          .closest<HTMLElement>('[data-slot="data-table"]')
          ?.querySelector<HTMLElement>('[data-slot="data-table-bulk-count"]')
          ?.focus();
        select();
      }}
    >
      {messages.selectAllFiltered(formatCount(count))}
    </Button>
  );
}

/**
 * O `<thead>` como barra do cartão: uma linha que quebra, com a caixa de
 * "marcar a página" e os botões de ordenar; a célula que não ordena some
 * (`cardHeadCellClass`). Sem nada a mostrar ali, a barra some inteira.
 */
export function cardHeadClass(hasBar: boolean): string {
  return hasBar
    ? "@max-2xl:mb-2 @max-2xl:block @max-2xl:[&>tr]:flex @max-2xl:[&>tr]:flex-wrap @max-2xl:[&>tr]:items-center @max-2xl:[&>tr]:gap-x-2 @max-2xl:[&>tr]:gap-y-1 @max-2xl:[&>tr]:border-b-0"
    : "@max-2xl:hidden";
}

/** A célula do cabeçalho na barra do cartão: só a que ordena ou marca a página aparece. */
export function cardHeadCellClass(inBar: boolean): string {
  return inBar ? "@max-2xl:flex @max-2xl:h-auto @max-2xl:w-auto @max-2xl:p-0" : "@max-2xl:hidden";
}

/** A coluna tem ajuda (`hint`) a mostrar. */
export function hasHint<R>(column: ColumnConfig<R>): boolean {
  return hasContent(column.hint);
}

/**
 * A ajuda da coluna (`hint`): o "?" ao lado do cabeçalho, com o texto num
 * tooltip que abre no mouse, no foco e no toque. Parte `hint`.
 */
export function ColumnHint<R>({
  column,
  className,
  inCard = false,
}: {
  column: ColumnConfig<R>;
  className?: string;
  /**
   * No cartão: o "?" se repete em cada cartão, então fica fora do Tab e do
   * leitor de tela (a linha é a parada) e o texto vai junto do rótulo, num
   * `sr-only`. O toque e o mouse seguem abrindo a dica.
   */
  inCard?: boolean;
}) {
  const { messages } = useKit();
  if (!hasHint(column)) return null;
  const button = (
    <Tooltip content={column.hint} openOnClick>
      <button
        type="button"
        data-slot="data-table-hint"
        aria-label={inCard ? undefined : messages.columnHint(columnText(column))}
        aria-hidden={inCard || undefined}
        tabIndex={inCard ? -1 : undefined}
        // Fora do clique da linha e do cartão; alvo de 44px no toque.
        data-row-click="ignore"
        className={cn(
          "relative inline-flex size-5 shrink-0 items-center self-center justify-center rounded-full align-middle font-normal text-muted-foreground normal-case outline-none hover:text-foreground focus-visible:focus-outline after:absolute after:-inset-3 sm:after:-inset-1 [&_svg]:size-3.5",
          className,
        )}
      >
        <KitIcon name="hint" />
      </button>
    </Tooltip>
  );
  if (!inCard) return button;
  return (
    <>
      {button}
      <span className="sr-only">{column.hint}</span>
    </>
  );
}

/**
 * Uma célula do cabeçalho. No cartão (abaixo de `@2xl`), a mesma célula fica
 * na barra acima da lista quando ordena (`cardHeadCellClass`), com alvo de
 * 44px; a que não ordena some. A primeira que ordena leva o "Ordenar por"
 * (`sortLabel`), por `::before`, só no cartão.
 */
export function HeaderCell<R>({
  column,
  canSort,
  sorted,
  onToggleSort,
  sortLabel,
  card = false,
  className,
  hintClassName,
  slot,
}: {
  column: ColumnConfig<R>;
  canSort: boolean;
  sorted: false | "asc" | "desc";
  onToggleSort?: (event: unknown) => void;
  /** O "Ordenar por" do cartão, na primeira coluna que ordena. */
  sortLabel?: string;
  /** Modo cartão: a célula é parte da barra, não cabeçalho de coluna (ver `TableHead`). */
  card?: boolean;
  /** A parte `headerCell` da `DataTable`. */
  className?: string;
  /** A parte `hint`. */
  hintClassName?: string;
  /** O slot `headerCell` da `DataTable`. */
  slot?: Slot<DataTableHeaderCellVars>;
}) {
  const { messages } = useKit();
  // O texto da coluna também avisa em dev quando o `header` em nó não tem `textValue`.
  const text = columnText(column);
  const sortIcon =
    sorted === "asc" ? "sortAscending" : sorted === "desc" ? "sortDescending" : "sortable";
  const ariaSort = sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined;
  const label = <ColumnHeaderText column={column} />;
  // O slot troca o conteúdo; o botão de ordenar, o indicador e a ajuda seguem do kit.
  const content = renderSlot(slot, { column, children: label, sorted }, () => label);
  // Depois do botão de ordenar, o "?" pula a margem negativa dele (`-mx-3`):
  // fica 4px fora da área do hover, longe do ícone de ordem.
  const withHint = (node: ReactNode) =>
    hasHint(column) ? (
      <span className="inline-flex items-center gap-1">
        {node}
        <ColumnHint
          column={column}
          className={cn(canSort && column.type !== "actions" && "ms-3", hintClassName)}
        />
      </span>
    ) : (
      node
    );
  const inBar = canSort && column.type !== "actions";
  // No cartão, sem `aria-sort` (a barra não é cabeçalho de coluna), a ordem atual
  // vai no fim do nome do botão ("Cliente, crescente"). Na tabela larga o sufixo
  // fica fora da árvore (`display: none`): quem diz a ordem é o `aria-sort`.
  const sortedSuffix =
    sorted === "asc"
      ? messages.sortedAscending
      : sorted === "desc"
        ? messages.sortedDescending
        : undefined;
  return (
    <th
      scope={card ? undefined : "col"}
      role={card ? "none" : undefined}
      aria-sort={card ? undefined : ariaSort}
      data-sort-label={inBar ? sortLabel : undefined}
      className={cn(
        tableHeaderCellClass,
        alignClass[columnAlign(column)],
        column.type === "actions" && "w-12",
        cardHeadCellClass(inBar),
        inBar &&
          sortLabel !== undefined &&
          "@max-2xl:items-center @max-2xl:gap-2 @max-2xl:text-ui @max-2xl:normal-case @max-2xl:before:content-[attr(data-sort-label)]",
        className,
        column.headerClassName,
      )}
    >
      {column.type === "actions" ? (
        <span className="sr-only">{text}</span>
      ) : canSort ? (
        withHint(
          <Button
            variant="text"
            color="neutral"
            size="sm"
            // A mesma tinta apagada dos cabeçalhos fixos; o ícone diz que ordena.
            className={cn(
              "-mx-3 text-label text-muted-foreground hover:not-data-disabled:text-foreground",
              // A família do token do `label` no lugar do `font-sans` do `Button`.
              labelFamilyClass,
              // Na barra do cartão: um botão com fio (o do botão secundário), sem o
              // recuo da coluna, no papel `ui` em vez da caixa alta do cabeçalho, e
              // com alvo de 44px. A coluna ordenada fica no fundo de destaque neutro.
              "@max-2xl:mx-0 @max-2xl:min-h-11 @max-2xl:border @max-2xl:border-input @max-2xl:px-3 @max-2xl:text-ui @max-2xl:font-medium @max-2xl:tracking-normal @max-2xl:normal-case",
              sorted && "@max-2xl:bg-accent @max-2xl:text-foreground",
            )}
            onClick={onToggleSort}
          >
            {content}
            {sortedSuffix && (
              // Só para o leitor de tela, no cartão (`display: none` na tabela larga). O
              // `sr-only` põe um espaço antes da vírgula no nome ("Total , crescente"),
              // mas não some do VoiceOver nem abre outro vão no flex do botão.
              <span className="sr-only hidden @max-2xl:inline">, {sortedSuffix}</span>
            )}
            <KitIcon name={sortIcon} className={cn("[&_svg]:size-3.5!", !sorted && "opacity-50")} />
          </Button>,
        )
      ) : (
        withHint(content)
      )}
    </th>
  );
}

/**
 * Rodapé fixo da tabela, numa linha: o seletor de itens por página, o
 * intervalo ("1–20 de 134") e a paginação à direita (abaixo de `@2xl` pode
 * quebrar em duas). Fica preso à base da tela enquanto a tabela passa
 * dela (tabela longa), pelo grupo que o `TableView` monta com a faixa de
 * lote; o fundo cobre as linhas que rolam por baixo. No cartão (abaixo de
 * `@2xl`, 672px do contêiner) não fica preso: no celular ele disputaria a
 * base da tela com a barra de navegação e cobriria os cartões.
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
  pagination,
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
  /** O `slotProps.pagination`. */
  pagination?: Partial<DataTableSlotProps["pagination"]>;
}) {
  const { messages } = useKit();
  const labelId = useId();
  return (
    <div
      data-slot="data-table-footer"
      className={cn(
        // O grupo do `TableView` prende o rodapé acima da `mobileNav` quando o
        // documento rola (`--shell-sticky-bottom` do `AppShell`).
        "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border bg-surface py-2",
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
      {/* O invólucro parte da largura do conteúdo (fica na linha do intervalo
          quando cabe), cresce até o fim da linha e encolhe abaixo do conteúdo
          (`min-w-0`): a `nav` mede o espaço que sobra e, se a janela de números
          não cabe, a Pagination cai no resumo. A paginação fica à direita. */}
      <div className="ml-auto flex min-w-0 grow items-center">
        <Pagination
          {...mergeSlotProps<DataTableSlotProps["pagination"]>(
            { className: "justify-end" },
            pagination,
          )}
          page={page}
          pageCount={pageCount}
          onPageChange={onPageChange}
        />
      </div>
    </div>
  );
}

/** Cabeçalho da coluna do botão de expandir: sem rótulo à vista, com nome para leitor de tela. */
export function ExpandHeader({ className }: { className?: string }) {
  const { messages } = useKit();
  return (
    <th scope="col" className={cn("w-10 px-3", cardHeadCellClass(false), className)}>
      <span className="sr-only">{messages.rowDetailsShort}</span>
    </th>
  );
}

/** Cabeçalho da coluna do radio (seleção única): sem rótulo à vista, com nome para leitor de tela. */
export function SelectionHeader({ className }: { className?: string }) {
  const { messages } = useKit();
  return (
    <th scope="col" className={cn("w-10 px-3", cardHeadCellClass(false), className)}>
      <span className="sr-only">{messages.selectionColumn}</span>
    </th>
  );
}

/**
 * O "marcar a página": uma caixa só, no cabeçalho. O texto do rótulo é
 * `sr-only` na tabela e aparece no cartão, onde a célula vai à barra acima da
 * lista, alinhada às caixas dos cartões (fio de 1px + recuo de 12px) e com
 * alvo de 44px. Marcada a página, o "Selecionar os N" (`strategy: "filtered"`)
 * aparece no resumo. O `labelClassName` é a parte `cardSelectAll`.
 */
export function SelectAllHeader({
  className,
  labelClassName,
  card = false,
  ...props
}: {
  checked: boolean;
  indeterminate: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Primeira carga, sem linhas a marcar. */
  disabled?: boolean;
  /** Modo cartão: a célula é parte da barra, não cabeçalho de coluna. */
  card?: boolean;
  /** A parte `headerCell`. */
  className?: string;
  /** A parte `cardSelectAll` (o `<label>`). */
  labelClassName?: string;
}) {
  const { messages } = useKit();
  return (
    <th
      scope={card ? undefined : "col"}
      role={card ? "none" : undefined}
      className={cn("w-10 px-3", cardHeadCellClass(true), className)}
    >
      <label
        data-slot="data-table-card-select-all"
        className={cn(
          "inline-flex items-center align-middle",
          // Desabilitada (a primeira carga), sem o cursor de clique.
          !props.disabled && "cursor-pointer",
          "@max-2xl:min-h-11 @max-2xl:gap-3 @max-2xl:ps-3.25 @max-2xl:pe-2 @max-2xl:text-ui @max-2xl:font-normal @max-2xl:text-foreground",
          labelClassName,
        )}
      >
        <Checkbox {...props} />
        <span className="sr-only @max-2xl:not-sr-only">{messages.selectAllOnPage}</span>
      </label>
    </th>
  );
}
