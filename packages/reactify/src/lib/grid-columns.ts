import {
  composeMobile,
  mobileOrigin,
  resolveResponsive,
  type KitBreakpoint,
  type KitBreakpointName,
  type Responsive,
} from "./breakpoints";
import { responsiveClasses, type ResponsiveTables } from "./responsive-classes";
import { cn } from "./utils";

/** Número de colunas de uma grade que segue a própria largura. */
export type GridColumns = 1 | 2 | 3 | 4;

// Colunas por breakpoint do contêiner, em tabela literal (o Tailwind só gera o
// que está escrito inteiro no fonte), pelas variantes de contêiner do kit
// (`@kit-md:`), que seguem o `--container-kit-*` do app.
const containerColumns = {
  base: { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3", 4: "grid-cols-4" },
  sm: {
    1: "@kit-sm:grid-cols-1",
    2: "@kit-sm:grid-cols-2",
    3: "@kit-sm:grid-cols-3",
    4: "@kit-sm:grid-cols-4",
  },
  md: {
    1: "@kit-md:grid-cols-1",
    2: "@kit-md:grid-cols-2",
    3: "@kit-md:grid-cols-3",
    4: "@kit-md:grid-cols-4",
  },
  lg: {
    1: "@kit-lg:grid-cols-1",
    2: "@kit-lg:grid-cols-2",
    3: "@kit-lg:grid-cols-3",
    4: "@kit-lg:grid-cols-4",
  },
  xl: {
    1: "@kit-xl:grid-cols-1",
    2: "@kit-xl:grid-cols-2",
    3: "@kit-xl:grid-cols-3",
    4: "@kit-xl:grid-cols-4",
  },
} as const;

// A grade (`List`, `TableFilters`) é o próprio contêiner (`@container` em
// volta dela): as colunas seguem a largura dela em qualquer escopo, e as duas
// tabelas são a mesma. Só o `mobile` segue a tela (`mobileColumns`).
const gridColumnsTables: ResponsiveTables<GridColumns> = {
  screen: containerColumns,
  container: containerColumns,
};

// O valor do `mobile` pela TELA, abaixo do breakpoint de celular: `mobile` é o
// aparelho, também na grade que mede a si mesma.
const mobileColumns: Record<KitBreakpoint, Record<GridColumns, string>> = {
  sm: {
    1: "max-sm:grid-cols-1!",
    2: "max-sm:grid-cols-2!",
    3: "max-sm:grid-cols-3!",
    4: "max-sm:grid-cols-4!",
  },
  md: {
    1: "max-md:grid-cols-1!",
    2: "max-md:grid-cols-2!",
    3: "max-md:grid-cols-3!",
    4: "max-md:grid-cols-4!",
  },
  lg: {
    1: "max-lg:grid-cols-1!",
    2: "max-lg:grid-cols-2!",
    3: "max-lg:grid-cols-3!",
    4: "max-lg:grid-cols-4!",
  },
  xl: {
    1: "max-xl:grid-cols-1!",
    2: "max-xl:grid-cols-2!",
    3: "max-xl:grid-cols-3!",
    4: "max-xl:grid-cols-4!",
  },
};

/**
 * As classes das colunas de uma grade que segue a própria largura. `{ mobile: v }`
 * vale `v` com a tela abaixo do breakpoint de celular (o aparelho, não a
 * grade); fora dele, o padrão em vigor (do `KitDefaults` ou da peça, como
 * `{ base: 1, sm: 2, md: 3 }`) pela largura da grade.
 */
export function gridColumnsClass(
  columns: Responsive<GridColumns>,
  pieceDefault: Responsive<GridColumns>,
  mobileBreakpoint: KitBreakpoint,
  label: string,
): string {
  // Num objeto sem `base`, abaixo do primeiro breakpoint vale a base da peça.
  const fallback = resolveResponsive(pieceDefault, "base", { mobileBreakpoint });
  const options = { mobileBreakpoint, fallback, label };
  const origin = mobileOrigin(columns, mobileBreakpoint);
  if (origin === undefined) {
    return responsiveClasses(
      composeMobile(columns, pieceDefault, mobileBreakpoint),
      gridColumnsTables,
      options,
    );
  }
  // `{ mobile: v }` sozinho: o resto é o padrão da peça inteiro. Já composto
  // com o `KitDefaults` (`useKitDefaults`): o padrão em vigor do celular para
  // cima, com o valor do celular na base.
  const byBreakpoint = columns as Partial<Record<KitBreakpointName | "mobile", GridColumns>>;
  const mobile = byBreakpoint.mobile ?? byBreakpoint.base;
  const rest: Responsive<GridColumns> =
    byBreakpoint.mobile !== undefined
      ? pieceDefault
      : { ...byBreakpoint, base: byBreakpoint[origin] };
  // Tablet em retrato (tela abaixo do celular, grade acima de `@kit-sm`): o
  // `mobile` vence o padrão da grade, sempre, pelo `!` (sem depender da ordem do CSS).
  return cn(
    responsiveClasses(rest, gridColumnsTables, options),
    mobile !== undefined && mobileColumns[origin][mobile],
  );
}
