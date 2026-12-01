import { cva } from "class-variance-authority";
import {
  CircleCheckIcon,
  CircleDotIcon,
  CircleMinusIcon,
  HourglassIcon,
  LoaderCircleIcon,
  OctagonXIcon,
  type LucideIcon,
} from "lucide-react";

import { cn } from "../../../lib/utils";

/** Tom de um estado. Fecha o conjunto: a tela mapeia o valor do contrato para um destes. */
export type StatusTone = "neutral" | "running" | "waiting" | "success" | "danger" | "muted";

export interface StatusBadgeProps {
  tone: StatusTone;
  /** O estado em palavras ("Executando", "Falhou"); a cor nunca é a única pista. */
  label: string;
  /**
   * Carimbo: caixa alta, fio em volta e peso maior, como o carimbo de uma
   * etapa no talão. Para o estado de um pedido (execução, aprovação); sem
   * ele, um selo discreto para atributos.
   */
  stamp?: boolean;
  className?: string;
}

// `danger` usa a via rosada de erro, nunca o vermelho da marca (que é o da
// ação principal). `waiting` é a via amarela; `running`, o azul de andamento.
// O ícone fica centrado na primeira linha do rótulo (1lh menos os 14px do
// ícone, dividido por dois): com o rótulo quebrado, ele não desce para o meio.
const statusBadgeVariants = cva(
  "inline-flex max-w-full items-start gap-1.5 rounded-full [&_svg]:mt-[calc((1lh_-_0.875rem)/2)] [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        neutral: "bg-muted text-foreground",
        running: "bg-state-progress text-state-progress-foreground",
        waiting: "bg-state-warning text-state-warning-foreground",
        success: "bg-state-success text-state-success-foreground",
        danger: "bg-state-danger text-state-danger-foreground",
        muted: "bg-transparent text-muted-foreground",
      },
      stamp: {
        // Fio de 1px na cor da tinta do estado: o contorno do carimbo.
        true: "border border-current/60 px-1.5 py-px text-caption uppercase",
        false: "border border-transparent px-1.5 py-0.5 text-meta font-medium",
      },
    },
    compoundVariants: [
      // Sem fundo, o tom apagado precisa do fio do tema para não sumir.
      { tone: "muted", stamp: false, className: "border-border" },
    ],
  },
);

const toneIcons: Record<StatusTone, LucideIcon> = {
  neutral: CircleDotIcon,
  running: LoaderCircleIcon,
  waiting: HourglassIcon,
  success: CircleCheckIcon,
  danger: OctagonXIcon,
  muted: CircleMinusIcon,
};

/**
 * Estado de um pedido, etapa ou recurso: ícone e texto num tom chapado. O
 * rótulo vem da tela (rótulos do contrato), o kit só dá a forma. O rótulo nunca
 * é cortado: sem espaço, quebra linha. Numa linha flex ao lado de texto que pode
 * truncar, passe `shrink-0` para o texto vizinho ceder o espaço.
 */
export function StatusBadge({ tone, label, stamp = false, className }: StatusBadgeProps) {
  const Icon = toneIcons[tone];
  return (
    <span
      data-slot="status-badge"
      data-tone={tone}
      className={cn(statusBadgeVariants({ tone, stamp }), className)}
    >
      <Icon
        aria-hidden
        className={cn(
          tone === "running" && "animate-spin [animation-duration:2.4s] motion-reduce:animate-none",
        )}
      />
      <span className="min-w-0 break-words">{label}</span>
    </span>
  );
}
