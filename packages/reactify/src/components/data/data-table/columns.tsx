import type { KeyboardEvent, ReactNode } from "react";

import type { ActionConfig } from "../../actions/action-menu/action-menu";
import { LazyActionMenu } from "./lazy-table-parts";
import { Chip, type ChipAppearance } from "../../content/chip/chip";
import type { DateFormat, NumberFormat } from "../../../lib/format";
import { TruncatedText } from "../../content/truncated-text/truncated-text";
import { useKit } from "../../../lib/kit-provider";
import { textOf } from "../../../lib/item-text";
import { cn } from "../../../lib/utils";
import { mergeSlotProps, type SlotProps } from "../../../lib/customization";
import { useFormat } from "../../../lib/use-format";
import { rowActionsAttribute, rowIdAttribute } from "./use-row-focus";
import type { DataTableSlotProps } from "./data-table-types";

/** Comprimento da `minWidth` de coluna: só unidades que a tabela resolve sem medir. */
export type ColumnMinWidth = `${number}${"px" | "rem" | "%"}`;

interface ColumnBase<R> {
  /** Chave estável da coluna; no modo cliente, também a chave do filtro que a filtra. */
  id: string;
  /**
   * O cabeçalho: texto ou nó (ícone, selo). O botão de ordenar e o indicador
   * de ordem seguem do kit em volta. Nó que não é texto pede `textValue`.
   *
   * @example
   * { id: "total", header: <><ReceiptIcon aria-hidden /> Total</>, textValue: "Total" }
   */
  header: ReactNode;
  /**
   * O texto do cabeçalho quando `header` é nó: o rótulo da coluna no cartão, o
   * menu "Colunas" e o nome do botão de ordenar. Sem ele (e com `header` que
   * não é texto), avisa em dev e usa o `id`.
   */
  textValue?: string;
  /**
   * Ajuda da coluna: um ícone de "?" ao lado do cabeçalho, com o texto num
   * tooltip (abre no mouse, no foco e no toque). No cartão do celular, ao
   * lado do rótulo.
   *
   * @example
   * { id: "margin", header: "Margem", type: "number", hint: "Preço menos o custo, sem impostos" }
   */
  hint?: ReactNode;
  /**
   * Classes do cabeçalho desta coluna (o `th`, também na barra do cartão). Soma
   * ao `classNames.headerCell`. O rótulo da coluna dentro do cartão é o
   * `::before` da célula: estilo pelo `cellClassName` (`table-card:before:`).
   */
  headerClassName?: string;
  /**
   * Classes das células desta coluna. Função para variar por linha. Soma ao
   * `classNames.cell`. No cartão, o rótulo da coluna (prioridade 2) é o
   * `::before` da célula e se estiliza pela mesma variante:
   * `table-card:before:text-primary`.
   *
   * @example
   * cellClassName: (invoice) => (invoice.overdue ? "text-destructive" : undefined)
   */
  cellClassName?: string | ((row: R) => string | undefined);
  /** Valor da célula; sem ele, `row[id]`. É o que ordena e filtra. */
  accessor?: (row: R) => unknown;
  /**
   * Peso no cartão do celular: `1` é o título, `2` aparece com rótulo, `3`
   * (o padrão) só aparece na tabela larga.
   */
  priority?: 1 | 2 | 3;
  /**
   * Esconde a coluna (cabeçalho, células e largura) abaixo deste breakpoint
   * da largura da própria tabela (o contêiner), na tabela larga e no cartão.
   * Serve à tabela sem cartão (`cardBelow={false}`), em que a `priority` não
   * esconde nada: `hideBelow: "md"` tira a coluna abaixo de 768px de tabela.
   *
   * @example
   * { id: "city", header: "Cidade", hideBelow: "lg" }
   */
  hideBelow?: "sm" | "md" | "lg" | "xl";
  /**
   * Ordena pelo cabeçalho (no cartão, um botão na barra acima da lista). No modo
   * `client`, o padrão é `true` em `text`, `number`, `date` e `status`, e em
   * `custom` com `accessor` ou `sort`; `false` em `actions`. No modo `server`,
   * o padrão é `false` em toda coluna: ligue só onde o backend ordena (a troca
   * chega em `state.sort`, e as linhas ficam na ordem recebida).
   */
  sortable?: boolean;
  /**
   * Comparador próprio das linhas, no modo `client`; vence a regra do tipo, e
   * a ordem decrescente o inverte.
   */
  sort?: (a: R, b: R) => number;
  /** Alinhamento da célula e do cabeçalho. Padrão: `end` em `number`, `start` no resto. */
  align?: "start" | "center" | "end";
  /**
   * Troca só o desenho da célula: a ordem, o filtro e a busca seguem o tipo
   * da coluna (e o `accessor`). Para coluna sem semântica de tipo, use
   * `type: "custom"`.
   */
  cell?: (row: R) => ReactNode;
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
   * No cartão (abaixo do `cardBelow`) não pesa.
   */
  width?: string;
  /**
   * Largura mínima da coluna na tabela larga: quando falta espaço, as colunas
   * sem mínimo truncam primeiro, e esta segura a largura até o fim. Esgotados os
   * mínimos, a tabela rola. Com `minWidth` em alguma coluna, o layout fixo vira
   * o automático do navegador, com o conteúdo neutro (`max-width: 0` nas
   * células): as colunas continuam sem mexer quando as linhas chegam, a sobra
   * vai para as colunas sem largura, e o mínimo vale por `min-width` no
   * cabeçalho. Sem `minWidth` em nenhuma coluna, nada muda. No cartão (abaixo
   * do `cardBelow`) não pesa.
   *
   * @example
   * // O título nunca abaixo de 16rem; o álbum cede até 8rem.
   * [{ id: "title", header: "Título", width: "auto", minWidth: "16rem" },
   *  { id: "album", header: "Álbum", width: "28%", minWidth: "8rem" }]
   */
  minWidth?: ColumnMinWidth;
  /**
   * Célula da linha de total, ao pé da coluna (com fio de 2px, em semibold);
   * no cartão do celular, uma linha do cartão "Totais" no fim da lista, com o
   * `header` como rótulo. No cliente, recebe os itens filtrados de todas as
   * páginas (o que passa nos filtros e na busca). No servidor (`mode:
   * "server"`), só a página: o total do servidor chega pelo app (o mesmo
   * `footer` lendo um valor de fora, por exemplo). Numa coluna `number`, o
   * número devolvido sai no `format` (e nas `fractionDigits`) da coluna, como
   * as células; outro conteúdo vai como está.
   *
   * @example
   * { id: "amount", header: "Valor", type: "number", format: "currency",
   *   footer: (invoices) => invoices.reduce((sum, invoice) => sum + invoice.amount, 0) }
   */
  footer?: (items: readonly R[]) => ReactNode;
}

/**
 * Uma coluna da `DataTable`. Sem `type`, é texto. O tipo dá o desenho e as
 * regras de ordem, filtro e busca do motor de dados (`DataField`): texto
 * filtra por trecho e ordena pelo locale; número e data, pelo valor;
 * `status`, pela ordem das chaves do mapa.
 *
 * @example
 * const columns: ColumnConfig<Order>[] = [
 *   { id: "number", header: "Pedido", href: (order) => `/pedidos/${order.id}` },
 *   { id: "total", header: "Total", type: "number", format: "currency" },
 * ];
 */
export type ColumnConfig<R> =
  | (ColumnBase<R> & {
      /** Texto (o padrão), cortado com tooltip quando não cabe. */
      type?: "text";
      /** Destino da linha: o texto vira link pelo `linkRenderer` do `KitProvider`. */
      href?: (row: R) => string | undefined;
    })
  | (ColumnBase<R> & {
      type: "status";
      /**
       * Aparência de cada valor (rótulo, cor, ícone), desenhada como carimbo
       * do `Chip`. A ordem das chaves é a ordem de ordenação (declare da mais
       * grave à mais leve, por exemplo). Valor fora do mapa lança erro e
       * derruba a tabela inteira. Declare o mapa com
       * `satisfies Record<OrderStatus, ChipAppearance>` (`OrderStatus` é a
       * união dos valores da coluna): um valor novo sem aparência vira erro de
       * tipo, não erro na tela.
       */
      statuses: Record<string, ChipAppearance>;
    })
  | (ColumnBase<R> & {
      type: "date";
      /** Dia e hora (`datetime`, o padrão), só o dia (`date`) ou só a hora (`time`). */
      format?: DateFormat;
    })
  | (ColumnBase<R> & {
      type: "number";
      /** Formato do número (padrão `integer`). */
      format?: NumberFormat;
      /**
       * A moeda da coluna em `format: "currency"` (código ISO), quando difere
       * da `currency` do `KitProvider`. Em função, a moeda de cada linha: a
       * tabela de faturas em várias moedas. O total do `footer` usa a moeda
       * fixa; com função, sai na do provider (some as linhas por moeda no app).
       *
       * @example
       * { id: "amount", header: "Valor", type: "number", format: "currency", currency: (invoice) => invoice.currency }
       */
      currency?: string | ((row: R) => string | undefined);
      /** Casas fixas em `decimal` e `percent`: um inteiro de 0 a 20. */
      fractionDigits?: number;
    })
  | (ColumnBase<R> & { type: "actions"; actions: (row: R) => ActionConfig[] })
  | (ColumnBase<R> & {
      /**
       * Coluna sem semântica de tipo: ordena só com `accessor` ou `sort` e
       * filtra por igualdade. Para só trocar o desenho de uma coluna de
       * texto, número, data ou estado, use `cell` nela.
       */
      type: "custom";
      cell: (row: R) => ReactNode;
    });

export type ColumnType = NonNullable<ColumnConfig<unknown>["type"]>;

/**
 * O texto do cabeçalho: o `header` em texto, senão o `textValue`; sem os
 * dois, avisa em dev e usa o `id`.
 */
export function columnText(column: { id: string; header: ReactNode; textValue?: string }): string {
  return textOf(column.header, column.textValue, `DataTable (coluna "${column.id}")`) ?? column.id;
}

/**
 * O `header` desenhado. Em nó com `textValue`, o nome acessível é o
 * `textValue`: o nó fica fora da árvore de acessibilidade (um selo "novo" ao
 * lado não entra no nome) e o texto vai num `sr-only`.
 *
 * @internal
 */
export function ColumnHeaderText({
  column,
}: {
  column: { header: ReactNode; textValue?: string };
}) {
  const { header, textValue } = column;
  if (typeof header === "string" || typeof header === "number" || textValue === undefined) {
    return <>{header}</>;
  }
  // A linha de base é a do texto (os elementos do nó se centram nele): no
  // cartão, o rótulo alinha com o valor ao lado.
  return (
    <>
      <span aria-hidden className="inline-flex items-baseline gap-1 *:self-center">
        {header}
      </span>
      <span className="sr-only">{textValue}</span>
    </>
  );
}

// Classes completas para o Tailwind enxergar: a coluna some abaixo do
// breakpoint do contêiner da tabela (`hideBelow`).
const hideBelowClass = {
  sm: "@max-kit-sm:hidden",
  md: "@max-kit-md:hidden",
  lg: "@max-kit-lg:hidden",
  xl: "@max-kit-xl:hidden",
} as const;

/** A classe que esconde a coluna abaixo do `hideBelow` (cabeçalho, células e `col`). */
export function columnHideClass<R>(column: ColumnConfig<R>): string | undefined {
  return column.hideBelow && hideBelowClass[column.hideBelow];
}

/** As classes da célula da coluna nesta linha (`cellClassName` e o `hideBelow`). */
export function columnCellClass<R>(column: ColumnConfig<R>, row: R): string | undefined {
  const own = column.cellClassName;
  const hide = columnHideClass(column);
  const value = typeof own === "function" ? own(row) : own;
  return hide && value ? `${value} ${hide}` : (hide ?? value);
}

/** Valor bruto da célula: o `accessor` ou a propriedade de mesmo `id`. */
export function cellValue<R>(column: ColumnConfig<R>, row: R): unknown {
  if (column.accessor) return column.accessor(row);
  return (row as Record<string, unknown>)[column.id];
}

function Missing() {
  const { messages } = useKit();
  return (
    <span className="text-muted-foreground">
      <span aria-hidden>—</span>
      <span className="sr-only">{messages.noValue}</span>
    </span>
  );
}

/**
 * ← no gatilho do menu da linha, ou Esc com o menu fechado, devolve o foco à
 * linha. Com o menu aberto o foco está no popup, e o Esc só o fecha.
 */
function returnToRow(event: KeyboardEvent<HTMLElement>) {
  const trigger = event.currentTarget;
  if (event.key === "Escape" && trigger.getAttribute("aria-expanded") === "true") return;
  if (event.key !== "ArrowLeft" && event.key !== "Escape") return;
  const row = trigger.closest<HTMLElement>(`[${rowIdAttribute}]`);
  if (!row) return;
  // O Esc só devolve o foco, sem `preventDefault`: uma sobreposição em volta
  // (Dialog, Drawer) ainda o recebe e fecha. A seta, sim, é nossa.
  if (event.key === "ArrowLeft") event.preventDefault();
  row.focus();
}

/**
 * Conteúdo de uma célula conforme o tipo da coluna (ou o `cell` dela).
 *
 * @internal
 */
export function CellContent<R>({
  column,
  row,
  rowLabel,
  itemHref,
  slotProps,
}: {
  column: ColumnConfig<R>;
  row: R;
  /** As subpeças da célula (`actionMenu`, `statusChip`, `truncatedText`). */
  slotProps?: SlotProps<Pick<DataTableSlotProps, "actionMenu" | "statusChip" | "truncatedText">>;
  /** Nome da linha, para o nome acessível do menu de ações. */
  rowLabel: string;
  /**
   * O destino do item (`itemHref` da `DataTable`), só na célula do nome: sem
   * `href` próprio na coluna, o texto vira esse link, fora do Tab (a linha é
   * a parada, e o Enter nela segue o link).
   */
  itemHref?: string;
}) {
  const { messages, linkRenderer: renderLink } = useKit();
  const { formatDate, formatNumber } = useFormat();
  if (column.cell) return <>{column.cell(row)}</>;
  switch (column.type) {
    case "custom":
      // `cell` é obrigatório no `custom`: já desenhado acima.
      return null;
    case "actions":
      return (
        <LazyActionMenu
          {...slotProps?.actionMenu}
          actions={column.actions(row)}
          label={messages.actionsOf(rowLabel)}
          // O gatilho fica fora do Tab (a linha é a parada): → na linha leva até ele.
          tabIndex={-1}
          {...{ [rowActionsAttribute]: "" }}
          onKeyDown={returnToRow}
        />
      );
    case "status": {
      const value = cellValue(column, row);
      if (value === undefined || value === null || value === "") return <Missing />;
      const key = String(value);
      // Valor desconhecido falha explícito; `hasOwn` barra "toString" e afins.
      if (!Object.hasOwn(column.statuses, key)) {
        throw new Error(`DataTable: status "${key}" fora do mapa da coluna "${column.id}".`);
      }
      const { label, color, icon, loading } = column.statuses[key];
      // O carimbo fica `compact` de propósito: cabe na célula sem mudar a altura da linha.
      const look = mergeSlotProps<DataTableSlotProps["statusChip"]>(
        { variant: "stamp", density: "compact" },
        slotProps?.statusChip,
      );
      return (
        <Chip
          variant={look.variant}
          density={look.density}
          className={look.className}
          classNames={look.classNames}
          color={color}
          prependIcon={icon}
          loading={loading}
        >
          {label}
        </Chip>
      );
    }
    case "number": {
      const text = formatNumber(
        column.format ?? "integer",
        cellValue(column, row),
        numberColumnOptions(column, row),
      );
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
    case undefined:
    case "text": {
      const value = cellValue(column, row);
      if (value === undefined || value === null || value === "") return <Missing />;
      const text = String(value);
      const own = column.href !== undefined;
      const href = own ? column.href?.(row) : itemHref;
      return (
        <TruncatedText
          {...slotProps?.truncatedText}
          text={text}
          className={cn(
            href === undefined ? undefined : linkClass,
            slotProps?.truncatedText?.className,
          )}
          render={
            href === undefined
              ? undefined
              : renderLink(href, text, own || itemHref === undefined ? {} : { tabIndex: -1 })
          }
        />
      );
    }
  }
}

// O link da célula: o utilitário `link` do kit (cor e sublinhado pelos tokens
// `--link` e `--link-decoration`), o mesmo do texto corrido.
const linkClass = "link focus-visible:focus-outline";

/**
 * As opções de formato de uma coluna `number` para uma linha (ou para o
 * total, sem linha): as casas e a moeda própria, fixa ou da linha. Sem moeda
 * própria, a chave fica de fora, para valer a do provider.
 */
export function numberColumnOptions<R>(
  column: Extract<ColumnConfig<R>, { type: "number" }>,
  row?: R,
): { fractionDigits: number | undefined; currency?: string } {
  const currency =
    typeof column.currency === "function"
      ? row === undefined
        ? undefined
        : column.currency(row)
      : column.currency;
  return currency
    ? { fractionDigits: column.fractionDigits, currency }
    : { fractionDigits: column.fractionDigits };
}
