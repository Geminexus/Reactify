import { useId } from "react";

import { CellContent, type ColumnConfig } from "./columns";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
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
 * Uma linha da tabela; abaixo de `@2xl` do contêiner, o mesmo `<tr>` vira o cartão
 * (classes acima).
 */
export function RowCard<R>({
  row,
  columns,
  label,
  selected,
  onSelectedChange,
}: {
  row: R;
  columns: ColumnConfig<R>[];
  label: string;
  /** `undefined` quando a tabela não tem seleção. */
  selected?: boolean;
  onSelectedChange: (checked: boolean) => void;
}) {
  const { messages } = useKit();
  // A primeira linha do cartão é o título (prioridade 1, posto à frente) ou, sem
  // título, a primeira célula visível; é ela que abre espaço para o menu.
  const firstCardColumn =
    columns.find((column) => column.priority === 1) ??
    columns.find((column) => column.type !== "actions" && column.priority === 2);
  const hasMenu = columns.some((column) => column.type === "actions");
  return (
    <tr
      data-selected={selected || undefined}
      className={cn(
        "border-b border-border last:border-b-0 @max-2xl:last:border-b hover:bg-muted/50 data-selected:bg-muted",
        cardRowClass,
      )}
    >
      {selected !== undefined && (
        <td className={cn("w-10 px-3 py-2 align-middle", cardSelectCellClass)}>
          <Checkbox
            aria-label={messages.selectRow(label)}
            // No cartão (celular), a área de toque chega a 44px (16 + 2 × 14).
            className="@max-2xl:after:-inset-3.5"
            checked={selected}
            onCheckedChange={onSelectedChange}
          />
        </td>
      )}
      {columns.map((column) => (
        <td
          key={column.id}
          className={cn(
            "px-3 py-2 align-middle",
            column.type === "number" && "text-right @max-2xl:text-left",
            // Na tabela larga o estado não quebra: a coluna fica com o rótulo inteiro e
            // a tabela rola. No cartão ele pode quebrar se o rótulo não couber.
            column.type === "status" && "whitespace-nowrap @max-2xl:whitespace-normal",
            // Texto para em 13rem e corta com tooltip: sem teto, a coluna cresce até o
            // texto inteiro e empurra as outras para fora do quadro.
            column.type === "text" &&
              "[&_[data-slot=truncated-text]]:max-w-52 @max-2xl:[&_[data-slot=truncated-text]]:max-w-none",
            column.type === "actions"
              ? cn("w-12 py-1", cardActionsCellClass)
              : cardDataCellClass(column, hasMenu && column === firstCardColumn),
          )}
        >
          {(column.priority ?? 3) === 2 && column.type !== "actions" && (
            <CardLabel header={column.header} />
          )}
          <CellContent column={column} row={row} rowLabel={label} />
        </td>
      ))}
    </tr>
  );
}
