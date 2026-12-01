import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon } from "lucide-react";

import { formatNumber, type NumberFormat } from "../../../lib/format";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";

export interface MetricDelta {
  /** Diferença em relação ao período de comparação, na mesma unidade do valor. */
  value: number;
  /** Período de comparação ("vs. semana anterior"). */
  label?: string;
  /**
   * Qual direção é boa. Custo e duração melhoram para baixo (`down`);
   * execuções concluídas, para cima (`up`). Sem ela, a variação fica neutra.
   */
  goodWhen?: "up" | "down";
}

export interface MetricProps {
  label: string;
  /** Valor numérico; ausente ou inválido aparece como "—". */
  value: number | null | undefined;
  /** Mesmos formatos da coluna `number` da `DataTable`. */
  format: NumberFormat;
  delta?: MetricDelta;
  className?: string;
}

/**
 * Um número com nome: custo do mês, execuções, duração média. Algarismos
 * tabulares para alinhar em fileira; a variação diz a direção em texto, não só
 * na cor.
 */
export function Metric({ label, value, format, delta, className }: MetricProps) {
  const text = formatNumber(format, value);
  const { messages } = useKit();

  return (
    <dl data-slot="metric" className={cn("flex min-w-0 flex-col gap-1", className)}>
      <dt className="text-meta break-words text-muted-foreground">{label}</dt>
      <dd className="flex min-w-0 flex-col gap-1">
        <span className="text-heading tabular-nums text-foreground">
          {text ?? <span aria-label={messages.noValue}>—</span>}
        </span>
        {delta && <Delta delta={delta} format={format} />}
      </dd>
    </dl>
  );
}

function Delta({ delta, format }: { delta: MetricDelta; format: NumberFormat }) {
  const { messages } = useKit();
  const direction = delta.value > 0 ? "up" : delta.value < 0 ? "down" : "flat";
  const magnitude = formatNumber(format, Math.abs(delta.value));
  if (magnitude === undefined) return null;

  const Icon =
    direction === "up" ? ArrowUpRightIcon : direction === "down" ? ArrowDownRightIcon : MinusIcon;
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
        )}
      >
        <Icon aria-hidden className="size-3.5 shrink-0" />
        <span className="sr-only">{spoken}</span>
        <span aria-hidden className="tabular-nums">
          {`${sign}${magnitude}`}
        </span>
      </span>
      {delta.label && <span className="text-muted-foreground">{delta.label}</span>}
    </span>
  );
}
