import type { NumberFormat } from "../../../lib/format";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import { useFormat } from "../../../lib/use-format";

export interface MetricDelta {
  /** Diferença em relação ao período de comparação, na mesma unidade do valor. */
  value: number;
  /** Período de comparação ("vs. semana anterior"). */
  label?: string;
  /**
   * Qual direção é boa. Tempo de atendimento e devoluções melhoram para baixo
   * (`down`); pedidos e receita, para cima (`up`). Sem ela, a variação fica
   * neutra.
   */
  goodWhen?: "up" | "down";
}

export interface MetricProps {
  /** O que o número mede ("Receita no mês", "Pedidos em aberto"). */
  label: string;
  /** Valor numérico; ausente ou inválido aparece como "—". */
  value: number | null | undefined;
  /**
   * Mesmos formatos da coluna `number` da `DataTable`, no `locale` e na
   * `currency` do `KitProvider`.
   */
  format: NumberFormat;
  /**
   * Variação contra um período anterior: `value` (no mesmo `format`),
   * `label` ("vs. mês anterior") e `goodWhen` (`up` ou `down`), que pinta a
   * seta de bom ou ruim. Sem `goodWhen`, a seta fica neutra.
   */
  delta?: MetricDelta;
  /** Classes extras na raiz da métrica (o `dl`). */
  className?: string;
  /**
   * Classes por parte (`metricParts`): `label` (o nome), `value` (o número)
   * e `trend` (o selo da variação, com a seta). Sem `delta`, `trend` não
   * aparece.
   */
  classNames?: ClassNames<MetricPart>;
}

/** As partes da Metric que aceitam classe em `classNames`. */
export const metricParts = ["label", "value", "trend"] as const;
export type MetricPart = (typeof metricParts)[number];

/**
 * Um número com nome: receita do mês, pedidos, tempo médio de atendimento.
 * Algarismos tabulares para alinhar em fileira; a variação diz a direção em
 * texto, não só na cor.
 *
 * Partes (`metricParts`): `label`, `value` e `trend`; a raiz segue no
 * `className`. `className` e `classNames` aceitam padrão pelo `KitProvider`
 * e pelo `KitDefaults` (chave `Metric`) e somam às da instância.
 */
export function Metric(allProps: MetricProps) {
  const { label, value, format, delta, className, classNames } = useKitDefaults("Metric", allProps);
  const { formatNumber } = useFormat();
  const text = formatNumber(format, value);
  const { messages } = useKit();

  return (
    <dl data-slot="metric" className={cn("flex min-w-0 flex-col gap-1", className)}>
      <dt className={cn("text-meta break-words text-muted-foreground", classNames?.label)}>
        {label}
      </dt>
      <dd className="flex min-w-0 flex-col gap-1">
        <span className={cn("text-heading tabular-nums text-foreground", classNames?.value)}>
          {text ?? <span aria-label={messages.noValue}>—</span>}
        </span>
        {delta && <Delta delta={delta} format={format} className={classNames?.trend} />}
      </dd>
    </dl>
  );
}

function Delta({
  delta,
  format,
  className,
}: {
  delta: MetricDelta;
  format: NumberFormat;
  className?: string;
}) {
  const { messages } = useKit();
  const { formatNumber } = useFormat();
  const direction = delta.value > 0 ? "up" : delta.value < 0 ? "down" : "flat";
  const magnitude = formatNumber(format, Math.abs(delta.value));
  if (magnitude === undefined) return null;

  const trendIcon =
    direction === "up" ? "trendUp" : direction === "down" ? "trendDown" : "trendFlat";
  const good = direction !== "flat" && delta.goodWhen !== undefined && direction === delta.goodWhen;
  const bad = direction !== "flat" && delta.goodWhen !== undefined && direction !== delta.goodWhen;
  const sign = direction === "up" ? "+" : direction === "down" ? "−" : "";
  const spoken =
    direction === "up"
      ? messages.metricIncrease(magnitude)
      : direction === "down"
        ? messages.metricDecrease(magnitude)
        : messages.metricNoChange;

  return (
    // O período fica fora do selo e quebra linha: nunca é cortado.
    <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-meta">
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-px",
          good && "bg-state-success text-state-success-foreground",
          bad && "bg-state-danger text-state-danger-foreground",
          !good && !bad && "bg-muted text-muted-foreground",
          className,
        )}
      >
        <KitIcon name={trendIcon} className="[&_svg]:size-3.5!" />
        <span className="sr-only">{spoken}</span>
        <span aria-hidden className="tabular-nums">
          {`${sign}${magnitude}`}
        </span>
      </span>
      {delta.label && <span className="text-muted-foreground">{delta.label}</span>}
    </span>
  );
}
