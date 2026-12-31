import { useLayoutEffect, useMemo, useRef, type KeyboardEvent, type RefObject } from "react";

import { KitIcon } from "../../../lib/kit-icon";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { secondsOf, writeShown, type Clock, type ClockFormat } from "./time-clock";

// O relógio do locale e a lista de horários, divididos entre o campo de hora
// e o de data e hora. Interno.

/** O relógio do `locale`: 12 horas quando a hora 13 não aparece como "13". */
export function useClockFormat(config: {
  hourCycle?: 12 | 24 | undefined;
  seconds?: boolean | undefined;
}): ClockFormat {
  const { formatDate } = useFormat();
  return useMemo(() => {
    const sample = formatDate(new Date(2000, 0, 1, 13, 0), "time") ?? "13:00";
    const hour12 = config.hourCycle ? config.hourCycle === 12 : !sample.includes("13");
    return { hour12, seconds: config.seconds === true };
  }, [formatDate, config.hourCycle, config.seconds]);
}

/**
 * A lista de horários do painel: um `listbox` com um horário por linha. O
 * foco entra no horário do valor (ou no primeiro a partir dele); as setas, o
 * Home e o End andam, e Enter ou clique escolhem.
 */
export function TimeOptions({
  times,
  current,
  format,
  labelledBy,
  focusRef,
  onPick,
  className,
  listClassName,
  slot = "time-field",
}: {
  times: readonly Clock[];
  current: Clock | undefined;
  format: ClockFormat;
  labelledBy: string;
  /** O horário que recebe o foco ao abrir. */
  focusRef: RefObject<HTMLButtonElement | null>;
  onPick: (clock: Clock) => void;
  className?: string;
  /** A classe da caixa da lista (a altura, quando o painel a decide). */
  listClassName?: string;
  /** O prefixo dos `data-slot` (`${slot}-list`, `${slot}-option`). */
  slot?: string;
}) {
  const at = current ? secondsOf(current) : undefined;
  // Onde o foco entra: o horário do valor, senão o primeiro depois dele.
  const found = at === undefined ? 0 : times.findIndex((time) => secondsOf(time) >= at);
  const start = found === -1 ? times.length - 1 : found;
  const list = useRef<HTMLDivElement>(null);

  // O horário de partida fica à vista ao abrir (a lista do dia inteiro rola).
  useLayoutEffect(() => {
    focusRef.current?.scrollIntoView?.({ block: "center" });
  }, [focusRef]);

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const options = Array.from(
      list.current?.querySelectorAll<HTMLButtonElement>("[role=option]") ?? [],
    );
    const index = options.indexOf(document.activeElement as HTMLButtonElement);
    const targets: Record<string, number> = {
      ArrowDown: Math.min(index + 1, options.length - 1),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: options.length - 1,
      PageDown: Math.min(index + 6, options.length - 1),
      PageUp: Math.max(index - 6, 0),
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    options[target]?.focus();
  };

  return (
    <div
      ref={list}
      role="listbox"
      aria-labelledby={labelledBy}
      data-slot={`${slot}-list`}
      onKeyDown={move}
      className={cn("flex max-h-64 flex-col overflow-y-auto p-1", listClassName)}
    >
      {times.map((time, index) => {
        const selected = at !== undefined && secondsOf(time) === at;
        return (
          <button
            key={secondsOf(time)}
            ref={index === start ? focusRef : undefined}
            type="button"
            role="option"
            aria-selected={selected}
            data-slot={`${slot}-option`}
            data-selected={selected || undefined}
            // Uma parada de Tab para a lista; as setas andam dentro.
            tabIndex={index === start ? 0 : -1}
            onClick={() => onPick(time)}
            className={cn(
              "flex min-h-(--density-option-height) shrink-0 cursor-default items-center rounded-sm px-2 text-ui font-normal tabular-nums outline-hidden select-none",
              // O foco entra pela lista ao abrir (também depois de um clique): o horário em foco fica marcado.
              "hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
              // O horário do valor: peso e ✓ (a cor nunca é a única pista).
              "justify-between gap-3 data-selected:font-semibold",
              className,
            )}
          >
            {writeShown(time, format)}
            {selected && <KitIcon name="check" className="size-4 text-primary" />}
          </button>
        );
      })}
    </div>
  );
}
