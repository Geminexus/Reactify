import {
  composeMobile,
  resolveResponsive,
  type KitBreakpoint,
  type Responsive,
} from "./breakpoints";
import { responsiveClasses, type ResponsiveTables } from "./responsive-classes";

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
// tabelas são a mesma.
const gridColumnsTables: ResponsiveTables<GridColumns> = {
  screen: containerColumns,
  container: containerColumns,
};

/**
 * O padrão da peça no breakpoint de celular: o que vai em `pieceDefaults` do
 * `useKitDefaults`, para o `{ mobile: v }` da instância compor com um
 * `KitDefaults` que não tenha valor ali.
 */
export function columnsAtMobile(
  pieceDefault: Responsive<GridColumns>,
  mobileBreakpoint: KitBreakpoint,
): GridColumns | undefined {
  return resolveResponsive(pieceDefault, mobileBreakpoint);
}

/**
 * As classes das colunas de uma grade que segue a própria largura. `{ mobile: v }`
 * vale `v` abaixo do breakpoint de celular e, dele para cima, o padrão da peça
 * (por breakpoint, como `{ base: 1, sm: 2, md: 3 }`).
 */
export function gridColumnsClass(
  columns: Responsive<GridColumns>,
  pieceDefault: Responsive<GridColumns>,
  mobileBreakpoint: KitBreakpoint,
  label: string,
): string {
  return responsiveClasses(
    composeMobile(columns, pieceDefault, mobileBreakpoint),
    gridColumnsTables,
    { mobileBreakpoint, label },
  );
}
