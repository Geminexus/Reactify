import { useCallback, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";

import type { KitDensity } from "../../../foundations/vocabulary";
import { assignRef } from "../../../lib/assign-ref";
import type { Responsive } from "../../../lib/breakpoints";
import { resolveCssLength } from "../../../lib/css-length";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import type { NumberFormat } from "../../../lib/format";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";
import { useCellDensity } from "../data-table/cell-density";
import { TableBodyRows, TableFootRow, TableHeadRow } from "./table-parts";

/**
 * As partes da `Table` que aceitam classe em `classNames`: `table` (o
 * `<table>`), `headerCell`, `row`, `cell`, `footer` (a linha de totais),
 * `caption` e `empty` (a linha do vazio). A raiz (a caixa que rola de lado) é
 * o `className`.
 */
export const tableParts = [
  "table",
  "headerCell",
  "row",
  "cell",
  "footer",
  "caption",
  "empty",
] as const;
export type TablePart = (typeof tableParts)[number];

/** Os atributos `data-*` estáveis da `Table`. */
export const tableStates = [
  { part: "root", attr: "data-striped", when: "As linhas alternam o fundo (`striped`)." },
  { part: "root", attr: "data-sticky-header", when: "O cabeçalho fica preso ao rolar." },
  { part: "root", attr: "data-empty", when: "Não há linhas." },
  {
    part: "root",
    attr: "data-scroll-start",
    when: "A tabela não cabe e há colunas escondidas antes do início.",
  },
  {
    part: "root",
    attr: "data-scroll-end",
    when: "A tabela não cabe e há colunas escondidas depois do fim.",
  },
  {
    part: "row",
    attr: "data-clickable",
    when: "A linha abre o item (`onItemClick` ou `itemHref`).",
  },
  {
    part: ["headerCell", "cell"],
    attr: "data-align",
    values: ["start", "center", "end"],
    when: "O alinhamento da coluna.",
  },
  { part: ["headerCell", "cell"], attr: "data-column", when: "O `id` da coluna da célula." },
] as const satisfies readonly StateAttribute<TablePart>[];

/** Uma coluna da `Table`. */
export interface TableColumn<T> {
  /** A chave da coluna. Sem `accessor`, é também o campo lido do item. */
  id: string;
  /** O cabeçalho. */
  header: ReactNode;
  /** O conteúdo da célula. Padrão: o campo `id` do item. */
  accessor?: ((item: T, index: number) => ReactNode) | undefined;
  /**
   * Formata o número da célula pelo `locale` e pela `currency` do
   * `KitProvider` (`"currency"`, `"integer"`, `"percent"`…). A coluna alinha ao
   * fim, com algarismos de mesma largura.
   */
  format?: NumberFormat | undefined;
  /** O alinhamento. Padrão: `start`; com `format`, `end`. */
  align?: "start" | "center" | "end" | undefined;
  /** A largura: número em texto (`"32"`) é token de espaçamento; ou um valor CSS (`"8rem"`, `"30%"`). */
  width?: string | undefined;
  /** Não quebra o texto da célula em linhas. Padrão: `false` (com `format`, `true`). */
  nowrap?: boolean | undefined;
  /** O que vai nesta coluna na linha de totais. A linha aparece se alguma coluna tiver. */
  footer?: ReactNode;
  /** Classes das células desta coluna (cabeçalho, corpo e totais). */
  className?: string | undefined;
}

export interface TableProps<T>
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /** As linhas. */
  items: readonly T[];
  /** As colunas, na ordem em que aparecem. */
  columns: readonly TableColumn<T>[];
  /** A chave de cada linha. Padrão: o campo `id` do item ou, sem ele, a posição. */
  getItemId?: ((item: T, index: number) => string | number) | undefined;
  /** O nome da tabela para o leitor de tela, quando não há `caption`. */
  label?: string | undefined;
  /** A legenda visível, abaixo da tabela. Dá também o nome acessível. */
  caption?: ReactNode;
  /**
   * A coluna que nomeia a linha (`<th scope="row">`): o `id` dela. Padrão: a
   * primeira coluna. `false` deixa todas as células como dado.
   */
  rowHeader?: string | false | undefined;
  /** O respiro vertical das linhas: `default`, `comfortable` ou `compact`, também por breakpoint. */
  density?: Responsive<KitDensity> | undefined;
  /** Alterna o fundo das linhas. Padrão: `false`. */
  striped?: boolean | undefined;
  /** O fio entre as linhas. Padrão: `true`. */
  dividers?: boolean | undefined;
  /**
   * Prende o cabeçalho no topo: a tabela rola por dentro até `maxHeight`
   * (padrão: 70% da área visível). Padrão: `false`.
   */
  stickyHeader?: boolean | undefined;
  /** A altura máxima com `stickyHeader`: token (`"96"`) ou valor CSS (`"24rem"`). */
  maxHeight?: string | undefined;
  /** Chamado ao abrir a linha (clique, Enter ou espaço). A linha vira parada de Tab. */
  onItemClick?: ((item: T) => void) | undefined;
  /** O destino da linha: a célula que nomeia a linha vira o link, e o clique na linha o segue. */
  itemHref?: ((item: T) => string | undefined) | undefined;
  /** O que aparece sem linhas. Padrão: o texto do idioma ("Nenhum item"). `null` tira. */
  empty?: ReactNode;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`tableParts`). */
  classNames?: ClassNames<TablePart> | undefined;
}

// A mesma altura máxima padrão da `DataTable` com cabeçalho fixo.
const DEFAULT_MAX_HEIGHT = "calc(var(--shell-main-height, 100dvh) * 0.7)";

/**
 * A tabela comum, por dados: meia dúzia de linhas que só precisam ser lidas
 * (os itens de um pedido, as parcelas de uma fatura, os limites de um plano).
 * Número formatado e alinhado ao fim, linha de totais, cabeçalho que prende,
 * linha que abre e, quando não cabe na largura, rolagem de lado com o
 * esmaecimento na ponta que esconde colunas.
 *
 * Não tem busca, ordem, página nem troca por cartões no celular: para isso,
 * a `DataTable`. Para montar a tabela célula a célula, use o primitivo
 * (`@geminexus/reactify/primitives`).
 *
 * @example
 * <Table
 *   label="Itens do pedido"
 *   items={itens}
 *   columns={[
 *     { id: "produto", header: "Produto" },
 *     { id: "total", header: "Total", format: "currency" },
 *   ]}
 * />
 */
export function Table<T>(allProps: TableProps<T>) {
  const {
    items,
    columns,
    getItemId,
    label,
    caption,
    rowHeader,
    density,
    striped = false,
    dividers = true,
    stickyHeader = false,
    maxHeight,
    onItemClick,
    itemHref,
    empty,
    className,
    classNames,
    style,
    ref: forwardedRef,
    ...rest
  } = useKitDefaults("Table", allProps as TableProps<unknown>) as TableProps<T>;
  const { messages } = useKit();
  const cellDensity = useCellDensity(density).cell;
  const hasCaption = hasContent(caption);
  if (!hasCaption && (typeof label !== "string" || label === "")) {
    warnOnce(
      'Table: sem `label` nem `caption`, a tabela não tem nome para o leitor de tela. Passe o que ela mostra, como `label="Itens do pedido"`.',
    );
  }
  const inline = useScrollRegion<HTMLDivElement>({
    axis: "inline",
    content: columns.length,
    ...(label ? { label } : {}),
  });
  // Com o cabeçalho preso a caixa rola também para baixo: a medida deste eixo
  // faz dela parada de Tab quando só a altura estoura (o teclado alcança as
  // linhas escondidas). O esmaecimento segue só o de lado: as duas máscaras
  // disputariam a mesma propriedade, e o cabeçalho preso já marca o topo.
  const block = useScrollRegion<HTMLDivElement>({
    axis: "block",
    content: items.length,
    fade: false,
    focusable: stickyHeader ? "auto" : false,
    ...(label ? { label } : {}),
  });
  const { className: regionClass, ref: inlineRef, ...inlineProps } = inline.regionProps;
  const blockRef = block.regionProps.ref;
  // Os `data-scroll-*` são sempre os de lado; do eixo vertical vêm só o foco,
  // o papel e o nome, quando é a altura que estoura.
  const region =
    stickyHeader && !inline.overflows
      ? {
          ...inlineProps,
          tabIndex: block.regionProps.tabIndex,
          role: block.regionProps.role,
          "aria-label": block.regionProps["aria-label"],
          "aria-labelledby": block.regionProps["aria-labelledby"],
        }
      : inlineProps;
  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      inlineRef(node);
      blockRef(node);
      assignRef(forwardedRef, node);
    },
    [inlineRef, blockRef, forwardedRef],
  );
  const headerColumn = rowHeader === false ? undefined : (rowHeader ?? columns[0]?.id);
  const hasFooter = columns.some((column) => hasContent(column.footer));
  const emptyContent = empty === undefined ? messages.emptyTitle : empty;
  const rootStyle: CSSProperties | undefined = stickyHeader
    ? {
        ...style,
        maxHeight:
          maxHeight === undefined
            ? DEFAULT_MAX_HEIGHT
            : resolveCssLength(maxHeight, "Table: maxHeight"),
      }
    : style;
  return (
    <div
      {...rest}
      {...region}
      ref={setRoot}
      data-slot="table"
      data-striped={striped || undefined}
      data-sticky-header={stickyHeader || undefined}
      data-empty={items.length === 0 || undefined}
      style={rootStyle}
      className={cn(
        "relative w-full min-w-0 overflow-x-auto rounded-[inherit] outline-none focus-visible:focus-outline-flush",
        stickyHeader && "overflow-y-auto",
        regionClass,
        className,
      )}
    >
      <table
        data-slot="table-table"
        aria-label={hasCaption ? undefined : label}
        className={cn(
          "w-full caption-bottom border-collapse text-body text-foreground",
          classNames?.table,
        )}
      >
        {hasCaption && (
          <caption
            data-slot="table-caption"
            className={cn("pt-3 text-start text-meta text-muted-foreground", classNames?.caption)}
          >
            {caption}
          </caption>
        )}
        <thead>
          <TableHeadRow columns={columns} sticky={stickyHeader} classNames={classNames} />
        </thead>
        <tbody>
          {items.length === 0 ? (
            hasContent(emptyContent) && (
              <tr>
                <td
                  colSpan={columns.length}
                  data-slot="table-empty"
                  className={cn(
                    "px-3 py-6 text-center text-body text-muted-foreground",
                    classNames?.empty,
                  )}
                >
                  {emptyContent}
                </td>
              </tr>
            )
          ) : (
            <TableBodyRows
              items={items}
              columns={columns}
              getItemId={getItemId}
              headerColumn={headerColumn}
              cellDensity={cellDensity}
              striped={striped}
              dividers={dividers}
              onItemClick={onItemClick}
              itemHref={itemHref}
              classNames={classNames}
            />
          )}
        </tbody>
        {hasFooter && (
          <tfoot>
            <TableFootRow
              columns={columns}
              headerColumn={headerColumn}
              cellDensity={cellDensity}
              classNames={classNames}
            />
          </tfoot>
        )}
      </table>
    </div>
  );
}
