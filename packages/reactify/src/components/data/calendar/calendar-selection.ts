import { eachDayOfInterval, isBefore } from "date-fns";
import { useState } from "react";

import { warnOnce } from "../../../lib/dev-warning";
import { useControllableState } from "../../../lib/use-controllable-state";
import type { CalendarProps, CalendarRange } from "./calendar";

// A seleção do `Calendar`: o valor de cada modo (controlado ou não) e as
// props de seleção do calendário de dentro. Interno da peça.

type SelectionInput = Pick<
  CalendarProps,
  | "selection"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "values"
  | "defaultValues"
  | "onValuesChange"
  | "range"
  | "defaultRange"
  | "onRangeChange"
  | "required"
  | "readonly"
  | "isDateDisabled"
>;

/** As props de seleção que o calendário de dentro recebe, por modo. */
export type CalendarSelectionProps =
  | { mode?: undefined }
  | { mode: "single"; selected: Date | undefined; onSelect: (date: Date | undefined) => void }
  | {
      mode: "multiple";
      selected: Date[];
      onSelect: (dates: Date[] | undefined) => void;
    }
  | {
      mode: "range";
      selected: { from: Date | undefined; to?: Date | undefined } | undefined;
      onSelect: (range: unknown, day: Date) => void;
    };

const NO_DATES: readonly Date[] = [];

// O par de props de cada modo; o de outro modo, escrito no uso, é engano.
const pairs = {
  single: ["value", "defaultValue", "onValueChange"],
  multiple: ["values", "defaultValues", "onValuesChange"],
  range: ["range", "defaultRange", "onRangeChange"],
} as const;

function warnWrongPair(input: SelectionInput, selection: NonNullable<CalendarProps["selection"]>) {
  if (process.env.NODE_ENV === "production") return;
  for (const [mode, props] of Object.entries(pairs)) {
    if (mode === selection) continue;
    const used = props.find((prop) => input[prop] !== undefined);
    if (!used) continue;
    const right = selection === "none" ? undefined : pairs[selection][0];
    warnOnce(
      `Calendar: \`${used}\` é do modo \`selection="${mode}"\`, e o modo em vigor é "${selection}". ` +
        (right ? `Use \`${right}\` ou troque o \`selection\`.` : `Passe \`selection="${mode}"\`.`),
    );
  }
}

/**
 * O valor de cada modo e as props de seleção do calendário. No `range`, o
 * primeiro clique guarda a ponta e o segundo entrega o intervalo em ordem;
 * `pendingStart` é a ponta à espera.
 */
export function useCalendarSelection(input: SelectionInput) {
  const { selection = "single", required = false, readonly = false, isDateDisabled } = input;
  warnWrongPair(input, selection);

  const [value, setValue] = useControllableState<Date | null>({
    value: input.value,
    defaultValue: input.defaultValue ?? null,
    onChange: input.onValueChange,
    name: "Calendar.value",
  });
  const [values, setValues] = useControllableState<readonly Date[]>({
    value: input.values,
    defaultValue: input.defaultValues ?? NO_DATES,
    onChange: (next) => input.onValuesChange?.([...next]),
    name: "Calendar.values",
  });
  const [range, setRange] = useControllableState<CalendarRange | null>({
    value: input.range,
    defaultValue: input.defaultRange ?? null,
    onChange: input.onRangeChange,
    name: "Calendar.range",
  });
  const [pendingStart, setPendingStart] = useState<Date>();

  const pickRangeDay = (day: Date) => {
    if (!pendingStart) {
      setPendingStart(day);
      return;
    }
    const [from, to] = isBefore(day, pendingStart) ? [day, pendingStart] : [pendingStart, day];
    // O intervalo não atravessa dia indisponível: o segundo clique recomeça dali.
    const blocked =
      isDateDisabled !== undefined &&
      eachDayOfInterval({ start: from, end: to }).some((date) => Boolean(isDateDisabled(date)));
    if (blocked) {
      setPendingStart(day);
      return;
    }
    setPendingStart(undefined);
    setRange({ from, to });
  };

  let props: CalendarSelectionProps = {};
  if (selection === "single") {
    props = {
      mode: "single",
      selected: value ?? undefined,
      onSelect: (date) => {
        if (readonly || (date === undefined && required)) return;
        setValue(date ?? null);
      },
    };
  } else if (selection === "multiple") {
    props = {
      mode: "multiple",
      selected: [...values],
      onSelect: (dates) => {
        if (!readonly) setValues(dates ?? NO_DATES);
      },
    };
  } else if (selection === "range") {
    props = {
      mode: "range",
      selected: pendingStart ? { from: pendingStart, to: undefined } : (range ?? undefined),
      onSelect: (_, day) => {
        if (!readonly) pickRangeDay(day);
      },
    };
  }
  return { props, pendingStart: selection === "range" ? pendingStart : undefined };
}
