import { useId, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

import { CellContent, type ColumnConfig } from "./columns";
import { alignClass, columnAlign } from "./column-rules";
import { ExpandCell, ExpandedRow, clickableRowClass, rowInteractionProps } from "./row-expansion";
import { RowRadio } from "./row-radio";
import { rowIdAttribute, type useRowFocus } from "./use-row-focus";
import type { DensityStep, KitDensity } from "../../../foundations/vocabulary";
import type { Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import type { DataTablePart } from "./data-table";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { Checkbox } from "../../../primitives/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../primitives/select";

/*
 * O cartão do celular é a mesma linha da tabela, rearrumada por container
 * query: abaixo de `@2xl` (672px do contêiner) o `<tr>` vira uma grade de duas
 * colunas — seleção e conteúdo — com as ações no canto. Não há segundo DOM de dados: a tabela
 * e o cartão são o mesmo `<tr>`, com as mesmas células, o mesmo foco e o mesmo
 * nome acessível. As classes ficam aqui para a regra do cartão ter um lugar só.
 */

/** A tabela inteira deixa de ser tabela visualmente abaixo de `@2xl`. */
export const cardTableClass = "@max-2xl:block";
export const cardHeadClass = "@max-2xl:hidden";
export const cardBodyClass = "@max-2xl:flex @max-2xl:flex-col @max-2xl:gap-2";

/**
 * O `<tr>` como cartão: fio de 1px, raio pequeno, grade seleção | conteúdo.
 * O menu de ações fica no canto, fora da grade: só a primeira linha do cartão
 * reserva espaço para ele (à direita e na altura), e as linhas de baixo usam a
 * largura toda (o rótulo de estado cabe sem corte, e nada fica sob o botão).
 */
export const cardRowClass =
  "@max-2xl:relative @max-2xl:grid @max-2xl:grid-cols-[auto_minmax(0,1fr)] @max-2xl:items-start @max-2xl:gap-x-3 @max-2xl:gap-y-1 @max-2xl:rounded-xl @max-2xl:border @max-2xl:border-border @max-2xl:bg-card @max-2xl:p-3";

export const cardSelectCellClass = "@max-2xl:col-start-1 @max-2xl:row-start-1 @max-2xl:p-0";
export const cardActionsCellClass =
  "@max-2xl:absolute @max-2xl:top-0 @max-2xl:right-0.5 @max-2xl:p-0";

// Classes completas para o Tailwind enxergar.
const cardWrapClass =
  "@max-2xl:[&_[data-slot=truncated-text]]:whitespace-normal @max-2xl:[&_[data-slot=truncated-text]]:break-words";

/**
 * Lugar de uma célula de dados no cartão. Prioridade 1 é o título (primeiro,
 * em peso); 2 aparece com o rótulo da coluna; 3 só na tabela. No cartão o
 * texto quebra em vez de truncar: no toque não há tooltip para ler o resto.
 * `reservesMenu` marca a primeira linha do cartão quando há menu de ações: ela
 * deixa a faixa da direita livre e tem a altura mínima para o botão de 44px
 * (que começa no topo do cartão) não cobrir a linha seguinte.
 */
export function cardDataCellClass<R>(column: ColumnConfig<R>, reservesMenu: boolean): string {
  const priority = column.priority ?? 3;
  if (priority === 3) return "@max-2xl:hidden";
  const menuSpace = reservesMenu ? " @max-2xl:min-h-7 @max-2xl:pr-10" : "";
  if (priority === 1) {
    return `@max-2xl:col-start-2 @max-2xl:-order-1 @max-2xl:p-0 @max-2xl:text-body @max-2xl:font-semibold ${cardWrapClass}${menuSpace}`;
  }
  return `@max-2xl:col-start-2 @max-2xl:flex @max-2xl:min-w-0 @max-2xl:items-baseline @max-2xl:gap-2 @max-2xl:p-0 ${cardWrapClass}${menuSpace}`;
}

/**
 * A coluna da primeira linha do cartão, que abre espaço para o menu de ações:
 * o título (prioridade 1, posto à frente) ou, sem título, a primeira célula
 * visível. Sem menu, nenhuma.
 */
export function cardMenuColumn<R>(
  columns: readonly ColumnConfig<R>[],
): ColumnConfig<R> | undefined {
  if (!columns.some((column) => column.type === "actions")) return undefined;
  return (
    columns.find((column) => column.priority === 1) ??
    columns.find((column) => column.type !== "actions" && column.priority === 2)
  );
}

/** Rótulo da coluna dentro do cartão (prioridade 2); na tabela larga, o cabeçalho cumpre o papel. */
export function CardLabel({ header }: { header: string }) {
  return (
    <span className="hidden shrink-0 text-meta text-muted-foreground @max-2xl:inline">
      {header}
    </span>
  );
}

const noSort = "none";

export interface CardSortSelectProps {
  columns: ReadonlyArray<{ id: string; header: string }>;
  sort?: { id: string; desc: boolean };
  onSortChange: (sort: { id: string; desc: boolean } | undefined) => void;
}

/** No cartão não há cabeçalho: a ordenação vai para um seletor acima da lista. */
export function CardSortSelect({ columns, sort, onSortChange }: CardSortSelectProps) {
  const { messages } = useKit();
  const items = [
    { value: noSort, label: messages.noSort },
    ...columns.flatMap((column) => [
      { value: `${column.id}:asc`, label: messages.sortAscending(column.header) },
      { value: `${column.id}:desc`, label: messages.sortDescending(column.header) },
    ]),
  ];
  const value = sort ? `${sort.id}:${sort.desc ? "desc" : "asc"}` : noSort;
  const labelId = useId();

  return (
    <div className="hidden items-center gap-2 @max-2xl:flex">
      <span id={labelId} className="shrink-0 text-ui text-muted-foreground">
        {messages.sortBy}
      </span>
      <Select
        items={items}
        value={value}
        onValueChange={(next) => {
          if (!next || next === noSort) return onSortChange(undefined);
          const raw = String(next);
          const cut = raw.lastIndexOf(":");
          onSortChange({ id: raw.slice(0, cut), desc: raw.slice(cut + 1) === "desc" });
        }}
      >
        <SelectTrigger aria-labelledby={labelId} className="h-11 min-w-0 flex-1 text-body">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} className="min-h-11">
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

/**
 * Respiro vertical das células na tabela larga, por densidade. A tabela não usa
 * a escala `row` do vocabulário: lá o `compact` é `py-1`, e aqui o `compact` é
 * a linha de antes da densidade existir (`py-2`). A célula de ações tem um
 * degrau a menos, porque o botão de 36px já dá altura à linha. No cartão
 * (abaixo de `@2xl`), as células zeram o recuo e a densidade não pesa. Cada
 * breakpoint repete o degrau com a variante dele (`md:`, `@kit-md:`): texto
 * inteiro no fonte, para o Tailwind gerar.
 */
const cellDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "py-(--density-cell-padding-y)",
      compact: "py-(--density-compact-cell-padding-y)",
      default: "py-(--density-default-cell-padding-y)",
      comfortable: "py-(--density-comfortable-cell-padding-y)",
    },
    sm: {
      inherit: "sm:py-(--density-cell-padding-y)",
      compact: "sm:py-(--density-compact-cell-padding-y)",
      default: "sm:py-(--density-default-cell-padding-y)",
      comfortable: "sm:py-(--density-comfortable-cell-padding-y)",
    },
    md: {
      inherit: "md:py-(--density-cell-padding-y)",
      compact: "md:py-(--density-compact-cell-padding-y)",
      default: "md:py-(--density-default-cell-padding-y)",
      comfortable: "md:py-(--density-comfortable-cell-padding-y)",
    },
    lg: {
      inherit: "lg:py-(--density-cell-padding-y)",
      compact: "lg:py-(--density-compact-cell-padding-y)",
      default: "lg:py-(--density-default-cell-padding-y)",
      comfortable: "lg:py-(--density-comfortable-cell-padding-y)",
    },
    xl: {
      inherit: "xl:py-(--density-cell-padding-y)",
      compact: "xl:py-(--density-compact-cell-padding-y)",
      default: "xl:py-(--density-default-cell-padding-y)",
      comfortable: "xl:py-(--density-comfortable-cell-padding-y)",
    },
  },
  container: {
    base: {
      inherit: "py-(--density-cell-padding-y)",
      compact: "py-(--density-compact-cell-padding-y)",
      default: "py-(--density-default-cell-padding-y)",
      comfortable: "py-(--density-comfortable-cell-padding-y)",
    },
    // O `sm` do contêiner (640px) começa antes do cartão acabar (`@2xl`,
    // 672px): sem o `@2xl:`, o recuo dele venceria o `@max-2xl:p-0` do
    // cartão, que sai antes no CSS.
    sm: {
      inherit: "@kit-sm:@2xl:py-(--density-cell-padding-y)",
      compact: "@kit-sm:@2xl:py-(--density-compact-cell-padding-y)",
      default: "@kit-sm:@2xl:py-(--density-default-cell-padding-y)",
      comfortable: "@kit-sm:@2xl:py-(--density-comfortable-cell-padding-y)",
    },
    md: {
      inherit: "@kit-md:py-(--density-cell-padding-y)",
      compact: "@kit-md:py-(--density-compact-cell-padding-y)",
      default: "@kit-md:py-(--density-default-cell-padding-y)",
      comfortable: "@kit-md:py-(--density-comfortable-cell-padding-y)",
    },
    lg: {
      inherit: "@kit-lg:py-(--density-cell-padding-y)",
      compact: "@kit-lg:py-(--density-compact-cell-padding-y)",
      default: "@kit-lg:py-(--density-default-cell-padding-y)",
      comfortable: "@kit-lg:py-(--density-comfortable-cell-padding-y)",
    },
    xl: {
      inherit: "@kit-xl:py-(--density-cell-padding-y)",
      compact: "@kit-xl:py-(--density-compact-cell-padding-y)",
      default: "@kit-xl:py-(--density-default-cell-padding-y)",
      comfortable: "@kit-xl:py-(--density-comfortable-cell-padding-y)",
    },
  },
};

const actionsCellDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "py-(--density-actions-padding-y)",
      compact: "py-(--density-compact-actions-padding-y)",
      default: "py-(--density-default-actions-padding-y)",
      comfortable: "py-(--density-comfortable-actions-padding-y)",
    },
    sm: {
      inherit: "sm:py-(--density-actions-padding-y)",
      compact: "sm:py-(--density-compact-actions-padding-y)",
      default: "sm:py-(--density-default-actions-padding-y)",
      comfortable: "sm:py-(--density-comfortable-actions-padding-y)",
    },
    md: {
      inherit: "md:py-(--density-actions-padding-y)",
      compact: "md:py-(--density-compact-actions-padding-y)",
      default: "md:py-(--density-default-actions-padding-y)",
      comfortable: "md:py-(--density-comfortable-actions-padding-y)",
    },
    lg: {
      inherit: "lg:py-(--density-actions-padding-y)",
      compact: "lg:py-(--density-compact-actions-padding-y)",
      default: "lg:py-(--density-default-actions-padding-y)",
      comfortable: "lg:py-(--density-comfortable-actions-padding-y)",
    },
    xl: {
      inherit: "xl:py-(--density-actions-padding-y)",
      compact: "xl:py-(--density-compact-actions-padding-y)",
      default: "xl:py-(--density-default-actions-padding-y)",
      comfortable: "xl:py-(--density-comfortable-actions-padding-y)",
    },
  },
  container: {
    base: {
      inherit: "py-(--density-actions-padding-y)",
      compact: "py-(--density-compact-actions-padding-y)",
      default: "py-(--density-default-actions-padding-y)",
      comfortable: "py-(--density-comfortable-actions-padding-y)",
    },
    sm: {
      inherit: "@kit-sm:@2xl:py-(--density-actions-padding-y)",
      compact: "@kit-sm:@2xl:py-(--density-compact-actions-padding-y)",
      default: "@kit-sm:@2xl:py-(--density-default-actions-padding-y)",
      comfortable: "@kit-sm:@2xl:py-(--density-comfortable-actions-padding-y)",
    },
    md: {
      inherit: "@kit-md:py-(--density-actions-padding-y)",
      compact: "@kit-md:py-(--density-compact-actions-padding-y)",
      default: "@kit-md:py-(--density-default-actions-padding-y)",
      comfortable: "@kit-md:py-(--density-comfortable-actions-padding-y)",
    },
    lg: {
      inherit: "@kit-lg:py-(--density-actions-padding-y)",
      compact: "@kit-lg:py-(--density-compact-actions-padding-y)",
      default: "@kit-lg:py-(--density-default-actions-padding-y)",
      comfortable: "@kit-lg:py-(--density-comfortable-actions-padding-y)",
    },
    xl: {
      inherit: "@kit-xl:py-(--density-actions-padding-y)",
      compact: "@kit-xl:py-(--density-compact-actions-padding-y)",
      default: "@kit-xl:py-(--density-default-actions-padding-y)",
      comfortable: "@kit-xl:py-(--density-comfortable-actions-padding-y)",
    },
  },
};

/** As classes de densidade das células, já resolvidas por breakpoint pela `DataTable`. */
export interface CellDensity {
  /** A célula de dados (e a de expandir e a de seleção). */
  cell: string;
  /** A célula de ações, um degrau abaixo. */
  actions: string;
}

/**
 * As classes de densidade das células para a `density` da tabela (valor
 * simples ou por breakpoint), pelo escopo e o breakpoint de celular em vigor.
 * Sem densidade, valem as variáveis da subárvore (`data-density` do ancestral).
 */
export function useCellDensity(density: Responsive<KitDensity> | undefined): CellDensity {
  const value = density ?? "inherit";
  const cell = useResponsiveClasses(value, cellDensityTables, "inherit", "DataTable.density");
  const actions = useResponsiveClasses(
    value,
    actionsCellDensityTables,
    "inherit",
    "DataTable.density",
  );
  return { cell, actions };
}

/**
 * A linha marcada. Múltipla (1A): o fundo do `tonal` da primária (o par do
 * Chip) e o fio de `--data-table-selected-rail` à esquerda, uma sombra por
 * dentro da célula da caixa na tabela (o `<tr>` de tabela colapsada não
 * desenha sombra de forma confiável) e a borda inicial no cartão. Única (1C):
 * contorno da primária; na tabela, um tom leve da primária; no cartão, a
 * elevação leve (o `<tr>` da tabela não desenha sombra). O cartão repete o
 * fundo com o prefixo `@max-2xl:` para vencer o `bg-card` dele.
 */
const selectedRowClass = {
  multiple:
    "data-selected:bg-primary/10 dark:data-selected:bg-primary/20 @max-2xl:data-selected:bg-primary/10 @max-2xl:dark:data-selected:bg-primary/20 @max-2xl:data-selected:border-s-(length:--data-table-selected-rail) @max-2xl:data-selected:border-s-primary",
  single:
    "data-selected:outline data-selected:-outline-offset-1 data-selected:outline-primary-outline data-selected:bg-primary/5 dark:data-selected:bg-primary/10 @max-2xl:data-selected:shadow-sm",
} as const;
const selectedRailCellClass =
  "shadow-[inset_var(--data-table-selected-rail)_0_0_0_var(--color-primary)] @max-2xl:shadow-none";

/**
 * A célula da seleção: a caixa (múltipla) ou o radio (única), fora do Tab
 * (pelo teclado, quem marca é a linha, com Espaço).
 */
function SelectionCell({
  mode,
  label,
  selected,
  locked,
  onToggle,
  className,
}: {
  mode: "single" | "multiple";
  label: string;
  selected: boolean;
  locked: boolean;
  onToggle: () => void;
  /** O respiro da densidade e a parte `cell`. */
  className?: string;
}) {
  const { messages } = useKit();
  return (
    <td
      data-row-click="ignore"
      className={cn(
        "w-10 px-3 align-middle",
        cardSelectCellClass,
        selected && mode === "multiple" && selectedRailCellClass,
        className,
      )}
    >
      {mode === "single" ? (
        <RowRadio checked={selected} label={label} onToggle={onToggle} disabled={locked} />
      ) : (
        <Checkbox
          aria-label={messages.selectRow(label)}
          tabIndex={-1}
          // No cartão (celular), a área de toque chega a 44px (16 + 2 × 14).
          className="@max-2xl:after:-inset-3.5"
          checked={selected}
          disabled={locked}
          onCheckedChange={onToggle}
        />
      )}
    </td>
  );
}

/**
 * O valor de uma célula de total (`footer` da coluna): numa coluna `number`, o
 * número sai no formato dela, como as células; o resto vai como está.
 */
function FooterValue<R>({ column, items }: { column: ColumnConfig<R>; items: readonly R[] }) {
  const { formatNumber } = useFormat();
  const value = column.footer?.(items);
  if (column.type === "number" && typeof value === "number") {
    const text = formatNumber(column.format ?? "integer", value, {
      fractionDigits: column.fractionDigits,
    });
    return <span className="whitespace-nowrap tabular-nums">{text}</span>;
  }
  return <>{value}</>;
}

/** Alguma coluna à vista tem `footer`: só então a tabela ganha a linha de total. */
export function hasTotals<R>(columns: readonly ColumnConfig<R>[]): boolean {
  return columns.some((column) => column.footer !== undefined);
}

/**
 * A linha de total (`<tfoot>`), com o `footer` de cada coluna: fio de 2px em
 * cima e semibold. A primeira coluna de dados leva o rótulo "Totais" (o
 * cabeçalho da linha para o leitor de tela). Abaixo de `@2xl`, o mesmo `<tr>`
 * vira o cartão "Totais" no fim da lista: o título e, em cada linha, o
 * `header` da coluna à esquerda e o total à direita; coluna sem `footer` some.
 */
export function TotalsRow<R>({
  columns,
  items,
  density,
  selectable,
  expandable,
  className,
}: {
  /** As colunas à vista. */
  columns: readonly ColumnConfig<R>[];
  /** O que o `footer` recebe: os filtrados (cliente) ou a página (servidor). */
  items: readonly R[];
  density: CellDensity;
  selectable: boolean;
  expandable: boolean;
  /** A parte `totals` da `DataTable`. */
  className?: string;
}) {
  const { messages } = useKit();
  const titleColumn = columns.find((column) => column.type !== "actions");
  return (
    <tfoot className="@max-2xl:mt-2 @max-2xl:block">
      <tr
        className={cn(
          "border-t-2 border-border font-semibold",
          // A mesma grade do cartão das linhas (`cardRowClass`): o conteúdo começa
          // na mesma coluna que o dos cartões de cima.
          "@max-2xl:grid @max-2xl:grid-cols-[auto_minmax(0,1fr)] @max-2xl:gap-x-3 @max-2xl:gap-y-1 @max-2xl:rounded-xl @max-2xl:border @max-2xl:border-border @max-2xl:bg-card @max-2xl:p-3",
          className,
        )}
      >
        {selectable && <td aria-hidden className="@max-2xl:hidden" />}
        {expandable && <td aria-hidden className="@max-2xl:hidden" />}
        {columns.map((column) => {
          const isTitle = column === titleColumn;
          const footer = column.footer !== undefined;
          const Cell = isTitle ? "th" : "td";
          return (
            <Cell
              key={column.id}
              scope={isTitle ? "row" : undefined}
              className={cn(
                // O `<th>` do rótulo centraliza por padrão: o início vem explícito.
                "px-3 text-start align-middle font-semibold",
                density.cell,
                alignClass[columnAlign(column)],
                "@max-2xl:col-start-2 @max-2xl:flex @max-2xl:flex-wrap @max-2xl:items-baseline @max-2xl:justify-between @max-2xl:gap-x-3 @max-2xl:p-0 @max-2xl:text-start",
                !footer && !isTitle && "@max-2xl:hidden",
              )}
            >
              {isTitle && (
                // Com total na mesma coluna, o rótulo só aparece no cartão (o leitor
                // de tela o ouve nos dois).
                <span
                  className={cn(
                    "@max-2xl:w-full @max-2xl:text-body",
                    footer && "sr-only @max-2xl:not-sr-only",
                  )}
                >
                  {messages.totals}
                </span>
              )}
              {footer && (
                <>
                  <span className="hidden text-meta font-normal text-muted-foreground @max-2xl:inline">
                    {column.header}
                  </span>
                  <FooterValue column={column} items={items} />
                </>
              )}
            </Cell>
          );
        })}
      </tr>
    </tfoot>
  );
}

/**
 * Uma linha da tabela; abaixo de `@2xl` do contêiner, o mesmo `<tr>` vira o cartão
 * (classes acima).
 */
export function RowCard<R>({
  row,
  columns,
  label,
  density,
  selectionMode,
  selected,
  locked = false,
  onToggleSelected,
  rowClassName,
  selecting,
  renderExpanded,
  expanded,
  onExpandedChange,
  onOpen,
  itemHref,
  nameColumnId,
  rowId,
  focus,
  clickHintId,
  hasActions,
  fixedLayout,
  classNames,
}: {
  row: R;
  columns: readonly ColumnConfig<R>[];
  label: string;
  density: CellDensity;
  /** Modo da seleção; `undefined` quando a tabela não tem seleção. */
  selectionMode?: "single" | "multiple";
  selected: boolean;
  /**
   * Linha que não se marca (`isSelectable`): caixa ou radio desabilitado, e o
   * clique e o Espaço não marcam (o clique abre, se houver `onOpen`).
   */
  locked?: boolean;
  onToggleSelected: () => void;
  /** O `rowClassName` da `DataTable` para este item, junto da parte `row`. */
  rowClassName?: string;
  /** O clique na linha marca em vez de abrir (ver `rowInteractionProps`). */
  selecting: boolean;
  /** Conteúdo da linha expandida; sem ele, a linha não expande. */
  renderExpanded?: (row: R) => ReactNode;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  /** Abrir a linha (`onItemClick` ou o link do item); ver `rowInteractionProps`. */
  onOpen?: (event: MouseEvent | KeyboardEvent) => void;
  /** O destino do item (`itemHref`), desenhado como link na célula do nome. */
  itemHref?: string;
  /** A coluna do nome (a que leva o link do item). */
  nameColumnId?: string;
  /** Id da linha (`data-row-id`), para as setas acharem a vizinha. */
  rowId: string;
  /** O foco itinerante das linhas (`useRowFocus`). */
  focus: Pick<ReturnType<typeof useRowFocus>, "tabIndexOf" | "onRowFocus" | "onRowKeyDown">;
  /** Id da pista de teclado da tabela (`RowClickHint`). */
  clickHintId?: string;
  /** A linha tem ao menos uma ação visível no menu (o → leva a ele). */
  hasActions: boolean;
  /** Tabela em layout fixo (`width` em toda coluna de dados): o texto usa a coluna inteira. */
  fixedLayout?: boolean;
  /** As partes `row`, `card`, `cell` e `expanded` da `DataTable`. */
  classNames?: ClassNames<DataTablePart>;
}) {
  const panelId = useId();
  const colSpan = columns.length + (selectionMode ? 1 : 0) + (renderExpanded ? 1 : 0);
  const menuColumn = cardMenuColumn(columns);
  const isExpanded = !!renderExpanded && expanded;
  const isSelected = !!selectionMode && selected;
  return (
    <>
      <tr
        {...{ [rowIdAttribute]: rowId }}
        aria-selected={selectionMode ? selected : undefined}
        data-selected={isSelected || undefined}
        data-expanded={isExpanded || undefined}
        {...rowInteractionProps({
          onOpen,
          onToggle: selectionMode && !locked ? onToggleSelected : undefined,
          // Travada, o clique na linha só abre.
          selecting: selecting && !locked,
          hintId: clickHintId,
          navigable: hasActions,
          tabIndex: focus.tabIndexOf(rowId),
          onFocus: () => focus.onRowFocus(rowId),
          onNavigate: (event) => focus.onRowKeyDown(event, rowId),
        })}
        className={cn(
          "border-b border-border last:border-b-0 @max-2xl:last:border-b hover:bg-muted/50",
          // Expandida, a linha e o conteúdo formam um bloco só: sem fio entre os
          // dois na tabela; no cartão, os cantos de baixo passam para o conteúdo.
          "data-expanded:border-b-0 @max-2xl:data-expanded:rounded-b-none @max-2xl:data-expanded:border-b-0",
          (onOpen || (selectionMode && !locked)) && clickableRowClass,
          hasActions && "focus-visible:focus-outline-inset",
          // A marcada vem antes de `row`: a classe `data-selected:` da instância vence a do
          // kit. O tingido do cartão vence o `@max-2xl:bg-card` de baixo pela ordem do CSS
          // (variantes diferentes, o merge mantém as duas).
          selectionMode && selectedRowClass[selectionMode],
          rowClassName,
          classNames?.row,
          // O cartão vem depois da linha: a classe `@max-2xl:` de `card` vence a do kit.
          cardRowClass,
          classNames?.card,
        )}
      >
        {selectionMode && (
          <SelectionCell
            mode={selectionMode}
            label={label}
            selected={selected}
            locked={locked}
            onToggle={onToggleSelected}
            className={cn(density.cell, classNames?.cell)}
          />
        )}
        {renderExpanded && (
          <ExpandCell
            label={label}
            expanded={isExpanded}
            panelId={panelId}
            onToggle={() => onExpandedChange(!isExpanded)}
            className={cn(density.cell, classNames?.cell)}
          />
        )}
        {columns.map((column) => (
          <td
            key={column.id}
            data-row-click={column.type === "actions" ? "ignore" : undefined}
            // A célula do nome leva o link do item: o clique na linha e o Enter o seguem.
            data-item-link={itemHref !== undefined && column.id === nameColumnId ? "" : undefined}
            className={cn(
              "px-3 align-middle",
              alignClass[columnAlign(column)],
              // O selo de estado não quebra: na tabela larga a coluna fica com o rótulo
              // inteiro e a tabela rola; no cartão, sem espaço ao lado do rótulo da
              // coluna, o selo desce inteiro para a linha de baixo.
              column.type === "status" && "whitespace-nowrap @max-2xl:flex-wrap",
              // Texto para em 13rem e corta com tooltip: sem teto, a coluna cresce até o
              // texto inteiro e empurra as outras para fora do quadro. No layout fixo a
              // coluna já tem largura: o texto usa a coluna inteira e corta só no fim dela.
              (column.type ?? "text") === "text" &&
                (fixedLayout
                  ? "[&_[data-slot=truncated-text]]:max-w-full"
                  : "[&_[data-slot=truncated-text]]:max-w-52 @max-2xl:[&_[data-slot=truncated-text]]:max-w-none"),
              column.type === "actions"
                ? cn("w-12", density.actions, cardActionsCellClass)
                : cn(density.cell, cardDataCellClass(column, column === menuColumn)),
              classNames?.cell,
            )}
          >
            {(column.priority ?? 3) === 2 && column.type !== "actions" && (
              <CardLabel header={column.header} />
            )}
            <CellContent
              column={column}
              row={row}
              rowLabel={label}
              itemHref={column.id === nameColumnId ? itemHref : undefined}
            />
          </td>
        ))}
      </tr>
      {isExpanded && (
        <ExpandedRow panelId={panelId} colSpan={colSpan} className={classNames?.expanded}>
          {renderExpanded(row)}
        </ExpandedRow>
      )}
    </>
  );
}
