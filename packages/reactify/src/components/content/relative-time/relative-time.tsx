import type { ComponentPropsWithRef } from "react";

import { toLocalDate, type DateFormat, type RelativeTimeStyle } from "../../../lib/format";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useFormat } from "../../../lib/use-format";
import { useNow } from "../../../lib/use-now";
import { cn } from "../../../lib/utils";
import { Tooltip } from "../../overlay/tooltip/tooltip";

export interface RelativeTimeProps
  extends
    Omit<ComponentPropsWithRef<"time">, "children" | "dateTime" | "className">,
    KitCommonProps {
  /** A data: `Date`, timestamp em ms ou texto ISO 8601. */
  value: Date | number | string;
  /** Por extenso ("há 5 minutos") ou curto ("há 5 min."). Padrão: `"long"`. */
  length?: RelativeTimeStyle | undefined;
  /**
   * A data completa, mostrada na dica e antes de o navegador assumir: só o
   * dia ou dia e hora. Padrão: `"datetime"`.
   *
   * @default "datetime"
   */
  format?: Exclude<DateFormat, "time"> | undefined;
  /**
   * A partir de quantos milissegundos de distância a peça mostra a data
   * completa no lugar do tempo relativo ("12/03/2026" em vez de "há 9
   * meses"). Sem ele, sempre relativo.
   */
  absoluteAfter?: number | undefined;
  /**
   * O instante de comparação, fixo: com ele a peça não usa o relógio (não se
   * atualiza) e desenha o tempo relativo já no servidor. Serve ao relatório
   * "em relação ao fechamento", ao teste e à story. Sem ele, agora.
   */
  now?: Date | number | undefined;
  /** De quanto em quanto tempo o texto se atualiza, em ms. Padrão: 30000. */
  interval?: number | undefined;
  /** Mostra a data completa numa dica, no mouse e no toque longo. Padrão: `true`. */
  tooltip?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
}

/**
 * Quanto tempo faz, ou falta, desde uma data: "há 5 minutos", "ontem", "em 3
 * dias". O texto se atualiza sozinho e segue o `locale` do `KitProvider`; a
 * data completa fica na dica e no `dateTime` do `<time>`. No servidor e antes
 * de hidratar, a peça desenha a data completa (a hora do servidor não é a da
 * pessoa), e troca para o relativo no navegador.
 *
 * Fora de componente, use `formatRelative` (de `helpers`) ou o do `useFormat`.
 *
 * @example
 * <RelativeTime value={order.createdAt} />
 */
export function RelativeTime(props: RelativeTimeProps) {
  const {
    value,
    length = "long",
    format = "datetime",
    absoluteAfter,
    now: nowProp,
    interval,
    tooltip = true,
    className,
    ...rest
  } = useKitDefaults("RelativeTime", props);
  const { formatDate, formatRelative } = useFormat();
  const clock = useNow(interval);
  const fixed = nowProp === undefined ? undefined : new Date(nowProp).getTime();
  const now = fixed !== undefined && !Number.isNaN(fixed) ? fixed : clock;
  // `yyyy-MM-dd` é a meia-noite local, como no `formatDate`.
  const parsed = toLocalDate(value) ?? new Date(value);
  const valid = !Number.isNaN(parsed.getTime());
  if (!valid) {
    if (process.env.NODE_ENV !== "production") {
      console.error(
        `RelativeTime: \`value\` não é uma data (recebeu ${String(value)}). Passe um Date, um timestamp em ms ou um texto ISO 8601.`,
      );
    }
    return null;
  }
  const full = formatDate(parsed, format);
  const far =
    absoluteAfter !== undefined && now !== undefined
      ? Math.abs(parsed.getTime() - now) >= absoluteAfter
      : false;
  const relative =
    now === undefined || far ? undefined : formatRelative(parsed, { now, style: length });
  const time = (
    <time
      {...rest}
      data-slot="relative-time"
      dateTime={parsed.toISOString()}
      // A data completa sai no fuso de quem desenha: o servidor e o navegador
      // podem discordar até a peça trocar para o tempo relativo.
      suppressHydrationWarning
      className={cn("tabular-nums", className)}
    >
      {relative ?? full}
    </time>
  );
  // Quando o texto já é a data completa, a dica só o repetiria.
  if (!tooltip || relative === undefined) return time;
  return <Tooltip content={full}>{time}</Tooltip>;
}
