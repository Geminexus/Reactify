import { useLayoutEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from "react";

import { Button } from "../../actions/button/button";
import { KitIcon } from "../../../lib/kit-icon";
import { isRtlAround } from "../../../lib/text-direction";
import { cn } from "../../../lib/utils";

// A grade de escolha de um período (os meses de um ano, uma página de anos)
// e o cabeçalho dela, divididos entre o campo de mês e o de ano. Interno.

/** Quantas células a grade tem e em quantas colunas (4 linhas de 3). */
export const PERIOD_CELLS = 12;
const COLUMNS = 3;

/** Uma célula da grade: um mês ou um ano. */
export interface PeriodCell {
  key: number;
  /** O texto à vista ("dez", "2026"). */
  text: string;
  /** O nome por extenso, para o leitor de tela ("dezembro de 2026"). */
  label: string;
  selected: boolean;
  /** O período de hoje. */
  current: boolean;
  disabled: boolean;
}

/** A caixa do painel: define o tamanho da célula (44px no celular, 32px na mesa). */
export function PeriodPanel({ children }: { children: ReactNode }) {
  return (
    <div className="p-3 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(11)] md:[--cell-size:--spacing(8)]">
      {children}
    </div>
  );
}

interface PageButton {
  label: string;
  disabled: boolean;
  go: () => void;
}

/** O cabeçalho da grade: voltar, o título (ou o botão que troca de vista) e avançar. */
export function PeriodHeader({
  previous,
  next,
  children,
}: {
  previous: PageButton;
  next: PageButton;
  children: ReactNode;
}) {
  const side = (button: PageButton, icon: "prev" | "next") => (
    <Button
      variant="text"
      color="neutral"
      size="icon"
      aria-label={button.label}
      // O botão no limite segue focável: o foco não cai no corpo da página
      // quando a última página alcançável chega.
      aria-disabled={button.disabled || undefined}
      onClick={button.disabled ? undefined : button.go}
      className="size-(--cell-size) aria-disabled:cursor-not-allowed aria-disabled:opacity-50 md:size-(--cell-size)"
    >
      <KitIcon name={icon} className="rtl:rotate-180 [&_svg]:size-4!" />
    </Button>
  );
  return (
    <div className="flex h-(--cell-size) items-center justify-between gap-1">
      {side(previous, "prev")}
      {children}
      {side(next, "next")}
    </div>
  );
}

/** O título do cabeçalho quando ele só informa a página (anuncia a troca). */
export function PeriodTitle({ children }: { children: ReactNode }) {
  return (
    <span role="status" aria-live="polite" className="text-ui font-medium tabular-nums select-none">
      {children}
    </span>
  );
}

interface PeriodGridProps {
  /** O nome da grade ("Meses de 2026"). */
  label: string;
  cells: readonly PeriodCell[];
  /** Muda quando a página muda: a grade nova entra em fade. */
  pageKey: number;
  /** O prefixo dos `data-slot` (`${slot}-grid`, `${slot}-cell`). */
  slot: string;
  /** A célula que recebe o foco ao abrir o painel. */
  focusRef: RefObject<HTMLButtonElement | null>;
  /** Leva o foco à grade ao montar (a vista que troca dentro do painel). */
  autoFocus?: boolean;
  onPick: (key: number) => void;
  /**
   * Pede a página de antes (`-1`) ou a de depois (`1`); devolve `false`
   * quando ela não existe (fora de `min` e `max`).
   */
  onPage: (delta: -1 | 1) => boolean;
  cellClassName: string | undefined;
}

/**
 * Uma grade de 12 períodos, em 4 linhas de 3: `grid` com uma parada de Tab
 * (o escolhido, senão o de hoje). As setas andam nas quatro direções e, na
 * borda, passam à página vizinha; Home e End vão às pontas da linha; PageUp e
 * PageDown trocam de página na mesma posição; Enter e espaço escolhem.
 */
export function PeriodGrid({
  label,
  cells,
  pageKey,
  slot,
  focusRef,
  autoFocus,
  onPick,
  onPage,
  cellClassName,
}: PeriodGridProps) {
  const grid = useRef<HTMLDivElement>(null);
  // A posição que ganha o foco depois da troca de página (a grade remonta).
  const pending = useRef<number | null>(autoFocus ? -1 : null);
  const selectedAt = cells.findIndex((cell) => cell.selected && !cell.disabled);
  const currentAt = cells.findIndex((cell) => cell.current && !cell.disabled);
  const enabledAt = cells.findIndex((cell) => !cell.disabled);
  const stop = [selectedAt, currentAt, enabledAt, 0].find((index) => index >= 0) ?? 0;

  const buttons = () =>
    Array.from(
      grid.current?.querySelectorAll<HTMLButtonElement>(`[data-slot="${slot}-cell"]`) ?? [],
    );

  useLayoutEffect(() => {
    const index = pending.current;
    pending.current = null;
    if (index === null) return;
    buttons()[index === -1 ? stop : index]?.focus();
  });

  const move = (event: KeyboardEvent<HTMLDivElement>) => {
    const all = buttons();
    const index = all.indexOf(document.activeElement as HTMLButtonElement);
    if (index === -1) return;
    const inline = grid.current && isRtlAround(grid.current) ? -1 : 1;
    const row = index - (index % COLUMNS);
    const targets: Record<string, number> = {
      ArrowRight: index + inline,
      ArrowLeft: index - inline,
      ArrowDown: index + COLUMNS,
      ArrowUp: index - COLUMNS,
      Home: row,
      End: row + COLUMNS - 1,
    };
    const paging = event.key === "PageUp" ? -1 : event.key === "PageDown" ? 1 : 0;
    const target = paging === 0 ? targets[event.key] : index + paging * all.length;
    if (target === undefined) return;
    event.preventDefault();
    if (target >= 0 && target < all.length) {
      all[target]?.focus();
      return;
    }
    // Além da borda: a mesma coluna (ou a ponta) na página vizinha.
    const delta = target < 0 ? -1 : 1;
    if (!onPage(delta)) return;
    pending.current = ((target % all.length) + all.length) % all.length;
  };

  const rows = Array.from({ length: cells.length / COLUMNS }, (_, at) =>
    cells.slice(at * COLUMNS, (at + 1) * COLUMNS),
  );

  return (
    <div
      ref={grid}
      role="grid"
      aria-label={label}
      data-slot={`${slot}-grid`}
      onKeyDown={move}
      className="mt-4"
    >
      <div
        key={pageKey}
        role="presentation"
        className="motion-fade-in grid w-[calc(var(--cell-size)*7)] grid-cols-3 gap-2"
      >
        {rows.map((row, rowAt) => (
          <div key={rowAt} role="row" className="contents">
            {row.map((cell, columnAt) => {
              const at = rowAt * COLUMNS + columnAt;
              return (
                <div key={cell.key} role="gridcell" aria-selected={cell.selected}>
                  <button
                    ref={at === stop ? focusRef : undefined}
                    type="button"
                    data-slot={`${slot}-cell`}
                    data-selected={cell.selected || undefined}
                    data-today={cell.current || undefined}
                    data-disabled={cell.disabled || undefined}
                    aria-current={cell.current ? "date" : undefined}
                    aria-disabled={cell.disabled || undefined}
                    // Uma parada de Tab para a grade; as setas andam dentro.
                    tabIndex={at === stop ? 0 : -1}
                    onClick={cell.disabled ? undefined : () => onPick(cell.key)}
                    className={cn(
                      "flex h-(--cell-size) w-full cursor-default items-center justify-center rounded-(--cell-radius) text-ui font-normal tabular-nums outline-hidden select-none",
                      "transition-colors duration-(--duration-fast) ease-enter",
                      "hover:bg-accent hover:text-accent-foreground focus-visible:focus-outline",
                      // O escolhido: fundo da primária, como o dia no calendário.
                      "data-selected:bg-primary data-selected:text-primary-foreground data-selected:hover:bg-primary data-selected:hover:text-primary-foreground",
                      // Hoje: contorno fixo na cor do texto, que segue à vista no escolhido.
                      "data-today:font-semibold data-today:ring-1 data-today:ring-current data-today:ring-inset",
                      "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:bg-transparent data-disabled:hover:text-inherit",
                      cellClassName,
                    )}
                  >
                    {cell.label === cell.text ? (
                      cell.text
                    ) : (
                      // O nome por extenso vai no conteúdo, e não em
                      // `aria-label`: o texto à vista ("dez") é só a abreviação.
                      <>
                        <span aria-hidden className="capitalize">
                          {cell.text}
                        </span>
                        <span className="sr-only">{cell.label}</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
