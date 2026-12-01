import type { ReactNode } from "react";

import { ActionMenu, type ActionConfig } from "../../actions/action-menu/action-menu";
import { StatusBadge, type StatusTone } from "../status-badge/status-badge";
import { formatDate, formatNumber, type NumberFormat } from "../../../lib/format";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { useKit } from "../../../lib/kit-provider";

interface ColumnBase<R> {
  /** Chave estável da coluna; no modo cliente, também a chave do filtro que a filtra. */
  id: string;
  header: string;
  /** Valor da célula; sem ele, `row[id]`. É o que ordena e filtra. */
  accessor?: (row: R) => unknown;
  /**
   * Peso no cartão do celular: `1` é o título, `2` aparece com rótulo, `3`
   * (o padrão) só aparece na tabela larga.
   */
  priority?: 1 | 2 | 3;
  /** Ordena pelo cabeçalho. Ignorado no modo server (nenhum endpoint aceita `sort`). */
  sortable?: boolean;
}

export type ColumnConfig<R> =
  | (ColumnBase<R> & { type: "text" })
  | (ColumnBase<R> & {
      type: "status";
      /** Rótulo de cada valor; valor sem rótulo aparece como veio. */
      labels: Record<string, string>;
      /** Tom de cada valor; sem tom, `neutral`. */
      tones: Record<string, StatusTone>;
    })
  | (ColumnBase<R> & { type: "date" })
  | (ColumnBase<R> & { type: "number"; format: NumberFormat })
  | (ColumnBase<R> & { type: "actions"; actions: (row: R) => ActionConfig[] })
  | (ColumnBase<R> & { type: "custom"; cell: (row: R) => ReactNode });

export type ColumnType = ColumnConfig<unknown>["type"];

/** Valor bruto da célula: o `accessor` ou a propriedade de mesmo `id`. */
export function cellValue<R>(column: ColumnConfig<R>, row: R): unknown {
  if (column.accessor) return column.accessor(row);
  return (row as Record<string, unknown>)[column.id];
}

function Missing() {
  const { messages } = useKit();
  return (
    <span className="text-muted-foreground" aria-label={messages.noValue}>
      —
    </span>
  );
}

/** Conteúdo de uma célula conforme o tipo da coluna. */
export function CellContent<R>({
  column,
  row,
  rowLabel,
}: {
  column: ColumnConfig<R>;
  row: R;
  /** Nome da linha, para o nome acessível do menu de ações. */
  rowLabel: string;
}) {
  const { messages } = useKit();
  switch (column.type) {
    case "custom":
      return <>{column.cell(row)}</>;
    case "actions":
      return <ActionMenu actions={column.actions(row)} label={messages.actionsOf(rowLabel)} />;
    case "status": {
      const value = cellValue(column, row);
      if (value === undefined || value === null || value === "") return <Missing />;
      const key = String(value);
      return (
        <StatusBadge
          stamp
          tone={column.tones[key] ?? "neutral"}
          label={column.labels[key] ?? key}
        />
      );
    }
    case "number": {
      const text = formatNumber(column.format, cellValue(column, row));
      return text === undefined ? (
        <Missing />
      ) : (
        <span className="whitespace-nowrap tabular-nums">{text}</span>
      );
    }
    case "date": {
      const text = formatDate(cellValue(column, row));
      return text === undefined ? (
        <Missing />
      ) : (
        <span className="whitespace-nowrap tabular-nums">{text}</span>
      );
    }
    case "text": {
      const value = cellValue(column, row);
      if (value === undefined || value === null || value === "") return <Missing />;
      return <TruncatedText text={String(value)} />;
    }
  }
}
