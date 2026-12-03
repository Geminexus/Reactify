import type { ReactNode } from "react";

import { ActionMenu, type ActionConfig } from "../../actions/action-menu/action-menu";
import { Chip, type ChipAppearance } from "../../content/chip/chip";
import type { DateFormat, NumberFormat } from "../../../lib/format";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";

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
  /** Ordena pelo cabeçalho. Ignorado no modo server (a ordem é a que o servidor devolve). */
  sortable?: boolean;
  /**
   * Largura da coluna na tabela larga (CSS, como `"12rem"`), aplicada por
   * `<colgroup>` à tabela com dados e à da primeira carga. Com largura em
   * toda coluna de dados (a de ações já tem a sua), a tabela usa layout fixo:
   * as colunas não mudam quando as linhas chegam no lugar do esqueleto, e o
   * texto maior que a coluna corta (com tooltip). No layout fixo, `width`
   * funciona como peso mínimo e proporção, não como largura exata: a sobra do
   * quadro se reparte entre as colunas na proporção das larguras declaradas.
   * Sem `width` em alguma coluna, o layout é automático: as colunas se ajustam
   * ao conteúdo, e a troca do esqueleto pelas linhas pode mexer nas larguras.
   * No cartão (abaixo de `@2xl`) não pesa.
   */
  width?: string;
}

export type ColumnConfig<R> =
  | (ColumnBase<R> & { type: "text" })
  | (ColumnBase<R> & {
      type: "status";
      /**
       * Aparência de cada valor (rótulo, cor, ícone), desenhada como carimbo
       * do `Chip`. Valor fora do mapa lança erro e derruba a tabela inteira.
       * Declare o mapa com `satisfies Record<OrderStatus, ChipAppearance>`
       * (`OrderStatus` é a união dos valores da coluna): um valor novo sem
       * aparência vira erro de tipo, não erro na tela.
       */
      statuses: Record<string, ChipAppearance>;
    })
  | (ColumnBase<R> & {
      type: "date";
      /** Dia e hora (`datetime`, o padrão), só o dia (`date`) ou só a hora (`time`). */
      format?: DateFormat;
    })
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
  const { formatDate, formatNumber } = useFormat();
  switch (column.type) {
    case "custom":
      return <>{column.cell(row)}</>;
    case "actions":
      return <ActionMenu actions={column.actions(row)} label={messages.actionsOf(rowLabel)} />;
    case "status": {
      const value = cellValue(column, row);
      if (value === undefined || value === null || value === "") return <Missing />;
      const key = String(value);
      // Valor desconhecido falha explícito; `hasOwn` barra "toString" e afins.
      if (!Object.hasOwn(column.statuses, key)) {
        throw new Error(`DataTable: status "${key}" fora do mapa da coluna "${column.id}".`);
      }
      const { label, color, icon, loading } = column.statuses[key];
      return (
        <Chip variant="stamp" density="compact" color={color} prependIcon={icon} loading={loading}>
          {label}
        </Chip>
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
      const text = formatDate(cellValue(column, row), column.format ?? "datetime");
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
