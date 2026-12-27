import {
  useCallback,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Skeleton } from "../../feedback/skeleton/skeleton";
import { progressToneTokens } from "../../../foundations/progress-colors";
import { isKitTone, type KitColor, type KitTone } from "../../../foundations/vocabulary";
import { useAnnounce } from "../../../lib/announcer";
import { renderSlot, type Slot } from "../../../lib/customization";
import { useElementSize } from "../../../lib/use-container-display";
import { useKit } from "../../../lib/kit-provider";
import type { NumberFormat } from "../../../lib/format";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";

/*
 * O que os três gráficos do kit dividem: a paleta, as props de formato, a
 * legenda, a dica, a tabela de dados equivalente, o vazio, o carregando e a
 * navegação por teclado. Interno: cada gráfico passa o próprio prefixo de
 * `data-slot` (`slot`) e as classes das partes.
 */

/**
 * A ordem das cores das séries sem `color`: os tons do kit, pelo token do
 * traço (`progressToneTokens`), que passa 3:1 contra as superfícies nos dois
 * temas. Depois do último, a ordem recomeça.
 */
export const CHART_PALETTE: readonly KitTone[] = [
  "primary",
  "success",
  "progress",
  "warning",
  "info",
  "danger",
  "neutral",
];

/** A cor CSS de uma série: o tom do kit (pelo token do traço), a cor livre ou a da paleta. */
export function chartColor(color: KitColor | undefined, index: number): string {
  const resolved = color ?? CHART_PALETTE[index % CHART_PALETTE.length];
  return isKitTone(resolved) ? `var(--${progressToneTokens[resolved]})` : resolved;
}

/** O item padrão dos gráficos: o rótulo da categoria e o valor (na série única). */
export interface ChartItem {
  /** Chave estável do item; sem ela, vale o `label`. */
  id?: string | undefined;
  /** O nome da categoria no eixo, na dica e na tabela ("Jan", "Em separação"). */
  label: string;
  /** O valor da série única. Ausente ou inválido, o item fica sem marca. */
  value?: number | null | undefined;
}

/** Uma série dos gráficos de barras e de linha. */
export interface ChartSeries<T> {
  /**
   * Chave estável da série. Sem `getValue`, é também o nome do campo do item
   * que guarda o valor (`{ key: "receita" }` lê `item.receita`).
   */
  key: string;
  /** O nome da série na legenda, na dica e na tabela. */
  label: string;
  /** Um tom do kit ou uma cor CSS. Padrão: a próxima da paleta do kit. */
  color?: KitColor | undefined;
  /** O valor da série no item, quando não é um campo com o nome da `key`. */
  getValue?: ((item: T) => number | null | undefined) | undefined;
}

/** As props de formato dos números, iguais nos três gráficos. */
export interface ChartFormatProps {
  /**
   * O formato dos valores na dica, na tabela e no eixo: os mesmos do `Metric`
   * (`integer`, `decimal`, `percent`, `currency`, `duration`, `compact`), no
   * `locale` e na `currency` do `KitProvider`. Padrão: `"integer"`.
   */
  format?: NumberFormat | undefined;
  /** A moeda dos valores (código ISO), quando difere da do `KitProvider`. */
  currency?: string | undefined;
  /** Casas fixas em `decimal` e `percent` (de 0 a 20). */
  fractionDigits?: number | undefined;
}

/** O formatador de valores de um gráfico, a partir das props de formato. */
export function useChartFormat({
  format = "integer",
  currency,
  fractionDigits,
}: ChartFormatProps): (value: number, as?: NumberFormat) => string {
  const { formatNumber } = useFormat();
  return useCallback(
    (value: number, as?: NumberFormat) => {
      // Sem moeda própria, a chave fica de fora: `undefined` apagaria a do provider.
      const options = currency ? { fractionDigits, currency } : { fractionDigits };
      // As casas fixas são do formato da peça: noutro formato (o do eixo), valem as dele.
      const used = as ?? format;
      return (
        formatNumber(used, value, used === format ? options : currency ? { currency } : {}) ??
        String(value)
      );
    },
    [formatNumber, format, currency, fractionDigits],
  );
}

/** O número do item, ou `null` quando não é um número finito. */
export function finite(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

// A largura antes da primeira medida (e no servidor): o desenho já sai com
// proporção de cartão, e o `viewBox` o estica até a medida chegar.
const FALLBACK_WIDTH = 560;

/** A largura do elemento em px, medida pela engine do kit; antes da medida, uma de reserva. */
export function useChartWidth(element: HTMLElement | null): number {
  const size = useElementSize(element);
  return size && size.width > 0 ? size.width : FALLBACK_WIDTH;
}

/** Um item da legenda. */
export interface LegendEntry {
  key: string;
  label: string;
  color: string;
  /** Escondida pelo clique na legenda. */
  hidden?: boolean;
  /** O valor ao lado do rótulo (na rosca). */
  detail?: string | undefined;
}

/** O que o slot `legend` recebe. */
export interface ChartLegendSlotVars {
  /** As séries (ou as fatias), com a cor e se estão escondidas. */
  entries: readonly LegendEntry[];
  /** Mostra ou esconde a série da chave; `undefined` quando a legenda não alterna. */
  toggle: ((key: string) => void) | undefined;
}

/**
 * A legenda: uma lista com a amostra de cor e o nome de cada série. Com
 * `onToggle`, cada item é um botão que mostra e esconde a série
 * (`aria-pressed`); a escondida fica riscada, com a amostra de cor vazada.
 */
export function ChartLegend({
  slot,
  entries,
  onToggle,
  onHover,
  layout = "row",
  className,
  itemClassName,
  slotContent,
}: {
  slot: string;
  entries: readonly LegendEntry[];
  onToggle?: ((key: string) => void) | undefined;
  /** A série sob o ponteiro ou o foco (a rosca destaca a fatia). */
  onHover?: ((key: string | null) => void) | undefined;
  layout?: "row" | "column";
  className?: string | undefined;
  itemClassName?: string | undefined;
  slotContent?: Slot<ChartLegendSlotVars> | undefined;
}) {
  return renderSlot(slotContent, { entries, toggle: onToggle }, () => (
    <ul
      data-slot={`${slot}-legend`}
      className={cn(
        "m-0 flex list-none p-0 text-meta text-muted-foreground",
        layout === "row"
          ? "flex-wrap items-center justify-center gap-x-4 gap-y-1"
          : "flex-col gap-1.5",
        className,
      )}
    >
      {entries.map((entry) => {
        const content = (
          <>
            <span
              aria-hidden
              className={cn(
                "size-2.5 shrink-0 rounded-[3px] border border-(--chart-swatch)",
                // A série escondida fica com a amostra vazada e o nome riscado:
                // o texto não apaga (segue AA), e a cor não é a única pista.
                !entry.hidden && "bg-(--chart-swatch)",
              )}
              style={{ "--chart-swatch": entry.color } as CSSProperties}
            />
            <span className={cn("min-w-0", entry.hidden && "line-through")}>{entry.label}</span>
            {entry.detail !== undefined && (
              <span className="ms-auto ps-3 text-foreground tabular-nums">{entry.detail}</span>
            )}
          </>
        );
        const itemClass = cn("flex min-w-0 items-center gap-2", itemClassName);
        return (
          <li
            key={entry.key}
            className={cn(layout === "column" && "flex")}
            onPointerEnter={onHover && (() => onHover(entry.key))}
            onPointerLeave={onHover && (() => onHover(null))}
          >
            {onToggle ? (
              <button
                type="button"
                data-slot={`${slot}-legend-item`}
                data-hidden={entry.hidden || undefined}
                aria-pressed={!entry.hidden}
                onClick={() => onToggle(entry.key)}
                onFocus={onHover && (() => onHover(entry.key))}
                onBlur={onHover && (() => onHover(null))}
                className={cn(
                  itemClass,
                  // Alvo de toque inteiro no ponteiro grosso, sem crescer a linha no mouse.
                  "-my-1 min-h-7 cursor-pointer rounded-sm px-1 transition-colors duration-(--duration-fast) ease-enter hover:text-foreground focus-visible:focus-outline pointer-coarse:min-h-11",
                  layout === "column" && "w-full",
                )}
              >
                {content}
              </button>
            ) : (
              <span
                data-slot={`${slot}-legend-item`}
                className={cn(itemClass, layout === "column" && "w-full")}
              >
                {content}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  ));
}

/** Uma linha da dica: a série, a cor e o valor já formatado. */
export interface TooltipRow {
  key: string;
  label: string;
  color: string;
  value: string;
}

/** O que o slot `tooltip` recebe. */
export interface ChartTooltipSlotVars<T> {
  /** O item (a categoria ou a fatia) sob o ponteiro ou o foco. */
  item: T;
  /** O rótulo da categoria. */
  label: string;
  /** As séries visíveis no item, com o valor formatado. */
  rows: readonly TooltipRow[];
}

/**
 * O conteúdo padrão da dica: o rótulo do item e uma linha por série, com a
 * amostra de cor e o valor. Na série única, a linha traz só o valor.
 */
export function ChartTooltipBody({
  title,
  rows,
  single = false,
}: {
  title: string;
  rows: readonly TooltipRow[];
  /** Série única: o nome da série não se repete em cada dica. */
  single?: boolean;
}) {
  return (
    <>
      <div className="mb-1 font-medium text-foreground">{title}</div>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {rows.map((row) => (
          <li key={row.key} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-[2px] bg-(--chart-swatch)"
              style={{ "--chart-swatch": row.color } as CSSProperties}
            />
            {!single && <span className="min-w-0 text-muted-foreground">{row.label}</span>}
            <span
              className={cn("font-medium text-foreground tabular-nums", !single && "ms-auto ps-3")}
            >
              {row.value}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * A dica do item ativo, presa ao lado do ponto dado (em px, dentro da área do
 * gráfico): vira para o outro lado quando passaria da borda. Decorativa
 * (`aria-hidden`): o leitor de tela ouve o anúncio e tem a tabela.
 */
export function ChartTooltip({
  slot,
  anchor,
  offset = 10,
  width,
  className,
  children,
}: {
  slot: string;
  /** O ponto de referência, em px a partir do canto da área do gráfico. */
  anchor: { x: number; y: number };
  /** A distância do ponto até a dica, para ela não cobrir a marca ativa. */
  offset?: number;
  /** A largura da área, para virar a dica antes da borda. */
  width: number;
  className?: string | undefined;
  children: ReactNode;
}) {
  const toEnd = anchor.x <= width / 2;
  return (
    <div
      data-slot={`${slot}-tooltip`}
      aria-hidden
      className={cn(
        "pointer-events-none absolute z-10 max-w-[70%] min-w-28 rounded-md border border-border bg-popover px-2.5 py-2 text-meta text-popover-foreground shadow-md",
        className,
      )}
      style={{
        top: anchor.y,
        ...(toEnd ? { left: anchor.x + offset } : { right: width - anchor.x + offset }),
      }}
    >
      {children}
    </div>
  );
}

/**
 * A tabela de dados equivalente ao gráfico: só para o leitor de tela (o
 * padrão) ou à vista, com `visible`. É o que dá os valores exatos a quem não
 * vê o desenho.
 */
export function ChartTable({
  slot,
  caption,
  columns,
  rows,
  footer,
  visible,
  className,
}: {
  slot: string;
  caption: string;
  /** Os cabeçalhos: a coluna das categorias e uma por série. */
  columns: readonly string[];
  /** Uma linha por categoria: o rótulo e os valores já formatados. */
  rows: ReadonlyArray<{ key: string; cells: readonly string[] }>;
  /** A linha de total (na rosca). */
  footer?: readonly string[] | undefined;
  visible: boolean;
  className?: string | undefined;
}) {
  const cell = "px-2 py-1.5 text-start first:ps-0 not-first:text-end not-first:tabular-nums";
  return (
    <table
      data-slot={`${slot}-table`}
      className={cn(
        visible ? "w-full border-collapse text-ui text-foreground" : "sr-only",
        className,
      )}
    >
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-border text-meta text-muted-foreground">
          {columns.map((column, index) => (
            <th key={index} scope="col" className={cn(cell, "font-medium")}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key} className="border-b border-border last:border-b-0">
            {row.cells.map((text, index) =>
              index === 0 ? (
                <th key={index} scope="row" className={cn(cell, "font-normal")}>
                  {text}
                </th>
              ) : (
                <td key={index} className={cell}>
                  {text}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
      {footer && (
        <tfoot>
          <tr className="border-t border-border font-medium">
            {footer.map((text, index) =>
              index === 0 ? (
                <th key={index} scope="row" className={cell}>
                  {text}
                </th>
              ) : (
                <td key={index} className={cell}>
                  {text}
                </td>
              ),
            )}
          </tr>
        </tfoot>
      )}
    </table>
  );
}

/** O gráfico sem dados: o texto do kit, ou o `empty` dado, no lugar do desenho. */
export function ChartEmpty({
  slot,
  height,
  className,
  children,
}: {
  slot: string;
  height: number;
  className?: string | undefined;
  children?: ReactNode;
}) {
  const { messages } = useKit();
  return (
    <div
      data-slot={`${slot}-empty`}
      className={cn(
        "flex items-center justify-center rounded-md border border-dashed border-border px-4 text-center text-ui text-muted-foreground",
        className,
      )}
      style={{ minHeight: height }}
    >
      {children ?? messages.chartEmpty}
    </div>
  );
}

/** O gráfico carregando: um bloco na altura do desenho, numa região que anuncia. */
export function ChartLoading({ height, label }: { height: number; label: string }) {
  const { messages } = useKit();
  return (
    <div role="status" aria-label={`${label}: ${messages.loading}`}>
      <Skeleton className="w-full rounded-md" style={{ height }} />
    </div>
  );
}

/**
 * O item ativo do gráfico (o que a dica mostra) e a navegação por teclado da
 * área: setas andam entre os itens, Home e End vão às pontas, Esc tira a
 * dica e Enter ou Espaço ativam o item. O movimento pelo teclado é anunciado
 * ao leitor de tela pelo `describe` do item.
 */
export function useChartActive({
  count,
  describe,
  onActivate,
}: {
  count: number;
  /** O texto lido quando o item fica ativo pelo teclado ("Mar: Receita R$ 48.200"). */
  describe: (index: number) => string;
  onActivate?: ((index: number) => void) | undefined;
}): {
  active: number | null;
  setActive: (index: number | null) => void;
  plotProps: {
    tabIndex: number;
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
    onBlur: () => void;
    onPointerLeave: () => void;
  };
} {
  const announce = useAnnounce();
  const [active, setActive] = useState<number | null>(null);
  const move = (index: number) => {
    const next = Math.min(count - 1, Math.max(0, index));
    setActive(next);
    announce(describe(next));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (count === 0) return;
    const current = active ?? -1;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        move(current + 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        move(current < 0 ? count - 1 : current - 1);
        break;
      case "Home":
        move(0);
        break;
      case "End":
        move(count - 1);
        break;
      case "Escape":
        setActive(null);
        return;
      case "Enter":
      case " ":
        if (active === null || !onActivate) return;
        onActivate(active);
        break;
      default:
        return;
    }
    event.preventDefault();
  };
  return {
    active: active !== null && active < count ? active : null,
    setActive,
    plotProps: {
      tabIndex: count === 0 ? -1 : 0,
      onKeyDown,
      onBlur: () => setActive(null),
      onPointerLeave: () => setActive(null),
    },
  };
}
