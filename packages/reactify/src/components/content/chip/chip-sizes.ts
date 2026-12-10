import type { Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";

/** O tamanho do chip: `md` (a altura sai da densidade) ou `lg` (a altura do `Button` `lg`). */
export type ChipSize = "md" | "lg";

// Tabelas do `size` do Chip, com o texto inteiro no fonte para o Tailwind
// gerar. A densidade grava o respiro vertical em `--chip-py`; o `md` o lê
// como está. O `lg` fixa a altura em `--chip-h` (a do `Button` `lg`: 48px no
// celular e 40px de `sm:` em diante, por `--spacing`) e soma ao respiro o
// que falta para o conteúdo ficar no meio de uma linha: `(altura - 1lh - 2px
// do fio) / 2`. Com quebra de linha, a caixa cresce e vale o respiro da
// densidade. O raio é meia altura: pílula numa linha, canto de cartão quando
// quebra. Cada breakpoint repete o que o outro grava, então troca de `lg`
// para `md` (e o inverso) sai só do CSS. A base do contêiner segue a tela.
const chipSizeTables: ResponsiveTables<ChipSize> = {
  screen: {
    base: {
      md: "py-(--chip-py) rounded-xl",
      lg: "py-[max(var(--chip-py),calc((var(--chip-h)_-_1lh_-_2px)/2))] rounded-[calc(var(--chip-h)/2)] [--chip-h:calc(var(--spacing)*12)] sm:[--chip-h:calc(var(--spacing)*10)]",
    },
    sm: {
      md: "sm:py-(--chip-py) sm:rounded-xl",
      lg: "sm:py-[max(var(--chip-py),calc((var(--chip-h)_-_1lh_-_2px)/2))] sm:rounded-[calc(var(--chip-h)/2)] sm:[--chip-h:calc(var(--spacing)*10)]",
    },
    md: {
      md: "md:py-(--chip-py) md:rounded-xl",
      lg: "md:py-[max(var(--chip-py),calc((var(--chip-h)_-_1lh_-_2px)/2))] md:rounded-[calc(var(--chip-h)/2)] md:[--chip-h:calc(var(--spacing)*10)]",
    },
    lg: {
      md: "lg:py-(--chip-py) lg:rounded-xl",
      lg: "lg:py-[max(var(--chip-py),calc((var(--chip-h)_-_1lh_-_2px)/2))] lg:rounded-[calc(var(--chip-h)/2)] lg:[--chip-h:calc(var(--spacing)*10)]",
    },
    xl: {
      md: "xl:py-(--chip-py) xl:rounded-xl",
      lg: "xl:py-[max(var(--chip-py),calc((var(--chip-h)_-_1lh_-_2px)/2))] xl:rounded-[calc(var(--chip-h)/2)] xl:[--chip-h:calc(var(--spacing)*10)]",
    },
  },
  container: {
    base: {
      md: "py-(--chip-py) rounded-xl",
      lg: "py-[max(var(--chip-py),calc((var(--chip-h)_-_1lh_-_2px)/2))] rounded-[calc(var(--chip-h)/2)] [--chip-h:calc(var(--spacing)*12)] sm:[--chip-h:calc(var(--spacing)*10)]",
    },
    sm: {
      md: "@kit-sm:py-(--chip-py) @kit-sm:rounded-xl",
      lg: "@kit-sm:py-[max(var(--chip-py),calc((var(--chip-h)_-_1lh_-_2px)/2))] @kit-sm:rounded-[calc(var(--chip-h)/2)] @kit-sm:[--chip-h:calc(var(--spacing)*10)]",
    },
    md: {
      md: "@kit-md:py-(--chip-py) @kit-md:rounded-xl",
      lg: "@kit-md:py-[max(var(--chip-py),calc((var(--chip-h)_-_1lh_-_2px)/2))] @kit-md:rounded-[calc(var(--chip-h)/2)] @kit-md:[--chip-h:calc(var(--spacing)*10)]",
    },
    lg: {
      md: "@kit-lg:py-(--chip-py) @kit-lg:rounded-xl",
      lg: "@kit-lg:py-[max(var(--chip-py),calc((var(--chip-h)_-_1lh_-_2px)/2))] @kit-lg:rounded-[calc(var(--chip-h)/2)] @kit-lg:[--chip-h:calc(var(--spacing)*10)]",
    },
    xl: {
      md: "@kit-xl:py-(--chip-py) @kit-xl:rounded-xl",
      lg: "@kit-xl:py-[max(var(--chip-py),calc((var(--chip-h)_-_1lh_-_2px)/2))] @kit-xl:rounded-[calc(var(--chip-h)/2)] @kit-xl:[--chip-h:calc(var(--spacing)*10)]",
    },
  },
};

// O papel de texto de cada tamanho (`text-ui` no `md`, `text-title` no `lg`,
// o mesmo do `Button`). O carimbo (`stamp`) não usa: a letra dele é a do carimbo.
const chipSizeTextTables: ResponsiveTables<ChipSize> = {
  screen: {
    base: { md: "text-ui", lg: "text-title" },
    sm: { md: "sm:text-ui", lg: "sm:text-title" },
    md: { md: "md:text-ui", lg: "md:text-title" },
    lg: { md: "lg:text-ui", lg: "lg:text-title" },
    xl: { md: "xl:text-ui", lg: "xl:text-title" },
  },
  container: {
    base: { md: "text-ui", lg: "text-title" },
    sm: { md: "@kit-sm:text-ui", lg: "@kit-sm:text-title" },
    md: { md: "@kit-md:text-ui", lg: "@kit-md:text-title" },
    lg: { md: "@kit-lg:text-ui", lg: "@kit-lg:text-title" },
    xl: { md: "@kit-xl:text-ui", lg: "@kit-xl:text-title" },
  },
};

/** As classes do `size`: a caixa (respiro, raio e altura) e o papel do texto. */
export function useChipSizeClasses(size: Responsive<ChipSize> | undefined) {
  return {
    box: useResponsiveClasses(size ?? "md", chipSizeTables, "md", "Chip.size"),
    text: useResponsiveClasses(size ?? "md", chipSizeTextTables, "md", "Chip.size"),
  };
}
