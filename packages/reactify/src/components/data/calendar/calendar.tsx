import { useMemo, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";
import { getDefaultClassNames, labelDayButton, type DayPickerProps } from "react-day-picker";

import type { KitTone } from "../../../foundations/vocabulary";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Calendar as CalendarGrid, calendarLocale } from "../../../primitives/calendar";
import {
  CalendarDayContext,
  CalendarPieceDay,
  CalendarPieceDayButton,
  type CalendarDayContextValue,
} from "./calendar-day";
import { useCalendarSelection } from "./calendar-selection";

/**
 * As partes do `Calendar` que aceitam classe em `classNames`: `grid` (o
 * calendário de dentro: a navegação e os meses), `day` (a célula de cada dia)
 * e `marker` (a marca do dia). A raiz é o `className`.
 */
export const calendarParts = ["grid", "day", "marker"] as const;
export type CalendarPart = (typeof calendarParts)[number];

/** Os `data-*` de estado do `Calendar`, para estilo por CSS. */
export const calendarStates = [
  {
    part: "root",
    attr: "data-selection",
    values: ["none", "single", "multiple", "range"],
    when: "O modo de seleção em vigor (`selection`).",
  },
  { part: "root", attr: "data-size", values: ["md", "lg"], when: "O tamanho em vigor (`size`)." },
  { part: "root", attr: "data-full-width", when: "A grade ocupa a largura do contêiner." },
  { part: "root", attr: "data-loading", when: "As marcas do mês estão chegando (`loading`)." },
  { part: "root", attr: "data-readonly", when: "Mostra a seleção sem deixar mudar (`readonly`)." },
  { part: "root", attr: "data-disabled", when: "O calendário inteiro está desabilitado." },
  {
    part: "root",
    attr: "data-range-pending",
    when: "No `range`, a primeira ponta foi escolhida e falta a segunda.",
  },
  { part: "day", attr: "data-today", values: ["true"], when: "O dia de hoje." },
  { part: "day", attr: "data-selected", values: ["true"], when: "O dia está escolhido." },
  { part: "day", attr: "data-outside", values: ["true"], when: "Dia do mês vizinho." },
  { part: "day", attr: "data-disabled", values: ["true"], when: "Dia que não pode ser escolhido." },
  { part: "day", attr: "data-marked", when: "O dia tem marca (`getDayMarker`)." },
  { part: "marker", attr: "data-pending", when: "O lugar da marca enquanto `loading`." },
  {
    part: "marker",
    attr: "data-count",
    when: 'A contagem da marca, já formatada, no `size="lg"` (o CSS a desenha).',
  },
] as const satisfies readonly StateAttribute<CalendarPart>[];

/** O modo de seleção: nada (só exibe), um dia, vários dias ou um intervalo. */
export type CalendarSelection = "none" | "single" | "multiple" | "range";

/** O tamanho da célula: `md` (padrão) ou `lg`, que mostra a contagem da marca. */
export type CalendarSize = "md" | "lg";

/** Um intervalo de dias, com as duas pontas, em ordem. */
export interface CalendarRange {
  from: Date;
  to: Date;
}

/** A marca de um dia que tem algo: entregas, vencimentos, tarefas. */
export interface CalendarMarker {
  /**
   * O que o dia tem, em texto ("3 entregas"): entra no nome acessível do dia,
   * depois da data. Sem ele, a marca é só visual.
   */
  label?: string | undefined;
  /** Quantos; aparece ao lado do ponto no tamanho `lg` (até 99). */
  count?: number | undefined;
  /** O tom do ponto. Padrão: `primary`. A cor nunca é a única pista: escreva o `label`. */
  color?: KitTone | undefined;
}

/** O estado de um dia, como o `renderDay` o recebe. */
export interface CalendarDayState {
  selected: boolean;
  today: boolean;
  /** Dia do mês vizinho, mostrado para completar a semana. */
  outside: boolean;
  disabled: boolean;
  marker: CalendarMarker | undefined;
}

export interface CalendarOwnProps {
  /**
   * O que o calendário seleciona. `single` (padrão): um dia, em `value`.
   * `multiple`: vários dias, em `values`. `range`: um intervalo, em `range`
   * (o primeiro clique marca uma ponta e o segundo fecha). `none`: só exibe.
   */
  selection?: CalendarSelection | undefined;
  /** O dia escolhido no `single` (controlado). `null`: nenhum. */
  value?: Date | null | undefined;
  /** O dia escolhido no início, no `single` (não controlado). */
  defaultValue?: Date | null | undefined;
  /** Chamado com o dia escolhido no `single`; `null` ao desmarcar. */
  onValueChange?: ((value: Date | null) => void) | undefined;
  /** Os dias escolhidos no `multiple` (controlado). */
  values?: readonly Date[] | undefined;
  /** Os dias escolhidos no início, no `multiple` (não controlado). */
  defaultValues?: readonly Date[] | undefined;
  /** Chamado com os dias escolhidos no `multiple`. */
  onValuesChange?: ((values: Date[]) => void) | undefined;
  /** O intervalo escolhido no `range` (controlado). `null`: nenhum. */
  range?: CalendarRange | null | undefined;
  /** O intervalo escolhido no início, no `range` (não controlado). */
  defaultRange?: CalendarRange | null | undefined;
  /** Chamado com o intervalo fechado, as pontas em ordem. */
  onRangeChange?: ((range: CalendarRange | null) => void) | undefined;
  /** No `single`, clicar no dia escolhido não o desmarca. */
  required?: boolean | undefined;
  /** O primeiro dia que pode ser escolhido; a navegação para nele. */
  min?: Date | undefined;
  /** O último dia que pode ser escolhido; a navegação para nele. */
  max?: Date | undefined;
  /**
   * Dias que não podem ser escolhidos. Devolva `true` ou o motivo em texto
   * ("Sem entrega aos domingos"), que entra no nome acessível do dia.
   */
  isDateDisabled?: ((date: Date) => boolean | string) | undefined;
  /** O mês à vista (controlado). */
  month?: Date | undefined;
  /** O mês em que abre (não controlado). Padrão: o do valor escolhido ou o de hoje. */
  defaultMonth?: Date | undefined;
  /** Chamado quando o mês à vista muda: a hora de buscar as marcas do mês. */
  onMonthChange?: ((month: Date) => void) | undefined;
  /**
   * Quantos meses mostrar (padrão 1). Ficam lado a lado quando cabem no
   * contêiner e, quando não, um abaixo do outro.
   */
  numberOfMonths?: number | undefined;
  /** A marca de um dia que tem algo; `undefined` para o dia sem nada. */
  getDayMarker?: ((date: Date) => CalendarMarker | undefined | null) | undefined;
  /**
   * O conteúdo da célula no lugar do número do dia; a marca segue por baixo.
   * Mantenha o número do dia no texto: o nome acessível do botão é a data.
   */
  renderDay?: ((date: Date, state: CalendarDayState) => ReactNode) | undefined;
  /** As marcas do mês estão chegando: a grade fica, com o lugar de cada marca pulsando. */
  loading?: boolean | undefined;
  /** Mostra a seleção sem deixar mudar; os dias seguem navegáveis. */
  readonly?: boolean | undefined;
  /** Desabilita os dias e a navegação. */
  disabled?: boolean | undefined;
  /**
   * O tamanho da célula. `md` (padrão): 44px no toque e 32px a partir de
   * `md`, com a marca em ponto. `lg`: 44px no toque e 48px a partir de `md`,
   * com a contagem da marca ao lado do ponto (a agenda do mês).
   */
  size?: CalendarSize | undefined;
  /**
   * A grade ocupa a largura do contêiner, com as células crescendo juntas, até
   * o dobro do tamanho delas.
   */
  fullWidth?: boolean | undefined;
  /** Mostra os dias dos meses vizinhos que completam a semana. Padrão: `true`. */
  showOutsideDays?: boolean | undefined;
  /** O dia que conta como hoje (padrão: o do relógio); para teste e exemplo com data fixa. */
  today?: Date | undefined;
  /** O dia em que a semana começa (0 é domingo). Padrão: o do `locale`. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** O nome do calendário para o leitor de tela ("Data da entrega"). */
  label?: string | undefined;
  /** Classe da raiz. */
  className?: string | undefined;
  /** Classes das partes (`calendarParts`). */
  classNames?: ClassNames<CalendarPart> | undefined;
}

export type CalendarProps = CalendarOwnProps &
  KitCommonProps &
  Omit<ComponentPropsWithRef<"div">, keyof CalendarOwnProps | "children" | "defaultValue">;

const sizeClasses: Record<CalendarSize, string> = {
  // O do primitivo: 44px no toque, 32px a partir de `md`.
  md: "",
  lg: "md:[--cell-size:--spacing(12)]",
};

// Os componentes do dia são estáveis: um tipo novo a cada render remontaria
// os dias (e o foco de quem está neles). O que muda vai por contexto.
const dayComponents: DayPickerProps["components"] = {
  // A raiz do calendário de dentro é a parte `grid` da peça.
  Root: ({ rootRef, ...props }) => <div data-slot="calendar-grid" ref={rootRef} {...props} />,
  Day: CalendarPieceDay,
  DayButton: CalendarPieceDayButton,
};

// As classes que a peça troca no calendário de dentro: os meses lado a lado
// quando cabem (e um abaixo do outro quando não), pela largura do contêiner.
function gridClassNames(fullWidth: boolean): DayPickerProps["classNames"] {
  const defaults = getDefaultClassNames();
  return {
    root: cn(fullWidth ? "w-full" : "w-fit max-w-full", defaults.root),
    months: cn("relative flex flex-wrap gap-4", defaults.months),
    // A largura de sete células; em contêiner mais estreito que isso, o mês
    // encolhe junto (as células ficam um pouco menores, nada é cortado).
    month: cn(
      "flex max-w-full min-w-0 flex-col gap-4",
      fullWidth ? "flex-1 basis-[calc(var(--cell-size)*7)]" : "w-[calc(var(--cell-size)*7)]",
      defaults.month,
    ),
  };
}

// O teto da grade no `fullWidth`: cada mês com células de até duas vezes o
// tamanho, mais o vão entre os meses e o respiro da grade.
function fullWidthLimit(months: number): CSSProperties {
  return {
    maxWidth: `calc(var(--cell-size) * ${14 * months} + ${months - 1}rem + 1.5rem)`,
  };
}

// O mês em que abre, sem `defaultMonth`: o do valor escolhido.
function initialMonth(props: CalendarOwnProps): Date | undefined {
  return (
    props.defaultMonth ??
    props.value ??
    props.defaultValue ??
    props.range?.from ??
    props.defaultRange?.from ??
    props.values?.[0] ??
    props.defaultValues?.[0] ??
    undefined
  );
}

/**
 * O calendário solto na página, fora do campo de data: escolher o dia de uma
 * entrega, os dias de uma escala ou o período de um relatório, e a agenda do
 * mês, com a marca dos dias que têm algo (`getDayMarker`) e a lista do dia
 * escolhido ao lado, que é do app. Num formulário, use o campo `date`
 * (`DateField`), que digita e abre o calendário num popover.
 *
 * O modo é o `selection`, e cada modo tem o próprio par de props: `value` no
 * `single`, `values` no `multiple` e `range` no `range`, todos controlados ou
 * não. O idioma, o início da semana e os nomes vêm do `locale` do
 * `KitProvider`. O rótulo do mês abre a grade de meses e de anos.
 *
 * `size`, `fullWidth`, `numberOfMonths`, `showOutsideDays`, `className` e
 * `classNames` aceitam padrão pelo `KitDefaults` (chave `Calendar`).
 *
 * @example
 * <Calendar value={day} onValueChange={setDay} />
 */
export function Calendar(allProps: CalendarProps) {
  const {
    selection = "single",
    value,
    defaultValue,
    onValueChange,
    values,
    defaultValues,
    onValuesChange,
    range,
    defaultRange,
    onRangeChange,
    required,
    min,
    max,
    isDateDisabled,
    month,
    defaultMonth: _defaultMonth,
    onMonthChange,
    numberOfMonths = 1,
    getDayMarker,
    renderDay,
    loading = false,
    readonly = false,
    disabled = false,
    size = "md",
    fullWidth = false,
    showOutsideDays = true,
    today,
    weekStartsOn,
    label,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Calendar", allProps);
  const { locale: kitLocale, dateLocale, messages } = useKit();
  const locale = dateLocale ?? calendarLocale(kitLocale);
  const { props: selectionProps, pendingStart } = useCalendarSelection({
    selection,
    value,
    defaultValue,
    onValueChange,
    values,
    defaultValues,
    onValuesChange,
    range,
    defaultRange,
    onRangeChange,
    required,
    readonly,
    isDateDisabled,
  });

  const dayContext = useMemo<CalendarDayContextValue>(
    () => ({
      size,
      loading,
      classNames,
      markerOf: (date) => {
        const marker = getDayMarker?.(date) ?? undefined;
        if (process.env.NODE_ENV !== "production" && marker && !marker.label) {
          warnOnce(
            'Calendar: a marca do dia veio sem `label`, e o leitor de tela não sabe o que o dia tem. Devolva `{ label: "3 entregas" }` no `getDayMarker`.',
          );
        }
        return marker;
      },
      renderDay,
    }),
    [size, loading, classNames, getDayMarker, renderDay],
  );

  // O que o dia tem e por que não pode ser escolhido entram no nome dele, depois da data.
  const labels: DayPickerProps["labels"] = {
    labelDayButton: (date, modifiers, options, dateLib) => {
      const localeLabel = locale.labels?.labelDayButton;
      const base =
        typeof localeLabel === "function"
          ? localeLabel(date, modifiers, options, dateLib)
          : labelDayButton(date, modifiers, options, dateLib);
      const reason = isDateDisabled?.(date);
      return [base, dayContext.markerOf(date)?.label, typeof reason === "string" ? reason : ""]
        .filter(Boolean)
        .join(", ");
    },
  };

  const unavailable = [
    ...(min ? [{ before: min }] : []),
    ...(max ? [{ after: max }] : []),
    ...(isDateDisabled ? [(date: Date) => Boolean(isDateDisabled(date))] : []),
  ];

  return (
    <div
      role="group"
      aria-label={label}
      {...rest}
      aria-busy={loading || undefined}
      data-slot="calendar"
      data-selection={selection}
      data-size={size}
      data-full-width={fullWidth ? "" : undefined}
      data-loading={loading ? "" : undefined}
      data-readonly={readonly ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-range-pending={pendingStart ? "" : undefined}
      className={cn("min-w-0", fullWidth ? "w-full" : "w-fit max-w-full", className)}
    >
      <CalendarDayContext value={dayContext}>
        <CalendarGrid
          {...selectionProps}
          className={cn(sizeClasses[size], classNames?.grid)}
          // Com `fullWidth`, a célula cresce até o dobro: além disso o número se perde na caixa.
          style={fullWidth ? fullWidthLimit(numberOfMonths) : undefined}
          classNames={gridClassNames(fullWidth)}
          components={dayComponents}
          labels={labels}
          month={month}
          defaultMonth={initialMonth(allProps)}
          onMonthChange={onMonthChange}
          startMonth={min}
          endMonth={max}
          numberOfMonths={numberOfMonths}
          showOutsideDays={showOutsideDays}
          today={today}
          weekStartsOn={weekStartsOn}
          disabled={disabled ? true : unavailable}
          disableNavigation={disabled}
        />
      </CalendarDayContext>
      {loading && <span className="sr-only">{messages.loading}</span>}
    </div>
  );
}
