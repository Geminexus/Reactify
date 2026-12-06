import {
  composeMobile,
  cssEntries,
  mobileInForce,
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
    1: "max-sm:grid-cols-1",
    2: "max-sm:grid-cols-2",
    3: "max-sm:grid-cols-3",
    4: "max-sm:grid-cols-4",
  },
  md: {
    1: "max-md:grid-cols-1",
    2: "max-md:grid-cols-2",
    3: "max-md:grid-cols-3",
    4: "max-md:grid-cols-4",
  },
  lg: {
    1: "max-lg:grid-cols-1",
    2: "max-lg:grid-cols-2",
    3: "max-lg:grid-cols-3",
    4: "max-lg:grid-cols-4",
  },
  xl: {
    1: "max-xl:grid-cols-1",
    2: "max-xl:grid-cols-2",
    3: "max-xl:grid-cols-3",
    4: "max-xl:grid-cols-4",
  },
};

// Os degraus da grade com `mobile` em jogo: a variante de contêiner presa à
// tela a partir do celular (`md:@kit-sm:`), para nunca casar junto do
// `max-md:` do `mobile` (tablet em retrato com a grade acima de `@kit-sm`).
// Sem `!important`: o `className` do app vence com a mesma variante.
type GatedColumns = Record<KitBreakpoint, Record<GridColumns, string>>;
const gatedColumns: Record<KitBreakpoint, GatedColumns> = {
  sm: {
    sm: {
      1: "sm:@kit-sm:grid-cols-1",
      2: "sm:@kit-sm:grid-cols-2",
      3: "sm:@kit-sm:grid-cols-3",
      4: "sm:@kit-sm:grid-cols-4",
    },
    md: {
      1: "sm:@kit-md:grid-cols-1",
      2: "sm:@kit-md:grid-cols-2",
      3: "sm:@kit-md:grid-cols-3",
      4: "sm:@kit-md:grid-cols-4",
    },
    lg: {
      1: "sm:@kit-lg:grid-cols-1",
      2: "sm:@kit-lg:grid-cols-2",
      3: "sm:@kit-lg:grid-cols-3",
      4: "sm:@kit-lg:grid-cols-4",
    },
    xl: {
      1: "sm:@kit-xl:grid-cols-1",
      2: "sm:@kit-xl:grid-cols-2",
      3: "sm:@kit-xl:grid-cols-3",
      4: "sm:@kit-xl:grid-cols-4",
    },
  },
  md: {
    sm: {
      1: "md:@kit-sm:grid-cols-1",
      2: "md:@kit-sm:grid-cols-2",
      3: "md:@kit-sm:grid-cols-3",
      4: "md:@kit-sm:grid-cols-4",
    },
    md: {
      1: "md:@kit-md:grid-cols-1",
      2: "md:@kit-md:grid-cols-2",
      3: "md:@kit-md:grid-cols-3",
      4: "md:@kit-md:grid-cols-4",
    },
    lg: {
      1: "md:@kit-lg:grid-cols-1",
      2: "md:@kit-lg:grid-cols-2",
      3: "md:@kit-lg:grid-cols-3",
      4: "md:@kit-lg:grid-cols-4",
    },
    xl: {
      1: "md:@kit-xl:grid-cols-1",
      2: "md:@kit-xl:grid-cols-2",
      3: "md:@kit-xl:grid-cols-3",
      4: "md:@kit-xl:grid-cols-4",
    },
  },
  lg: {
    sm: {
      1: "lg:@kit-sm:grid-cols-1",
      2: "lg:@kit-sm:grid-cols-2",
      3: "lg:@kit-sm:grid-cols-3",
      4: "lg:@kit-sm:grid-cols-4",
    },
    md: {
      1: "lg:@kit-md:grid-cols-1",
      2: "lg:@kit-md:grid-cols-2",
      3: "lg:@kit-md:grid-cols-3",
      4: "lg:@kit-md:grid-cols-4",
    },
    lg: {
      1: "lg:@kit-lg:grid-cols-1",
      2: "lg:@kit-lg:grid-cols-2",
      3: "lg:@kit-lg:grid-cols-3",
      4: "lg:@kit-lg:grid-cols-4",
    },
    xl: {
      1: "lg:@kit-xl:grid-cols-1",
      2: "lg:@kit-xl:grid-cols-2",
      3: "lg:@kit-xl:grid-cols-3",
      4: "lg:@kit-xl:grid-cols-4",
    },
  },
  xl: {
    sm: {
      1: "xl:@kit-sm:grid-cols-1",
      2: "xl:@kit-sm:grid-cols-2",
      3: "xl:@kit-sm:grid-cols-3",
      4: "xl:@kit-sm:grid-cols-4",
    },
    md: {
      1: "xl:@kit-md:grid-cols-1",
      2: "xl:@kit-md:grid-cols-2",
      3: "xl:@kit-md:grid-cols-3",
      4: "xl:@kit-md:grid-cols-4",
    },
    lg: {
      1: "xl:@kit-lg:grid-cols-1",
      2: "xl:@kit-lg:grid-cols-2",
      3: "xl:@kit-lg:grid-cols-3",
      4: "xl:@kit-lg:grid-cols-4",
    },
    xl: {
      1: "xl:@kit-xl:grid-cols-1",
      2: "xl:@kit-xl:grid-cols-2",
      3: "xl:@kit-xl:grid-cols-3",
      4: "xl:@kit-xl:grid-cols-4",
    },
  },
};

/**
 * As classes das colunas de uma grade que segue a própria largura. `{ mobile: v }`
 * vale `v` com a tela abaixo do breakpoint de celular (o aparelho, não a
 * grade); fora dele, o padrão em vigor (do `KitDefaults` ou da peça, como
 * `{ base: 1, sm: 2, md: 3 }`) pela largura da grade, com os degraus presos à
 * tela a partir do celular (`md:@kit-sm:`). Sem `!important`: o `className`
 * do app vence com a mesma variante (`max-md:grid-cols-2`).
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
  // Fora do celular vale o padrão em vigor: no `{ mobile: v }` sozinho, o da
  // peça; já composto com o `KitDefaults` (`useKitDefaults`), o que a marca do
  // `composeMobile` guarda, com a base e cada degrau (o da peça onde o
  // `KitDefaults` não diz nada).
  const byBreakpoint = columns as Partial<Record<KitBreakpointName | "mobile", GridColumns>>;
  const mobile = byBreakpoint.mobile ?? byBreakpoint.base;
  const rest =
    byBreakpoint.mobile !== undefined ? pieceDefault : (mobileInForce(columns) ?? pieceDefault);
  // Tablet em retrato: abaixo do celular só valem a base e o `max-md:` do
  // `mobile` (que vence a base); os degraus de contêiner só a partir dele.
  const classes = cssEntries(rest, { mobileBreakpoint, fallback, label }).map(([name, item]) =>
    name === "base" ? containerColumns.base[item] : gatedColumns[origin][name][item],
  );
  return cn(classes, mobile !== undefined && mobileColumns[origin][mobile]);
}
