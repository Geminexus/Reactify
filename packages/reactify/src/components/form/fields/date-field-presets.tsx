import { useRef, useState, type KeyboardEvent } from "react";
import { eachDayOfInterval, isAfter, isBefore, isSameDay, startOfDay } from "date-fns";

import type { DateRangePreset, DateRangeValue, FieldConfig } from "../field-types";
import { dateRangePreset, type DateRangePresetId } from "../../../lib/date-presets";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";

type DateFieldConfig = Extract<FieldConfig, { type: "date" }>;

/** Os atalhos do kit com `presets: true`, na ordem em que aparecem. */
const kitPresets: readonly DateRangePresetId[] = [
  "today",
  "last7Days",
  "last30Days",
  "thisMonth",
  "lastMonth",
  "thisYear",
];

interface ResolvedPreset {
  id: string;
  label: string;
  range: DateRangeValue;
  /** O período sai de `min` e `max` ou atravessa um dia bloqueado. */
  disabled: boolean;
}

/** O período cabe nos limites do campo e não atravessa dia de `isDateDisabled`. */
function fits(range: DateRangeValue, config: DateFieldConfig): boolean {
  if (config.min && isBefore(range.from, startOfDay(config.min))) return false;
  if (config.max && isAfter(range.to, startOfDay(config.max))) return false;
  const blocked = config.isDateDisabled;
  if (!blocked) return true;
  return !eachDayOfInterval({ start: range.from, end: range.to }).some((date) => blocked(date));
}

/** A lista de atalhos da config, já com o período de cada um a partir de `today`. */
function resolvePresets(
  config: DateFieldConfig,
  today: Date,
  labelOf: (preset: DateRangePresetId) => string,
): ResolvedPreset[] {
  const source: readonly DateRangePreset[] =
    config.presets === true
      ? kitPresets.map((id) => ({
          id,
          label: labelOf(id),
          range: (day: Date) => dateRangePreset(id, day),
        }))
      : config.presets || [];
  return source.map((preset) => {
    const picked = preset.range(today);
    // As pontas valem pelo dia: a hora que o app deixar passar não conta.
    const range = { from: startOfDay(picked.from), to: startOfDay(picked.to) };
    return { id: preset.id, label: preset.label, range, disabled: !fits(range, config) };
  });
}

const sameRange = (a: DateRangeValue | undefined, b: DateRangeValue) =>
  a !== undefined && isSameDay(a.from, b.from) && isSameDay(a.to, b.to);

/**
 * Os atalhos de período do campo de data com `range`: um grupo com uma parada
 * de Tab (as setas, o Home e o End andam dentro), ao lado do calendário a
 * partir de `sm` e acima dele, numa fila que rola de lado, em tela estreita.
 * O atalho cujo período é o valor fica marcado (peso e ✓, não só a cor).
 * Monta a cada abertura do popover: o "hoje" é o do momento em que abriu.
 */
export function DateRangePresets({
  config,
  value,
  onPick,
  classNames,
}: {
  config: DateFieldConfig;
  value: DateRangeValue | undefined;
  onPick: (range: DateRangeValue) => void;
  classNames: { presets?: string | undefined; preset?: string | undefined } | undefined;
}) {
  const { messages } = useKit();
  const [today] = useState(() => new Date());
  const presets = resolvePresets(config, today, messages.dateRangePresetLabel);
  const group = useRef<HTMLDivElement | null>(null);
  const { regionProps } = useScrollRegion<HTMLDivElement>({
    content: presets.length,
    focusable: false,
    itemSelector: "[data-slot=date-field-preset]",
  });
  const active = presets.find((preset) => !preset.disabled && sameRange(value, preset.range));
  // Uma parada de Tab: o atalho marcado, senão o primeiro que se escolhe.
  const tabStop = active ?? presets.find((preset) => !preset.disabled);

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const buttons = Array.from(
      group.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? [],
    );
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const targets: Record<string, number> = {
      ArrowDown: Math.min(index + 1, buttons.length - 1),
      ArrowUp: Math.max(index - 1, 0),
      [rtl ? "ArrowLeft" : "ArrowRight"]: Math.min(index + 1, buttons.length - 1),
      [rtl ? "ArrowRight" : "ArrowLeft"]: Math.max(index - 1, 0),
      Home: 0,
      End: buttons.length - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    buttons[target]?.focus();
  };

  if (presets.length === 0) return null;
  return (
    <div
      {...regionProps}
      ref={(node) => {
        group.current = node;
        regionProps.ref(node);
      }}
      role="group"
      aria-label={messages.dateRangePresets}
      data-slot="date-field-presets"
      onKeyDown={move}
      className={cn(
        regionProps.className,
        // Em tela estreita, a fila não alarga o popover: tem a largura do
        // calendário e rola de lado. A partir de `sm`, coluna ao lado dele.
        "flex w-0 min-w-full gap-1 overflow-x-auto border-b border-border p-1",
        "sm:w-auto sm:min-w-40 sm:flex-col sm:gap-0 sm:overflow-visible sm:border-e sm:border-b-0",
        classNames?.presets,
      )}
    >
      {presets.map((preset) => {
        const selected = preset === active;
        return (
          <button
            key={preset.id}
            type="button"
            aria-pressed={selected}
            disabled={preset.disabled}
            data-slot="date-field-preset"
            data-selected={selected || undefined}
            data-disabled={preset.disabled || undefined}
            tabIndex={preset === tabStop ? 0 : -1}
            onClick={() => onPick(preset.range)}
            className={cn(
              // 44px no toque; a altura da opção da densidade a partir de `sm`.
              "flex min-h-11 shrink-0 cursor-default items-center justify-between gap-3 rounded-sm px-3 text-ui font-normal whitespace-nowrap outline-hidden select-none sm:min-h-(--density-option-height) sm:px-2",
              "hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground",
              "data-selected:font-semibold disabled:text-muted-foreground disabled:opacity-60 disabled:hover:bg-transparent",
              classNames?.preset,
            )}
          >
            {preset.label}
            {selected && <KitIcon name="check" className="size-4 text-primary" />}
          </button>
        );
      })}
    </div>
  );
}
