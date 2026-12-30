import {
  createContext,
  useContext,
  type ComponentProps,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import type { DayButton, DayProps } from "react-day-picker";

import { progressToneTokens } from "../../../foundations/progress-colors";
import type { ClassNames } from "../../../lib/customization";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { CalendarDayButton } from "../../../primitives/calendar";
import type { CalendarDayState, CalendarMarker, CalendarPart, CalendarSize } from "./calendar";

// O dia do `Calendar`: a célula e o botão do primitivo com a marca do dia e o
// conteúdo livre. Interno da peça.

/** O que cada dia lê da peça. Vai por contexto: os componentes do dia têm de ser estáveis. */
export interface CalendarDayContextValue {
  size: CalendarSize;
  loading: boolean;
  classNames: ClassNames<CalendarPart> | undefined;
  markerOf: (date: Date) => CalendarMarker | undefined;
  renderDay: ((date: Date, state: CalendarDayState) => ReactNode) | undefined;
}

export const CalendarDayContext = createContext<CalendarDayContextValue | null>(null);

// Acima disso, a contagem não cabe na célula.
const MAX_COUNT = 99;

const markerDot = "rounded-full bg-(--calendar-marker) group-data-[selected=true]/day:bg-current";

// A marca do dia: um ponto e, no tamanho `lg`, a contagem ao lado. É só o
// desenho: quem diz o que há no dia é o nome acessível do botão.
function DayMarker({
  marker,
  size,
  className,
}: {
  marker: CalendarMarker;
  size: CalendarSize;
  className: string | undefined;
}) {
  const { formatCount } = useFormat();
  const style = {
    "--calendar-marker": `var(--${progressToneTokens[marker.color ?? "primary"]})`,
  } as CSSProperties;
  const count = marker.count;
  if (size === "lg" && count !== undefined && count > 0) {
    return (
      <span
        aria-hidden
        data-slot="calendar-marker"
        // A contagem sai pelo CSS (`attr`), não como texto do botão: o nome
        // acessível do dia traz o `label` da marca, e o texto visível do
        // botão segue sendo só o número do dia.
        data-count={count > MAX_COUNT ? `${formatCount(MAX_COUNT)}+` : formatCount(count)}
        style={style}
        // O `opacity` e o tamanho vencem os do texto secundário do botão do primitivo.
        className={cn(
          "flex items-center gap-1 text-meta! leading-none tabular-nums opacity-100! after:content-[attr(data-count)]",
          className,
        )}
      >
        <span className={cn("size-1.5 shrink-0", markerDot)} />
      </span>
    );
  }
  return (
    <span
      aria-hidden
      data-slot="calendar-marker"
      style={style}
      className={cn(
        "pointer-events-none absolute bottom-1 left-1/2 size-1 -translate-x-1/2 opacity-100!",
        markerDot,
        className,
      )}
    />
  );
}

// O lugar da marca enquanto as marcas do mês chegam: a grade não muda.
function PendingMarker({ className }: { className: string | undefined }) {
  return (
    <span
      aria-hidden
      data-slot="calendar-marker"
      data-pending=""
      className={cn(
        "pointer-events-none absolute bottom-1 left-1/2 size-1 -translate-x-1/2 animate-pulse rounded-full bg-muted-foreground/50 opacity-100! motion-reduce:animate-none",
        className,
      )}
    />
  );
}

/** O botão do dia: o do primitivo, com o conteúdo do `renderDay` e a marca. */
export function CalendarPieceDayButton(props: ComponentProps<typeof DayButton>) {
  const context = useContext(CalendarDayContext);
  const { day, modifiers, children } = props;
  if (!context) return <CalendarDayButton {...props} />;
  const marker = context.markerOf(day.date);
  const state: CalendarDayState = {
    selected: Boolean(modifiers.selected),
    today: Boolean(modifiers.today),
    outside: Boolean(modifiers.outside),
    disabled: Boolean(modifiers.disabled),
    marker,
  };
  return (
    // Sem a largura mínima do primitivo: no contêiner estreito a célula encolhe.
    <CalendarDayButton {...props} className={cn(props.className, "min-w-0")}>
      {context.renderDay ? context.renderDay(day.date, state) : children}
      {marker ? (
        <DayMarker marker={marker} size={context.size} className={context.classNames?.marker} />
      ) : (
        context.loading &&
        !modifiers.outside && <PendingMarker className={context.classNames?.marker} />
      )}
    </CalendarDayButton>
  );
}

/** A célula do dia: a da biblioteca, com o `data-slot` da peça e a marca de "tem algo". */
export function CalendarPieceDay({ day, modifiers: _modifiers, className, ...props }: DayProps) {
  const context = useContext(CalendarDayContext);
  const marked = context?.markerOf(day.date) !== undefined;
  return (
    <td
      {...(props as HTMLAttributes<HTMLTableCellElement>)}
      data-slot="calendar-day"
      data-marked={marked ? "" : undefined}
      className={cn(className, context?.classNames?.day)}
    />
  );
}
