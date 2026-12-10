import { useId, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

import { CellContent, columnCellClass, columnText, type ColumnConfig } from "./columns";
import { ColumnHint, hasHint } from "./table-parts";
import { alignClass, columnAlign } from "./column-rules";
import { ExpandCell, ExpandedRow, clickableRowClass, rowInteractionProps } from "./row-expansion";
import { RowRadio } from "./row-radio";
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
import { containerLengthPx } from "../../../lib/breakpoints";
import { Checkbox } from "../../../primitives/checkbox";

/*
 * O cartão do celular é a mesma linha da tabela, rearrumada por container
 * query: abaixo de `@2xl` (672px do contêiner) o `<tr>` vira uma grade de duas
 * colunas — seleção e conteúdo — com as ações no canto. Não há segundo DOM de dados: a tabela
 * e o cartão são o mesmo `<tr>`, com as mesmas células, o mesmo foco e o mesmo
 * nome acessível. O cabeçalho também é um só: no cartão, o `<thead>` vira a
 * barra acima da lista ("marcar a página" e os botões de ordenar). As classes
 * ficam aqui para a regra do cartão ter um lugar só.
 */

/** A tabela inteira deixa de ser tabela visualmente abaixo de `@2xl`. */
export const cardTableClass = "@max-2xl:block";

/**
 * O corte do cartão: o `@2xl` do Tailwind (`--container-2xl`, 42rem), o mesmo do
 * prefixo `@max-2xl:` das classes. Um ponto só, lido do tema.
 */
const cardBelow = { container: "2xl", fallbackRem: 42 } as const;

// Sem caixa (jsdom, servidor, antes de medir): `false`, a semântica da tabela larga.
const measureCard = (element: Element, entry?: ResizeObserverEntry) =>
  hasBox(element, entry) &&
  contentWidth(element, entry) < containerLengthPx(cardBelow.container, cardBelow.fallbackRem);

/**
 * Se a tabela está no modo cartão, medido no elemento que ocupa a largura do
 * contêiner (o mesmo corte do `@max-2xl:` do CSS). O CSS troca o desenho; isto
 * troca só o que o CSS não alcança: a semântica do cabeçalho, que no cartão é a
 * barra de ordem e não nomeia as células (o rótulo delas é o `::before`).
 */
export function useCardLayout(target: ElementTarget): boolean {
  return useElementMeasure(target, measureCard, false);
}
export const cardBodyClass = "@max-2xl:flex @max-2xl:flex-col @max-2xl:gap-2";

/**
 * O rótulo da coluna no cartão, sem nó próprio: o `<td>` leva o texto do
 * cabeçalho em `data-label`, e o pseudo-elemento `::before` o desenha só no
 * cartão (o texto gerado entra no nome acessível, como entraria um `span`).
 * Fixa peso e estilo próprios: a tipografia do `cellClassName`, que vale na
 * célula inteira, não chega ao rótulo, a não ser pela mesma variante
 * (`@max-2xl:before:text-primary`, no `cellClassName` ou no `classNames.cell`).
 */
export const cardLabelClass =
  "@max-2xl:before:shrink-0 @max-2xl:before:text-meta @max-2xl:before:font-normal @max-2xl:before:text-muted-foreground @max-2xl:before:not-italic @max-2xl:before:normal-case @max-2xl:before:no-underline @max-2xl:before:content-[attr(data-label)]";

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

/**
 * O "?" da ajuda no cartão, depois do rótulo (o `::before` da célula); some
 * na tabela larga, onde o "?" do cabeçalho cumpre o papel. Parte `hint`.
 */
function CardHint<R>({ column, className }: { column: ColumnConfig<R>; className?: string }) {
  if (!hasHint(column)) return null;
  return (
    // `display: none` na tabela larga: o texto em `sr-only` também sai da árvore.
    // A margem negativa aproxima o "?" do rótulo (o vão da célula é o do valor).
    <span className="hidden @max-2xl:-ms-1 @max-2xl:inline-flex @max-2xl:self-center">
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
                "@max-2xl:col-start-2 @max-2xl:flex @max-2xl:flex-wrap @max-2xl:items-baseline @max-2xl:gap-x-3 @max-2xl:p-0 @max-2xl:text-start",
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
                // O rótulo da coluna (o `::before`, `cardLabelClass`) fica neste invólucro,
                // depois do "Totais": a ordem de leitura é a da tela. O total vai à direita.
                <span
                  data-label={columnText(column)}
                  className={cn(
                    "@max-2xl:flex @max-2xl:min-w-0 @max-2xl:flex-1 @max-2xl:flex-wrap @max-2xl:items-baseline @max-2xl:gap-x-3",
                    cardLabelClass,
                  )}
                >
                  <CardHint column={column} className={hintClassName} />
                  <span className="@max-2xl:ms-auto">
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
  index,
  rowProps,
  slotProps,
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
        {columns.map((column) => {
          // Prioridade 2: o cartão mostra o rótulo da coluna antes do valor.
          const labeled = (column.priority ?? 3) === 2 && column.type !== "actions";
          return (
            <td
              key={column.id}
              data-row-click={column.type === "actions" ? "ignore" : undefined}
              data-label={labeled ? columnText(column) : undefined}
              // A célula do nome leva o link do item: o clique na linha e o Enter o seguem.
              data-item-link={itemHref !== undefined && column.id === nameColumnId ? "" : undefined}
              className={cn(
                "px-3 align-middle",
                alignClass[columnAlign(column)],
                // O selo de estado não quebra na tabela larga: a coluna fica com o rótulo
                // inteiro e a tabela rola. No cartão, sem espaço ao lado do rótulo da
                // coluna, o selo desce para a linha de baixo e, se ainda não couber,
                // o texto dele quebra (nunca passa da borda do cartão).
                column.type === "status" &&
                  "whitespace-nowrap @max-2xl:flex-wrap @max-2xl:whitespace-normal",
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
                labeled && cardLabelClass,
                classNames?.cell,
                columnCellClass(column, row),
              )}
            >
              {labeled && <CardHint column={column} className={classNames?.hint} />}
              <CellContent
                column={column}
                row={row}
                rowLabel={label}
                itemHref={column.id === nameColumnId ? itemHref : undefined}
                slotProps={slotProps}
              />
            </td>
          );
        })}
      </tr>
      {isExpanded && (
        <ExpandedRow panelId={panelId} colSpan={colSpan} className={classNames?.expanded}>
          {renderExpanded(row)}
        </ExpandedRow>
      )}
    </>
  );
}
