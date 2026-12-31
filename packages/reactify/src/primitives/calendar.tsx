"use client";

import * as React from "react";
import {
  DayPicker,
  getDefaultClassNames,
  labelDayButton,
  type DayButton,
  type DayPickerLocale,
  type DayPickerProps,
} from "react-day-picker";
import { enUS, es, pt, ptBR } from "react-day-picker/locale";
import { format, isAfter, isBefore, isSameMonth, isSameYear, startOfMonth } from "date-fns";
import { assignRef } from "../lib/assign-ref";
import { warnOnce } from "../lib/dev-warning";
import { KitIcon } from "../lib/kit-icon";
import { resolveByLocale } from "../lib/locale";
import { isRtlAround } from "../lib/text-direction";

import { Button, buttonVariants } from "./button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";
import { useKit } from "../lib/kit-provider";
import { cn } from "../lib/utils";
import type { DistributiveOmit } from "../lib/distributive-omit";

/**
 * Locales do `KitProvider` que o calendário conhece (nomes de mês e de dia da
 * semana, nomes acessíveis da navegação). Um locale da mesma língua serve
 * (`es-MX` usa o `es`, `en-GB` o `en`). Para outra língua, o app passa
 * `dateLocale` ao `KitProvider`.
 */
const calendarLocales: Readonly<Record<string, DayPickerLocale>> = {
  "pt-BR": ptBR,
  "pt-PT": pt,
  "en-US": enUS,
  en: enUS,
  es,
};

/**
 * O locale do calendário para o `locale` do `KitProvider`. Língua fora da
 * lista não lança: o calendário sai em inglês e o console avisa uma vez
 * (passe `dateLocale` ao provider para trocar).
 */
export function calendarLocale(locale: string): DayPickerLocale {
  const known = resolveByLocale(calendarLocales, locale);
  if (known) return known;
  warnOnce(
    `Calendar: o locale "${locale}" não tem calendário; usando en-US. Passe \`dateLocale\` ao KitProvider. Locales aceitos: ${Object.keys(calendarLocales).join(", ")}.`,
  );
  return enUS;
}

/** Um feriado: o dia fica marcado e o nome aparece em tooltip e no nome acessível. */
export interface CalendarHoliday {
  date: Date;
  name: string;
}

/**
 * As props do `DayPicker`, menos as que o calendário controla: o locale vem do
 * `KitProvider` e o mês à vista é estado dele (navegação e grades de meses e
 * anos). `defaultMonth` escolhe o mês em que abre.
 */
export type CalendarProps = DistributiveOmit<
  DayPickerProps,
  "locale" | "month" | "onMonthChange" | "captionLayout"
> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  /** Dias marcados com o nome em tooltip e no nome acessível; seguem escolhíveis. */
  holidays?: readonly CalendarHoliday[];
  /** O mês à vista, controlado; sem ele, o calendário guarda o mês (abre no `defaultMonth`). */
  month?: Date;
  /** Chamado quando o mês à vista muda (setas, teclado, grades de meses e anos). */
  onMonthChange?: (month: Date) => void;
};

/** O que o calendário mostra: os dias de um mês, os 12 meses de um ano ou 12 anos. */
type CalendarView = "days" | "months" | "years";

/** Quantos anos a grade de anos mostra de uma vez (4 linhas de 3). */
const YEARS_PER_PAGE = 12;

// Chave de dia sem hora nem fuso, para achar o feriado de uma data.
const dayKey = (date: Date) => format(date, "yyyy-MM-dd");

function clampMonth(month: Date, start?: Date, end?: Date): Date {
  if (start && isBefore(month, startOfMonth(start))) return startOfMonth(start);
  if (end && isAfter(month, startOfMonth(end))) return startOfMonth(end);
  return startOfMonth(month);
}

/**
 * Calendário sobre o `react-day-picker`, no locale do `KitProvider`. O rótulo
 * do mês é um botão: abre a grade dos 12 meses do ano, e o ano no topo dela
 * abre a grade de anos. Escolher um ano volta aos meses dele; escolher um mês
 * volta aos dias dele. Hoje tem um contorno fixo (continua à vista quando
 * selecionado). `startMonth` e `endMonth` limitam a navegação nas três vistas.
 *
 * Primitivo: num formulário, prefira o campo `date` do FormBuilder
 * (`components/form/fields/date-field`), que digita com máscara e abre este
 * calendário; use o primitivo para um calendário sempre aberto na tela.
 */
function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  buttonVariant = "ghost",
  formatters,
  components,
  labels,
  modifiers,
  holidays,
  defaultMonth,
  month: monthProp,
  onMonthChange,
  startMonth,
  endMonth,
  autoFocus,
  ...props
}: CalendarProps) {
  const { locale: kitLocale, dateLocale } = useKit();
  const locale = dateLocale ?? calendarLocale(kitLocale);
  const [view, setView] = React.useState<CalendarView>("days");
  const [ownMonth, setOwnMonth] = React.useState(() =>
    clampMonth(defaultMonth ?? new Date(), startMonth, endMonth),
  );
  // Com `month`, quem manda é o app: o estado próprio só acompanha.
  const month = monthProp ? clampMonth(monthProp, startMonth, endMonth) : ownMonth;
  const setMonth = (next: Date) => {
    setOwnMonth(next);
    onMonthChange?.(next);
  };
  // Voltar das grades para os dias leva o foco ao dia (o botão clicado some).
  const [focusDays, setFocusDays] = React.useState(false);
  // A direção do texto em volta: em RTL, a seta para a esquerda leva ao dia seguinte.
  const [rtl, setRtl] = React.useState(false);

  const holidayNames = React.useMemo(
    () => new Map((holidays ?? []).map((holiday) => [dayKey(holiday.date), holiday.name])),
    [holidays],
  );

  const openMonths = React.useCallback(() => setView("months"), []);
  const calendarComponents = useCalendarComponents(components, holidayNames, openMonths, setRtl);
  // Só em RTL: em LTR o DOM segue sem o atributo. O `dir` de quem usa vence.
  const dir = props.dir ?? (rtl ? "rtl" : undefined);
  const flipsChevrons = dir === "rtl" && props.navLayout === "around";

  const rootClass = cn(
    "group/calendar bg-background p-3 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(11)] md:[--cell-size:--spacing(8)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
    // As setas de mês viram pelo CSS. Só com `navLayout="around"` a biblioteca
    // já as troca em RTL, e virar de novo as deixaria ao contrário.
    !flipsChevrons && String.raw`rtl:**:[.rdp-button\_next>*]:rotate-180`,
    !flipsChevrons && String.raw`rtl:**:[.rdp-button\_previous>*]:rotate-180`,
    className,
  );

  if (view !== "days") {
    return (
      <CalendarGrid
        key={view}
        className={rootClass}
        view={view}
        month={month}
        locale={locale}
        startMonth={startMonth}
        endMonth={endMonth}
        onShowYears={() => setView("years")}
        onChooseYear={(year) => {
          setMonth(clampMonth(new Date(year, month.getMonth(), 1), startMonth, endMonth));
          setView("months");
        }}
        onChooseMonth={(monthIndex) => {
          setMonth(new Date(month.getFullYear(), monthIndex, 1));
          setFocusDays(true);
          setView("days");
        }}
        onYearChange={(year) => setMonth(new Date(year, month.getMonth(), 1))}
      />
    );
  }

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={rootClass}
      locale={locale}
      month={month}
      onMonthChange={setMonth}
      startMonth={startMonth}
      endMonth={endMonth}
      autoFocus={autoFocus || focusDays}
      modifiers={{
        holiday: (holidays ?? []).map((holiday) => holiday.date),
        ...modifiers,
      }}
      labels={{
        // O nome do feriado entra no nome acessível do dia, depois da data.
        labelDayButton: (date, dayModifiers, options, dateLib) => {
          const localeLabel = locale.labels?.labelDayButton;
          const base =
            typeof localeLabel === "function"
              ? localeLabel(date, dayModifiers, options, dateLib)
              : labelDayButton(date, dayModifiers, options, dateLib);
          const holiday = holidayNames.get(dayKey(date));
          return holiday ? `${base}, ${holiday}` : base;
        },
        ...labels,
      }}
      formatters={formatters}
      classNames={{ ...dayPickerClassNames(buttonVariant, props.showWeekNumber), ...classNames }}
      components={calendarComponents}
      {...props}
      dir={dir}
    />
  );
}

/**
 * As classes do `DayPicker` no visual do kit. `showWeekNumber` muda qual
 * célula da semana arredonda a ponta da seleção.
 */
function dayPickerClassNames(
  buttonVariant: CalendarProps["buttonVariant"],
  showWeekNumber: boolean | undefined,
): DayPickerProps["classNames"] {
  const defaultClassNames = getDefaultClassNames();
  return {
    root: cn("w-fit", defaultClassNames.root),
    months: cn("relative flex flex-col gap-4 md:flex-row", defaultClassNames.months),
    month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
    nav: cn(
      "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
      defaultClassNames.nav,
    ),
    button_previous: cn(
      buttonVariants({ variant: buttonVariant }),
      "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
      defaultClassNames.button_previous,
    ),
    button_next: cn(
      buttonVariants({ variant: buttonVariant }),
      "size-(--cell-size) p-0 select-none aria-disabled:opacity-50",
      defaultClassNames.button_next,
    ),
    month_caption: cn(
      "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
      defaultClassNames.month_caption,
    ),
    caption_label: cn("relative z-10 select-none", defaultClassNames.caption_label),
    month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
    weekdays: cn("flex", defaultClassNames.weekdays),
    weekday: cn(
      "flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground select-none",
      defaultClassNames.weekday,
    ),
    week: cn("mt-2 flex w-full", defaultClassNames.week),
    week_number_header: cn("w-(--cell-size) select-none", defaultClassNames.week_number_header),
    week_number: cn(
      "text-[0.8rem] text-muted-foreground select-none",
      defaultClassNames.week_number,
    ),
    day: cn(
      "group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none [&:last-child[data-selected=true]_button]:rounded-r-(--cell-radius)",
      showWeekNumber
        ? "[&:nth-child(2)[data-selected=true]_button]:rounded-l-(--cell-radius)"
        : "[&:first-child[data-selected=true]_button]:rounded-l-(--cell-radius)",
      defaultClassNames.day,
    ),
    range_start: cn(
      "relative isolate z-0 rounded-l-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:right-0 after:w-4 after:bg-muted",
      defaultClassNames.range_start,
    ),
    range_middle: cn("rounded-none", defaultClassNames.range_middle),
    range_end: cn(
      "relative isolate z-0 rounded-r-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:left-0 after:w-4 after:bg-muted",
      defaultClassNames.range_end,
    ),
    today: cn("text-foreground", defaultClassNames.today),
    outside: cn(
      "text-muted-foreground aria-selected:text-muted-foreground",
      defaultClassNames.outside,
    ),
    disabled: cn("text-muted-foreground opacity-50", defaultClassNames.disabled),
    hidden: cn("invisible", defaultClassNames.hidden),
  };
}

/**
 * Os componentes do `DayPicker` no visual do kit, estáveis entre
 * renderizações: um tipo novo a cada render remontaria os dias (e o foco e o
 * tooltip de quem está neles). O rótulo do mês vira o botão `onCaptionClick`.
 */
function useCalendarComponents(
  components: DayPickerProps["components"],
  holidayNames: ReadonlyMap<string, string>,
  onCaptionClick: () => void,
  onDirection: (rtl: boolean) => void,
): DayPickerProps["components"] {
  return React.useMemo<DayPickerProps["components"]>(() => {
    const merged: NonNullable<DayPickerProps["components"]> = {
      Root: ({ className, rootRef, ...rootProps }) => (
        <div data-slot="calendar" ref={rootRef} className={cn(className)} {...rootProps} />
      ),
      // O tamanho vem da classe, não da prop `size` da biblioteca: o ícone do
      // kit pode ser de qualquer biblioteca.
      Chevron: ({ className, orientation }) => (
        <KitIcon
          name={orientation === "left" ? "prev" : orientation === "right" ? "next" : "dropdown"}
          className={cn("[&_svg]:size-4!", className)}
        />
      ),
      // O rótulo "março 2026" vira o botão que abre a grade de meses. O
      // `span` guarda o `role="status"` da biblioteca: a troca de mês se anuncia.
      CaptionLabel: ({ children, ...captionProps }) => (
        <span {...captionProps}>
          <Button
            variant="ghost"
            size="sm"
            className="h-(--cell-size) gap-1 px-2 text-sm font-medium"
            onClick={onCaptionClick}
          >
            {children}
            <KitIcon name="dropdown" className="text-muted-foreground [&_svg]:size-3.5!" />
          </Button>
        </span>
      ),
      DayButton: (dayProps) => (
        <CalendarDayButton holiday={holidayNames.get(dayKey(dayProps.day.date))} {...dayProps} />
      ),
      WeekNumber: ({ children, ...weekProps }) => (
        <td {...weekProps}>
          <div className="flex size-(--cell-size) items-center justify-center text-center">
            {children}
          </div>
        </td>
      ),
      ...components,
    };
    // A raiz (a padrão ou a de quem compõe) avisa a direção do texto em volta:
    // ao montar e ao focar, porque a direção da página pode mudar depois.
    const Root = merged.Root;
    if (Root) {
      merged.Root = ({ rootRef, onFocusCapture, ...rootProps }) => (
        <Root
          {...rootProps}
          rootRef={(node: HTMLDivElement | null) => {
            assignRef(rootRef, node);
            if (node) onDirection(isRtlAround(node));
          }}
          onFocusCapture={(event) => {
            onFocusCapture?.(event);
            onDirection(isRtlAround(event.currentTarget));
          }}
        />
      );
    }
    return merged;
  }, [components, holidayNames, onCaptionClick, onDirection]);
}
interface CalendarGridProps {
  className: string;
  view: Exclude<CalendarView, "days">;
  month: Date;
  locale: DayPickerLocale;
  startMonth?: Date;
  endMonth?: Date;
  onShowYears: () => void;
  onChooseYear: (year: number) => void;
  onChooseMonth: (month: number) => void;
  onYearChange: (year: number) => void;
}

/**
 * As grades de meses e de anos, no lugar dos dias e do mesmo tamanho deles
 * (7 células de largura). Mês ou ano inteiro fora de `startMonth`/`endMonth`
 * fica desabilitado. O mês (ou ano) à vista chega com o foco.
 */
function CalendarGrid({
  className,
  view,
  month,
  locale,
  startMonth,
  endMonth,
  onShowYears,
  onChooseYear,
  onChooseMonth,
  onYearChange,
}: CalendarGridProps) {
  const { messages } = useKit();
  const year = month.getFullYear();
  // A página de anos começa num múltiplo de 12 e muda pelas setas.
  const [firstYear, setFirstYear] = React.useState(
    () => Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE,
  );
  const lastYear = firstYear + YEARS_PER_PAGE - 1;
  const today = new Date();
  const yearText = (value: number) => format(new Date(value, 0, 1), "yyyy", { locale });

  const outOfRange = (from: Date, to: Date) =>
    (startMonth !== undefined && isBefore(to, startOfMonth(startMonth))) ||
    (endMonth !== undefined && isAfter(from, startOfMonth(endMonth)));

  const header =
    view === "months"
      ? {
          previous: {
            label: messages.calendarPreviousYear,
            disabled: outOfRange(new Date(year - 1, 0, 1), new Date(year - 1, 11, 1)),
            go: () => onYearChange(year - 1),
          },
          next: {
            label: messages.calendarNextYear,
            disabled: outOfRange(new Date(year + 1, 0, 1), new Date(year + 1, 11, 1)),
            go: () => onYearChange(year + 1),
          },
        }
      : {
          previous: {
            label: messages.calendarPreviousYears,
            disabled: outOfRange(
              new Date(firstYear - YEARS_PER_PAGE, 0, 1),
              new Date(firstYear - 1, 11, 1),
            ),
            go: () => setFirstYear(firstYear - YEARS_PER_PAGE),
          },
          next: {
            label: messages.calendarNextYears,
            disabled: outOfRange(
              new Date(lastYear + 1, 0, 1),
              new Date(lastYear + YEARS_PER_PAGE, 11, 1),
            ),
            go: () => setFirstYear(firstYear + YEARS_PER_PAGE),
          },
        };

  const cells =
    view === "months"
      ? Array.from({ length: 12 }, (_, index) => {
          const date = new Date(year, index, 1);
          return {
            key: index,
            text: format(date, "LLL", { locale }),
            label: format(date, "LLLL", { locale }),
            current: isSameMonth(date, month),
            today: isSameMonth(date, today),
            disabled: outOfRange(date, date),
            choose: () => onChooseMonth(index),
          };
        })
      : Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
          const value = firstYear + index;
          const date = new Date(value, 0, 1);
          return {
            key: value,
            text: yearText(value),
            label: yearText(value),
            current: value === year,
            today: isSameYear(date, today),
            disabled: outOfRange(date, new Date(value, 11, 1)),
            choose: () => onChooseYear(value),
          };
        });

  return (
    <div data-slot="calendar" className={cn("w-fit", className)}>
      <div className="flex h-(--cell-size) items-center justify-between gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="size-(--cell-size) p-0"
          aria-label={header.previous.label}
          disabled={header.previous.disabled}
          onClick={header.previous.go}
        >
          <KitIcon name="prev" className="rtl:rotate-180 [&_svg]:size-4!" />
        </Button>
        {view === "months" ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-(--cell-size) gap-1 px-2 text-sm font-medium"
            onClick={onShowYears}
          >
            {yearText(year)}
            <KitIcon name="dropdown" className="text-muted-foreground [&_svg]:size-3.5!" />
          </Button>
        ) : (
          <span role="status" aria-live="polite" className="text-sm font-medium select-none">
            {messages.dateRange(yearText(firstYear), yearText(lastYear))}
          </span>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="size-(--cell-size) p-0"
          aria-label={header.next.label}
          disabled={header.next.disabled}
          onClick={header.next.go}
        >
          <KitIcon name="next" className="rtl:rotate-180 [&_svg]:size-4!" />
        </Button>
      </div>
      <div
        role="group"
        aria-label={
          view === "months"
            ? messages.calendarMonths(yearText(year))
            : messages.calendarYears(yearText(firstYear), yearText(lastYear))
        }
        className="motion-fade-in mt-4 grid w-[calc(var(--cell-size)*7)] grid-cols-3 gap-2"
      >
        {cells.map((cell) => (
          <Button
            key={cell.key}
            variant="ghost"
            aria-label={cell.label}
            aria-pressed={cell.current}
            disabled={cell.disabled}
            autoFocus={cell.current}
            data-today={cell.today || undefined}
            onClick={cell.choose}
            className="h-(--cell-size) rounded-(--cell-radius) font-normal capitalize tabular-nums aria-pressed:bg-primary aria-pressed:text-primary-foreground data-[today]:ring-1 data-[today]:ring-current data-[today]:ring-inset"
          >
            {cell.text}
          </Button>
        ))}
      </div>
    </div>
  );
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  holiday,
  ...props
}: React.ComponentProps<typeof DayButton> & { holiday?: string }) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  const button = (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={format(day.date, "yyyy-MM-dd")}
      data-today={modifiers.today || undefined}
      data-holiday={holiday ? true : undefined}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 border-0 leading-none font-normal tabular-nums group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50 group-data-[focused=true]/day:focus-outline-flush data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-r-(--cell-radius) data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-l-(--cell-radius) data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground dark:hover:text-foreground [&>span]:text-xs [&>span]:opacity-70",
        // Hoje: contorno fixo na cor do texto, que segue à vista no dia escolhido.
        "data-today:font-semibold data-today:ring-1 data-today:ring-current data-today:ring-inset",
        // Feriado: ponto da marca sob o número (na cor do texto no dia escolhido).
        // As três últimas levam `data-holiday`: sem ele, o `after:` criava um
        // pseudo-elemento vazio em todo dia escolhido, que subia o número 2px.
        "data-holiday:after:absolute data-holiday:after:bottom-1 data-holiday:after:left-1/2 data-holiday:after:size-1 data-holiday:after:-translate-x-1/2 data-holiday:after:rounded-full data-holiday:after:bg-brand data-holiday:data-[range-end=true]:after:bg-current data-holiday:data-[range-start=true]:after:bg-current data-holiday:data-[selected-single=true]:after:bg-current",
        defaultClassNames.day,
        className,
      )}
      {...props}
    />
  );

  if (!holiday) return button;
  return (
    <TooltipProvider delay={300}>
      <Tooltip>
        <TooltipTrigger render={button} />
        <TooltipContent>{holiday}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export { Calendar, CalendarDayButton };
