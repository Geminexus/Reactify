import { useId, type ComponentPropsWithRef, type ReactNode } from "react";

import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";

/** As partes do `Divider` que aceitam classe em `classNames`. */
export const dividerParts = ["line", "label"] as const;
export type DividerPart = (typeof dividerParts)[number];

/** Os atributos `data-*` estáveis do `Divider`. */
export const dividerStates = [
  {
    part: "root",
    attr: "data-orientation",
    values: ["horizontal", "vertical"],
    when: "A direção do fio (`orientation`).",
  },
] as const satisfies readonly StateAttribute<DividerPart | "root">[];

export interface DividerProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /** Texto ou nó no meio do fio ("ou", "Hoje", um `Chip`). Só no fio horizontal. */
  label?: ReactNode | undefined;
  /** Onde o rótulo fica no fio. Padrão: `"center"`. */
  labelPosition?: "start" | "center" | "end" | undefined;
  /** Fio deitado (entre blocos) ou em pé (entre itens de uma linha). Padrão: `"horizontal"`. */
  orientation?: "horizontal" | "vertical" | undefined;
  /** O traço: contínuo ou tracejado. Padrão: `"solid"`. */
  line?: "solid" | "dashed" | undefined;
  /**
   * O espaço em volta do fio (antes e depois, na direção em que ele separa).
   * Padrão: `"none"` (o `gap` do contêiner já dá o espaço).
   */
  spacing?: "none" | "sm" | "md" | "lg" | undefined;
  /**
   * `true` quando o fio só enfeita: sai da árvore de acessibilidade. Padrão:
   * `false` (é um separador de verdade, que o leitor de tela anuncia).
   */
  decorative?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`dividerParts`): `line` (cada trecho do fio) e `label`. */
  classNames?: ClassNames<DividerPart> | undefined;
}

const spacingClasses = {
  horizontal: { none: "", sm: "my-2", md: "my-4", lg: "my-8" },
  vertical: { none: "", sm: "mx-2", md: "mx-4", lg: "mx-8" },
} as const;

/**
 * Fio que separa blocos de conteúdo, deitado ou em pé, com um rótulo
 * opcional no meio ("ou", "Hoje"). É um separador para o leitor de tela;
 * com `decorative`, só enfeite.
 *
 * @example
 * <Divider label="ou" />
 */
export function Divider(props: DividerProps) {
  const {
    label,
    labelPosition = "center",
    orientation = "horizontal",
    line = "solid",
    spacing = "none",
    decorative = false,
    className,
    classNames,
    ...rest
  } = useKitDefaults("Divider", props);
  const vertical = orientation === "vertical";
  if (vertical && label !== undefined && label !== null && label !== false) {
    warnOnce(
      'Divider: `label` só vale no fio horizontal; no `orientation="vertical"` ele não aparece. Tire o `label` ou use o fio deitado.',
    );
  }
  const labelId = useId();
  const hasLabel = !vertical && label !== undefined && label !== null && label !== false;
  const lineClass = cn(
    "border-border",
    line === "dashed" ? "border-dashed" : "border-solid",
    vertical ? "border-s" : "border-t",
  );
  const a11y = decorative
    ? ({ role: "none" } as const)
    : ({ role: "separator", "aria-orientation": orientation } as const);
  if (!hasLabel) {
    return (
      <div
        {...rest}
        {...a11y}
        data-slot="divider"
        data-orientation={orientation}
        className={cn(
          "shrink-0",
          vertical ? "self-stretch" : "w-full",
          lineClass,
          spacingClasses[orientation][spacing],
          classNames?.line,
          className,
        )}
      />
    );
  }
  const segment = cn("min-w-4 flex-1", lineClass, classNames?.line);
  return (
    <div
      {...rest}
      {...a11y}
      // Os filhos de um separador não chegam ao leitor de tela: o rótulo vira
      // o nome dele ("Hoje, separador").
      aria-labelledby={decorative ? undefined : (rest["aria-labelledby"] ?? labelId)}
      data-slot="divider"
      data-orientation={orientation}
      className={cn(
        "flex w-full shrink-0 items-center gap-3",
        spacingClasses.horizontal[spacing],
        className,
      )}
    >
      {labelPosition !== "start" && (
        <span aria-hidden data-slot="divider-line" className={segment} />
      )}
      <span
        id={labelId}
        data-slot="divider-label"
        className={cn("shrink-0 text-meta font-medium text-muted-foreground", classNames?.label)}
      >
        {label}
      </span>
      {labelPosition !== "end" && <span aria-hidden data-slot="divider-line" className={segment} />}
    </div>
  );
}
