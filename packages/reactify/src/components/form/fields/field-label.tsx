import type { ReactNode } from "react";

import type { FieldLabelPlacement } from "../field-types";
import { resolveResponsive, type Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";

/*
 * O rótulo do campo: a marca de obrigatório e o lugar dele (`labelPlacement`).
 * Mora fora do `field-frame.tsx` só pelo tamanho.
 */

// As classes do rótulo por breakpoint: `hidden` só para o leitor de tela.
const labelTables: ResponsiveTables<FieldLabelPlacement> = {
  screen: {
    base: { top: "not-sr-only", hidden: "sr-only", inline: "not-sr-only shrink-0" },
    sm: { top: "sm:not-sr-only", hidden: "sm:sr-only", inline: "sm:not-sr-only sm:shrink-0" },
    md: { top: "md:not-sr-only", hidden: "md:sr-only", inline: "md:not-sr-only md:shrink-0" },
    lg: { top: "lg:not-sr-only", hidden: "lg:sr-only", inline: "lg:not-sr-only lg:shrink-0" },
    xl: { top: "xl:not-sr-only", hidden: "xl:sr-only", inline: "xl:not-sr-only xl:shrink-0" },
  },
  container: {
    base: { top: "not-sr-only", hidden: "sr-only", inline: "not-sr-only shrink-0" },
    sm: {
      top: "@kit-sm:not-sr-only",
      hidden: "@kit-sm:sr-only",
      inline: "@kit-sm:not-sr-only @kit-sm:shrink-0",
    },
    md: {
      top: "@kit-md:not-sr-only",
      hidden: "@kit-md:sr-only",
      inline: "@kit-md:not-sr-only @kit-md:shrink-0",
    },
    lg: {
      top: "@kit-lg:not-sr-only",
      hidden: "@kit-lg:sr-only",
      inline: "@kit-lg:not-sr-only @kit-lg:shrink-0",
    },
    xl: {
      top: "@kit-xl:not-sr-only",
      hidden: "@kit-xl:sr-only",
      inline: "@kit-xl:not-sr-only @kit-xl:shrink-0",
    },
  },
};

// A linha do rótulo e do controle por breakpoint: em coluna, ou lado a lado
// no `inline`, alinhados pela linha de base do texto.
const rowTables: ResponsiveTables<FieldLabelPlacement> = {
  screen: {
    base: {
      top: "flex-col gap-2",
      hidden: "flex-col gap-2",
      inline: "flex-row items-baseline gap-3",
    },
    sm: {
      top: "sm:flex-col sm:items-stretch sm:gap-2",
      hidden: "sm:flex-col sm:items-stretch sm:gap-2",
      inline: "sm:flex-row sm:items-baseline sm:gap-3",
    },
    md: {
      top: "md:flex-col md:items-stretch md:gap-2",
      hidden: "md:flex-col md:items-stretch md:gap-2",
      inline: "md:flex-row md:items-baseline md:gap-3",
    },
    lg: {
      top: "lg:flex-col lg:items-stretch lg:gap-2",
      hidden: "lg:flex-col lg:items-stretch lg:gap-2",
      inline: "lg:flex-row lg:items-baseline lg:gap-3",
    },
    xl: {
      top: "xl:flex-col xl:items-stretch xl:gap-2",
      hidden: "xl:flex-col xl:items-stretch xl:gap-2",
      inline: "xl:flex-row xl:items-baseline xl:gap-3",
    },
  },
  container: {
    base: {
      top: "flex-col gap-2",
      hidden: "flex-col gap-2",
      inline: "flex-row items-baseline gap-3",
    },
    sm: {
      top: "@kit-sm:flex-col @kit-sm:items-stretch @kit-sm:gap-2",
      hidden: "@kit-sm:flex-col @kit-sm:items-stretch @kit-sm:gap-2",
      inline: "@kit-sm:flex-row @kit-sm:items-baseline @kit-sm:gap-3",
    },
    md: {
      top: "@kit-md:flex-col @kit-md:items-stretch @kit-md:gap-2",
      hidden: "@kit-md:flex-col @kit-md:items-stretch @kit-md:gap-2",
      inline: "@kit-md:flex-row @kit-md:items-baseline @kit-md:gap-3",
    },
    lg: {
      top: "@kit-lg:flex-col @kit-lg:items-stretch @kit-lg:gap-2",
      hidden: "@kit-lg:flex-col @kit-lg:items-stretch @kit-lg:gap-2",
      inline: "@kit-lg:flex-row @kit-lg:items-baseline @kit-lg:gap-3",
    },
    xl: {
      top: "@kit-xl:flex-col @kit-xl:items-stretch @kit-xl:gap-2",
      hidden: "@kit-xl:flex-col @kit-xl:items-stretch @kit-xl:gap-2",
      inline: "@kit-xl:flex-row @kit-xl:items-baseline @kit-xl:gap-3",
    },
  },
};

/** O `labelPlacement` em vigor, já em classes (ver `useFieldLabelPlacement`). */
export interface FieldLabelPlacementClasses {
  /** O valor no `base` (vai no `data-label-placement`). */
  base: FieldLabelPlacement;
  /** Algum breakpoint põe o rótulo ao lado: o campo desenha a linha (`row`). */
  inline: boolean;
  /** As classes do rótulo (`sr-only` onde é `hidden`); vazio com o `top` simples. */
  label: string;
  /** As classes da linha do rótulo e do controle (só com `inline`). */
  row: string;
}

/**
 * O `labelPlacement` em vigor (o da config ou, sem ele, o padrão da chave
 * `Field` do `KitDefaults`; sem nenhum, `top`), resolvido por CSS no escopo
 * em vigor (tela ou contêiner): as classes do rótulo e da linha por
 * breakpoint, e o valor do `base` para o `data-*`.
 */
export function useFieldLabelPlacement(
  labelPlacement: Responsive<FieldLabelPlacement> | undefined,
): FieldLabelPlacementClasses {
  const value: Responsive<FieldLabelPlacement> =
    useKitDefaults("Field", { labelPlacement }).labelPlacement ?? "top";
  const { mobileBreakpoint } = useKit().display;
  const name = "Field.labelPlacement";
  const label = useResponsiveClasses(value, labelTables, "top", name);
  const row = useResponsiveClasses(value, rowTables, "top");
  const base =
    resolveResponsive<FieldLabelPlacement>(value, "base", { mobileBreakpoint, fallback: "top" }) ??
    "top";
  const inline =
    typeof value === "object" ? Object.values(value).includes("inline") : value === "inline";
  return { base, inline, label: value === "top" ? "" : label, row };
}

type RequiredMarkProps = { requiredMark?: "required" | "optional" | false };

/**
 * O texto do rótulo com a marca (`requiredMark` da chave `Field`): o
 * asterisco, decorativo e fora do nome acessível, nos obrigatórios
 * (`"required"`), ou o "(opcional)", que entra no nome acessível, nos que não
 * são (`"optional"`). Sem `required` (ou com o padrão `false`), devolve o
 * rótulo como veio. Vai dentro do `<label>` (ou do título do grupo). O
 * `className` leva as classes do `labelPlacement` ao rótulo próprio do
 * checkbox e do switch (`sr-only` onde é `hidden`).
 */
export function FieldLabelText({
  label,
  required,
  dimmed,
  className,
}: {
  label: ReactNode;
  required?: boolean;
  /** Esmaece o texto: o rótulo próprio do checkbox e do switch, que o primitivo do rótulo não cobre. */
  dimmed?: boolean;
  /** Classes do texto: as do `labelPlacement` (`sr-only` onde é `hidden`). */
  className?: string;
}) {
  const { messages } = useKit();
  const { requiredMark = false } = useKitDefaults("Field", {} as RequiredMarkProps);
  let mark: ReactNode = null;
  if (required !== undefined && requiredMark === "required" && required) {
    mark = (
      <>
        {" "}
        <span aria-hidden="true" className="text-destructive">
          *
        </span>
      </>
    );
  } else if (required === false && requiredMark === "optional") {
    // O espaço fica fora do `<span>` da marca: dentro dele, o nome acessível o descarta.
    mark = (
      <>
        {" "}
        <span className="text-muted-foreground">({messages.optionalMark})</span>
      </>
    );
  }
  if (!mark && !dimmed && !className) return <>{label}</>;
  return (
    <span className={cn(dimmed && "opacity-50", className) || undefined}>
      {label}
      {mark}
    </span>
  );
}
