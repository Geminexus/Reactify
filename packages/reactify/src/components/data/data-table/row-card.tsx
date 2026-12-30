import { useId, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

import {
  CellContent,
  columnCellClass,
  columnText,
  numberColumnOptions,
  type ColumnConfig,
} from "./columns";
import { ColumnHint, hasHint } from "./table-parts";
import { alignClass, columnAlign } from "./column-rules";
import {
  ExpandCell,
  ExpandedRow,
  clickableRowClass,
  rowDividerClass,
  rowInteractionProps,
} from "./row-expansion";
import { LazySelectionInput } from "./lazy-table-parts";
import type { CellDensity } from "./cell-density";
import { rowIdAttribute, type useRowFocus } from "./use-row-focus";
import { cn } from "../../../lib/utils";
import type { ClassNames, ItemDomProps, SlotProps } from "../../../lib/customization";
import { mergeItemProps } from "../../../lib/item-props";
import type { DataTablePart } from "./data-table";
import type { DataTableSlotProps } from "./data-table-types";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import {
  hasBox,
  contentWidth,
  useElementMeasure,
  type ElementTarget,
} from "../../../lib/resize-store";
import {
  containerBreakpointPx,
  kitBreakpoints,
  type KitBreakpoint,
} from "../../../lib/breakpoints";
import type { CardBelow } from "./card-below";

/*
 * O cartão do celular é a mesma linha da tabela, rearrumada por container
 * query: abaixo do `cardBelow` (a largura da própria tabela; padrão `md`) o
 * `<tr>` vira uma grade de duas colunas — seleção e conteúdo — com as ações
 * no canto. Não há segundo DOM de dados: a tabela e o cartão são o mesmo
 * `<tr>`, com as mesmas células, o mesmo foco e o mesmo nome acessível. O
 * cabeçalho também é um só: no cartão, o `<thead>` vira a barra acima da
 * lista ("marcar a página" e os botões de ordenar). As classes ficam aqui
 * para a regra do cartão ter um lugar só.
 *
 * A variante `table-card:` (`foundations/breakpoints.css`) é o modo cartão:
 * vale abaixo do `--container-kit-<bp>` do `data-card-below` do ancestral
 * mais próximo. O JS (`useCardLayout`) mede o mesmo `--container-kit-<bp>`:
 * o app que troca a escala no `@theme static` move os dois juntos.
 */

/** A tabela inteira deixa de ser tabela visualmente no modo cartão. */
export const cardTableClass = "table-card:block";

// Uma medida por breakpoint, estável: sem caixa (jsdom, servidor, antes de
// medir), `false`, a semântica da tabela larga.
const measureCard = Object.fromEntries(
  kitBreakpoints.map((breakpoint) => [
    breakpoint,
    (element: Element, entry?: ResizeObserverEntry) =>
      hasBox(element, entry) && contentWidth(element, entry) < containerBreakpointPx(breakpoint),
  ]),
) as Record<KitBreakpoint, (element: Element, entry?: ResizeObserverEntry) => boolean>;
const neverCard = () => false;

/**
 * Se a tabela está no modo cartão, medido no elemento que ocupa a largura do
 * contêiner (o mesmo corte do `table-card:` do CSS). O CSS troca o desenho; isto
 * troca só o que o CSS não alcança: a semântica do cabeçalho, que no cartão é a
 * barra de ordem e não nomeia as células (o rótulo delas é o `::before`).
 */
export function useCardLayout(target: ElementTarget, cardBelow: CardBelow): boolean {
  return useElementMeasure(
    target,
    cardBelow === false ? neverCard : measureCard[cardBelow],
    false,
    [cardBelow],
  );
}
export const cardBodyClass = "table-card:flex table-card:flex-col table-card:gap-2";

/**
 * O rótulo da coluna no cartão, sem nó próprio: o `<td>` leva o texto do
 * cabeçalho em `data-label`, e o pseudo-elemento `::before` o desenha só no
 * cartão (o texto gerado entra no nome acessível, como entraria um `span`).
 * Fixa peso e estilo próprios: a tipografia do `cellClassName`, que vale na
 * célula inteira, não chega ao rótulo, a não ser pela mesma variante
 * (`table-card:before:text-primary`, no `cellClassName` ou no `classNames.cell`).
 */
export const cardLabelClass =
  "table-card:before:shrink-0 table-card:before:text-meta table-card:before:font-normal table-card:before:text-muted-foreground table-card:before:not-italic table-card:before:normal-case table-card:before:no-underline table-card:before:content-[attr(data-label)]";

/**
 * O `<tr>` como cartão: fio de 1px, raio pequeno, grade seleção | conteúdo.
 * O menu de ações fica no canto, fora da grade: só a primeira linha do cartão
 * reserva espaço para ele (à direita e na altura), e as linhas de baixo usam a
 * largura toda (o rótulo de estado cabe sem corte, e nada fica sob o botão).
 */
export const cardRowClass =
  "table-card:relative table-card:grid table-card:grid-cols-[auto_minmax(0,1fr)] table-card:items-start table-card:gap-x-3 table-card:gap-y-1 table-card:rounded-xl table-card:border table-card:border-border table-card:bg-card table-card:p-3";

export const cardSelectCellClass = "table-card:col-start-1 table-card:row-start-1 table-card:p-0";
export const cardActionsCellClass =
  "table-card:absolute table-card:top-0 table-card:end-0.5 table-card:p-0";

// Classes completas para o Tailwind enxergar.
const cardWrapClass =
  "table-card:[&_[data-slot=truncated-text]]:whitespace-normal table-card:[&_[data-slot=truncated-text]]:break-words";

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
  if (priority === 3) return "table-card:hidden";
  const menuSpace = reservesMenu ? " table-card:min-h-7 table-card:pe-10" : "";
  if (priority === 1) {
    return `table-card:col-start-2 table-card:-order-1 table-card:p-0 table-card:text-body table-card:font-semibold ${cardWrapClass}${menuSpace}`;
  }
  return `table-card:col-start-2 table-card:flex table-card:min-w-0 table-card:items-baseline table-card:gap-2 table-card:p-0 ${cardWrapClass}${menuSpace}`;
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

/**
 * O "?" da ajuda no cartão, depois do rótulo (o `::before` da célula); some
 * na tabela larga, onde o "?" do cabeçalho cumpre o papel. Parte `hint`.
 */
function CardHint<R>({ column, className }: { column: ColumnConfig<R>; className?: string }) {
  if (!hasHint(column)) return null;
  return (
    // `display: none` na tabela larga: o texto em `sr-only` também sai da árvore.
    // A margem negativa aproxima o "?" do rótulo (o vão da célula é o do valor).
    <span className="hidden table-card:-ms-1 table-card:inline-flex table-card:self-center">
      <ColumnHint column={column} className={className} inCard />
    </span>
  );
}

/**
 * A linha marcada. Múltipla (1A): o fundo do `tonal` da primária (o par do
 * Chip) e o fio de `--data-table-selected-rail` à esquerda, uma sombra por
 * dentro da célula da caixa na tabela (o `<tr>` de tabela colapsada não
 * desenha sombra de forma confiável) e a borda inicial no cartão. Única (1C):
 * contorno da primária; na tabela, um tom leve da primária; no cartão, a
 * elevação leve (o `<tr>` da tabela não desenha sombra). O cartão repete o
 * fundo com o prefixo `table-card:` para vencer o `bg-card` dele.
 */
const selectedRowClass = {
  multiple:
    "data-selected:bg-primary/10 dark:data-selected:bg-primary/20 table-card:data-selected:bg-primary/10 table-card:dark:data-selected:bg-primary/20 table-card:data-selected:border-s-(length:--data-table-selected-rail) table-card:data-selected:border-s-primary",
  single:
    "data-selected:outline data-selected:-outline-offset-1 data-selected:outline-primary-outline data-selected:bg-primary/5 dark:data-selected:bg-primary/10 table-card:data-selected:shadow-sm",
} as const;
const selectedRailCellClass =
  "shadow-[inset_var(--data-table-selected-rail)_0_0_0_var(--color-primary)] table-card:shadow-none";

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
      <LazySelectionInput
        mode={mode}
        label={label}
        selected={selected}
        locked={locked}
        onToggle={onToggle}
      />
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
    const text = formatNumber(column.format ?? "integer", value, numberColumnOptions(column));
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
 * cabeçalho da linha para o leitor de tela). Abaixo do `cardBelow`, o mesmo `<tr>`
 * vira o cartão "Totais" no fim da lista: o título e, em cada linha, o
 * rótulo da coluna (o texto do `header`, por `::before`) à esquerda e o total
 * à direita; coluna sem `footer` some.
 */
export function TotalsRow<R>({
  columns,
  items,
  density,
  selectable,
  expandable,
  className,
  hintClassName,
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
  /** A parte `hint`. */
  hintClassName?: string;
}) {
  const { messages } = useKit();
  const titleColumn = columns.find((column) => column.type !== "actions");
  return (
    <tfoot className="table-card:mt-2 table-card:block">
      <tr
        className={cn(
          "border-t-2 border-border font-semibold",
          // A mesma grade do cartão das linhas (`cardRowClass`): o conteúdo começa
          // na mesma coluna que o dos cartões de cima.
          "table-card:grid table-card:grid-cols-[auto_minmax(0,1fr)] table-card:gap-x-3 table-card:gap-y-1 table-card:rounded-xl table-card:border table-card:border-border table-card:bg-card table-card:p-3",
          className,
        )}
      >
        {selectable && <td aria-hidden className="table-card:hidden" />}
        {expandable && <td aria-hidden className="table-card:hidden" />}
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
                "table-card:col-start-2 table-card:flex table-card:flex-wrap table-card:items-baseline table-card:gap-x-3 table-card:p-0 table-card:text-start",
                !footer && !isTitle && "table-card:hidden",
              )}
            >
              {isTitle && (
                // Com total na mesma coluna, o rótulo só aparece no cartão (o leitor
                // de tela o ouve nos dois).
                <span
                  className={cn(
                    "table-card:w-full table-card:text-body",
                    footer && "sr-only table-card:not-sr-only",
                  )}
                >
                  {messages.totals}
                </span>
              )}
              {footer && (
                // O rótulo da coluna (o `::before`, `cardLabelClass`) fica neste invólucro,
                // depois do "Totais": a ordem de leitura é a da tela. O total vai à direita.
                <span
                  data-label={columnText(column)}
                  className={cn(
                    "table-card:flex table-card:min-w-0 table-card:flex-1 table-card:flex-wrap table-card:items-baseline table-card:gap-x-3",
                    cardLabelClass,
                  )}
                >
                  <CardHint column={column} className={hintClassName} />
                  <span className="table-card:ms-auto">
                    <FooterValue column={column} items={items} />
                  </span>
                </span>
              )}
            </Cell>
          );
        })}
      </tr>
    </tfoot>
  );
}

/** Uma célula de dado (ou a das ações) de uma linha; no cartão, um campo dele. */
function DataCell<R>({
  column,
  row,
  rowLabel,
  itemHref,
  menuColumn,
  fixedLayout,
  density,
  className,
  hintClassName,
  slotProps,
}: {
  column: ColumnConfig<R>;
  row: R;
  rowLabel: string;
  /** O destino do item, só na coluna do nome (a que leva o link). */
  itemHref: string | undefined;
  /** A coluna que divide a linha com o menu no cartão (`cardMenuColumn`). */
  menuColumn: boolean;
  fixedLayout: boolean | undefined;
  density: CellDensity;
  /** A parte `cell`. */
  className: string | undefined;
  /** A parte `hint`. */
  hintClassName: string | undefined;
  slotProps:
    SlotProps<Pick<DataTableSlotProps, "actionMenu" | "statusChip" | "truncatedText">> | undefined;
}) {
  // Prioridade 2: o cartão mostra o rótulo da coluna antes do valor.
  const labeled = (column.priority ?? 3) === 2 && column.type !== "actions";
  return (
    <td
      data-row-click={column.type === "actions" ? "ignore" : undefined}
      data-label={labeled ? columnText(column) : undefined}
      // A célula do nome leva o link do item: o clique na linha e o Enter o seguem.
      data-item-link={itemHref !== undefined ? "" : undefined}
      className={cn(
        "px-3 align-middle",
        alignClass[columnAlign(column)],
        // O selo de estado não quebra na tabela larga: a coluna fica com o rótulo
        // inteiro e a tabela rola. No cartão, sem espaço ao lado do rótulo da
        // coluna, o selo desce para a linha de baixo e, se ainda não couber,
        // o texto dele quebra (nunca passa da borda do cartão).
        column.type === "status" &&
          "whitespace-nowrap table-card:flex-wrap table-card:whitespace-normal",
        // Texto para em 13rem e corta com tooltip: sem teto, a coluna cresce até o
        // texto inteiro e empurra as outras para fora do quadro. No layout fixo a
        // coluna já tem largura: o texto usa a coluna inteira e corta só no fim dela.
        (column.type ?? "text") === "text" &&
          (fixedLayout
            ? "[&_[data-slot=truncated-text]]:max-w-full"
            : "[&_[data-slot=truncated-text]]:max-w-52 table-card:[&_[data-slot=truncated-text]]:max-w-none"),
        column.type === "actions"
          ? cn("w-12", density.actions, cardActionsCellClass)
          : cn(density.cell, cardDataCellClass(column, menuColumn)),
        labeled && cardLabelClass,
        className,
        columnCellClass(column, row),
      )}
    >
      {labeled && <CardHint column={column} className={hintClassName} />}
      <CellContent
        column={column}
        row={row}
        rowLabel={rowLabel}
        itemHref={itemHref}
        slotProps={slotProps}
      />
    </td>
  );
}

/**
 * Uma linha da tabela; abaixo do `cardBelow`, o mesmo `<tr>` vira o cartão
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
  index,
  rowProps,
  slotProps,
  divider,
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
  /** As partes `row`, `card`, `cell`, `expanded` e `hint` da `DataTable`. */
  classNames?: ClassNames<DataTablePart>;
  /** A posição da linha na página (o `index` do `rowProps`). */
  index: number;
  /** O `rowProps` da `DataTable`. */
  rowProps?: (
    item: R,
    state: { index: number; selected: boolean; expanded: boolean },
  ) => ItemDomProps | undefined;
  /** As subpeças das células. */
  slotProps?: SlotProps<Pick<DataTableSlotProps, "actionMenu" | "statusChip" | "truncatedText">>;
  /** O fio entre as linhas (`rowDividerClass`). */
  divider: boolean;
}) {
  const panelId = useId();
  const colSpan = columns.length + (selectionMode ? 1 : 0) + (renderExpanded ? 1 : 0);
  const menuColumn = cardMenuColumn(columns);
  const isExpanded = !!renderExpanded && expanded;
  const isSelected = !!selectionMode && selected;
  const kitRowProps = {
    [rowIdAttribute]: rowId,
    "aria-selected": selectionMode ? selected : undefined,
    "data-selected": isSelected || undefined,
    "data-expanded": isExpanded || undefined,
    ...rowInteractionProps({
      onOpen,
      onToggle: selectionMode && !locked ? onToggleSelected : undefined,
      // Travada, o clique na linha só abre.
      selecting: selecting && !locked,
      hintId: clickHintId,
      navigable: hasActions,
      tabIndex: focus.tabIndexOf(rowId),
      onFocus: () => focus.onRowFocus(rowId),
      onNavigate: (event) => focus.onRowKeyDown(event, rowId),
    }),
    className: cn(
      rowDividerClass(divider),
      "hover:bg-muted/50",
      // Expandida, a linha e o conteúdo formam um bloco só: sem fio entre os
      // dois na tabela; no cartão, os cantos de baixo passam para o conteúdo.
      "data-expanded:border-b-0 table-card:data-expanded:rounded-b-none table-card:data-expanded:border-b-0",
      (onOpen || (selectionMode && !locked)) && clickableRowClass,
      hasActions && "focus-visible:focus-outline-inset",
      // A marcada vem antes de `row`: a classe `data-selected:` da instância vence a do
      // kit. O tingido do cartão vence o `table-card:bg-card` de baixo pela ordem do CSS
      // (variantes diferentes, o merge mantém as duas).
      selectionMode && selectedRowClass[selectionMode],
      rowClassName,
      classNames?.row,
      // O cartão vem depois da linha: a classe `table-card:` de `card` vence a do kit.
      cardRowClass,
      classNames?.card,
    ),
  };
  // O `rowProps` do app: o kit vence no que põe (o estado e o foco); classes e eventos somam.
  const trProps = mergeItemProps(
    kitRowProps,
    rowProps?.(row, { index, selected: isSelected, expanded: isExpanded }),
    [rowIdAttribute, "aria-selected", "data-selected", "data-expanded", "tabIndex"],
  );
  return (
    <>
      <tr {...trProps}>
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
          <DataCell
            key={column.id}
            column={column}
            row={row}
            rowLabel={label}
            itemHref={column.id === nameColumnId ? itemHref : undefined}
            menuColumn={column === menuColumn}
            fixedLayout={fixedLayout}
            density={density}
            className={classNames?.cell}
            hintClassName={classNames?.hint}
            slotProps={slotProps}
          />
        ))}
      </tr>
      {isExpanded && (
        <ExpandedRow
          panelId={panelId}
          colSpan={colSpan}
          divider={divider}
          className={classNames?.expanded}
        >
          {renderExpanded(row)}
        </ExpandedRow>
      )}
    </>
  );
}
