import { useState, type RefObject } from "react";

import { Button } from "../../actions/button/button";
import { shortMonthNames } from "../../../lib/format";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import type { YearMonth } from "../../../lib/period";
import { useFormat } from "../../../lib/use-format";
import {
  PERIOD_CELLS,
  PeriodGrid,
  PeriodHeader,
  PeriodTitle,
  type PeriodCell,
} from "./period-grid";

// Os painéis de escolha de mês e de ano, divididos entre os dois campos. Interno.

interface PanelProps {
  /** O prefixo dos `data-slot` (`month-field`, `year-field`). */
  slot: string;
  /** A célula que recebe o foco ao abrir o painel. */
  focusRef: RefObject<HTMLButtonElement | null>;
  /** Leva o foco à grade ao montar (a vista que troca dentro do painel). */
  autoFocus?: boolean;
  cellClassName: string | undefined;
}

/** O primeiro ano da página que tem o `year`: páginas de 12, a partir de um múltiplo de 12. */
const pageOf = (year: number) => Math.floor(year / PERIOD_CELLS) * PERIOD_CELLS;

/**
 * A grade de anos, 12 por página. As setas do cabeçalho (e PageUp, PageDown e
 * as setas além da borda) trocam de página; ano fora de `min` e `max` fica
 * desabilitado e a página sem nenhum ano aceito não abre.
 */
export function YearPanel({
  selected,
  startAt,
  min,
  max,
  onPick,
  ...grid
}: PanelProps & {
  selected: number | undefined;
  /** O ano cuja página abre. */
  startAt: number;
  min: number | undefined;
  max: number | undefined;
  onPick: (year: number) => void;
}) {
  const { messages } = useKit();
  const [firstYear, setFirstYear] = useState(() => pageOf(startAt));
  const lastYear = firstYear + PERIOD_CELLS - 1;
  const thisYear = new Date().getFullYear();
  const blocked = (year: number) =>
    (min !== undefined && year < min) || (max !== undefined && year > max);
  // A página existe quando tem ao menos um ano aceito (e cabe em 4 algarismos).
  const pageExists = (first: number) =>
    first >= 1000 &&
    first + PERIOD_CELLS - 1 <= 9999 &&
    !(min !== undefined && first + PERIOD_CELLS - 1 < min) &&
    !(max !== undefined && first > max);
  const page = (delta: -1 | 1) => {
    const next = firstYear + delta * PERIOD_CELLS;
    if (!pageExists(next)) return false;
    setFirstYear(next);
    return true;
  };
  const cells: PeriodCell[] = Array.from({ length: PERIOD_CELLS }, (_, index) => {
    const year = firstYear + index;
    return {
      key: year,
      text: String(year),
      label: String(year),
      selected: year === selected,
      current: year === thisYear,
      disabled: blocked(year),
    };
  });
  return (
    <>
      <PeriodHeader
        previous={{
          label: messages.calendarPreviousYears,
          disabled: !pageExists(firstYear - PERIOD_CELLS),
          go: () => page(-1),
        }}
        next={{
          label: messages.calendarNextYears,
          disabled: !pageExists(firstYear + PERIOD_CELLS),
          go: () => page(1),
        }}
      >
        <PeriodTitle>{messages.dateRange(String(firstYear), String(lastYear))}</PeriodTitle>
      </PeriodHeader>
      <PeriodGrid
        {...grid}
        label={messages.calendarYears(String(firstYear), String(lastYear))}
        cells={cells}
        pageKey={firstYear}
        onPick={onPick}
        onPage={page}
      />
    </>
  );
}

const monthIndex = ({ year, month }: YearMonth) => year * 12 + (month - 1);

/**
 * A grade dos 12 meses de um ano. As setas do cabeçalho (e PageUp, PageDown e
 * as setas além da borda) trocam de ano; o ano no cabeçalho abre a grade de
 * anos, e escolher um ano volta aos meses dele. Mês fora de `min` e `max`
 * fica desabilitado.
 */
export function MonthPanel({
  selected,
  min,
  max,
  onPick,
  slot,
  focusRef,
  cellClassName,
}: Omit<PanelProps, "autoFocus"> & {
  selected: YearMonth | undefined;
  min: YearMonth | undefined;
  max: YearMonth | undefined;
  onPick: (month: YearMonth) => void;
}) {
  const { messages, locale } = useKit();
  const { formatDate } = useFormat();
  const today = new Date();
  const [year, setYear] = useState(() => {
    const start = selected?.year ?? today.getFullYear();
    // Abre num ano que tem mês aceito.
    return Math.min(Math.max(start, min?.year ?? start), max?.year ?? start);
  });
  const [view, setView] = useState<"months" | "years">("months");
  // Voltar da grade de anos leva o foco aos meses (o ano clicado some).
  const [returned, setReturned] = useState(false);

  if (view === "years") {
    return (
      <YearPanel
        slot={slot}
        focusRef={focusRef}
        autoFocus
        cellClassName={cellClassName}
        selected={year}
        startAt={year}
        min={min?.year}
        max={max?.year}
        onPick={(picked) => {
          setYear(picked);
          setReturned(true);
          setView("months");
        }}
      />
    );
  }

  const blocked = (month: YearMonth) =>
    (min !== undefined && monthIndex(month) < monthIndex(min)) ||
    (max !== undefined && monthIndex(month) > monthIndex(max));
  const yearExists = (value: number) =>
    value >= 1000 &&
    value <= 9999 &&
    !(min !== undefined && value < min.year) &&
    !(max !== undefined && value > max.year);
  const page = (delta: -1 | 1) => {
    if (!yearExists(year + delta)) return false;
    setYear(year + delta);
    return true;
  };
  const names = shortMonthNames(locale);
  const cells: PeriodCell[] = Array.from({ length: PERIOD_CELLS }, (_, index) => {
    const month = { year, month: index + 1 };
    return {
      key: index + 1,
      text: names[index] ?? String(index + 1),
      label: formatDate(new Date(year, index, 1), "month") ?? `${index + 1}/${year}`,
      selected: selected?.year === year && selected.month === index + 1,
      current: today.getFullYear() === year && today.getMonth() === index,
      disabled: blocked(month),
    };
  });
  return (
    <>
      <PeriodHeader
        previous={{
          label: messages.calendarPreviousYear,
          disabled: !yearExists(year - 1),
          go: () => page(-1),
        }}
        next={{
          label: messages.calendarNextYear,
          disabled: !yearExists(year + 1),
          go: () => page(1),
        }}
      >
        <Button
          variant="text"
          color="neutral"
          size="sm"
          onClick={() => setView("years")}
          appendIcon={
            <KitIcon name="dropdown" className="text-muted-foreground [&_svg]:size-3.5!" />
          }
          className="h-(--cell-size) gap-1 px-2 tabular-nums md:h-(--cell-size)"
        >
          {year}
        </Button>
      </PeriodHeader>
      <PeriodGrid
        slot={slot}
        focusRef={focusRef}
        autoFocus={returned}
        cellClassName={cellClassName}
        label={messages.calendarMonths(String(year))}
        cells={cells}
        pageKey={year}
        onPick={(month) => onPick({ year, month })}
        onPage={page}
      />
    </>
  );
}
