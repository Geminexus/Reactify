import type { ComponentPropsWithRef, CSSProperties } from "react";

import { progressToneTokens } from "../../../foundations/progress-colors";
import { isKitTone, type KitColor } from "../../../foundations/vocabulary";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/** As partes do `Spinner` que aceitam classe em `classNames`. */
export const spinnerParts = ["icon"] as const;
export type SpinnerPart = (typeof spinnerParts)[number];

/** Os atributos `data-*` estáveis do `Spinner`. */
export const spinnerStates = [
  {
    part: "root",
    attr: "data-size",
    values: ["sm", "md", "lg", "xl"],
    when: "O tamanho fixo (`size`); ausente quando segue o texto em volta.",
  },
] as const satisfies readonly StateAttribute<SpinnerPart | "root">[];

export type SpinnerSize = "sm" | "md" | "lg" | "xl";

export interface SpinnerProps
  extends
    Omit<ComponentPropsWithRef<"span">, "color" | "children" | "className" | "aria-label">,
    KitCommonProps {
  /**
   * O tamanho do indicador. Sem ele, segue o texto em volta (`1em`): dentro de
   * um parágrafo, de um título ou de um item de lista, sai na altura da
   * letra. `sm` 16px, `md` 20px, `lg` 24px, `xl` 32px.
   */
  size?: SpinnerSize | undefined;
  /**
   * Um tom do kit ou uma cor CSS. Sem ele, herda a cor do texto em volta.
   */
  color?: KitColor | undefined;
  /**
   * O que está em andamento, para o leitor de tela ("Carregando pedidos").
   * Sem ele, vale o "Carregando" do idioma. `null` deixa o indicador
   * decorativo (fora da árvore de acessibilidade): use quando o texto ao lado
   * já diz o que carrega, ou dentro de uma região que já anuncia (`QueryState`,
   * `Skeleton` com preset, botão com `loading`).
   */
  label?: string | null | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`spinnerParts`). */
  classNames?: ClassNames<SpinnerPart> | undefined;
}

// O tamanho vai no `<svg>` do ícone, por classe literal (nada montado).
const sizeClasses: Record<SpinnerSize, string> = {
  sm: "[&_svg]:size-4",
  md: "[&_svg]:size-5",
  lg: "[&_svg]:size-6",
  xl: "[&_svg]:size-8",
};

/**
 * O indicador de andamento solto: o ícone `loading` do kit girando, na cor e
 * na altura do texto em volta. Tem nome para o leitor de tela (`label`) e
 * fica parado no movimento reduzido.
 *
 * Para um botão que espera, use o `loading` do `Button`; para uma região
 * inteira, o `Skeleton` ou o `QueryState`; para um andamento com medida, o
 * `Progress`.
 *
 * @example
 * <Spinner />
 * <Spinner size="lg" color="primary" label="Carregando pedidos" />
 */
export function Spinner(props: SpinnerProps) {
  const { size, color, label, className, classNames, style, ...rest } = useKitDefaults(
    "Spinner",
    props,
  );
  const { messages } = useKit();
  const decorative = label === null;
  const tint =
    color === undefined
      ? undefined
      : isKitTone(color)
        ? `var(--${progressToneTokens[color]})`
        : color;
  return (
    <span
      {...rest}
      data-slot="spinner"
      data-size={size}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "status", "aria-label": label ?? messages.loading })}
      className={cn(
        // Em linha com o texto, sem empurrar a altura da linha.
        "inline-flex shrink-0 items-center justify-center align-[-0.125em] text-(--spinner-color,currentColor)",
        size ? sizeClasses[size] : "[&_svg]:size-[1em]",
        className,
      )}
      style={tint === undefined ? style : ({ ...style, "--spinner-color": tint } as CSSProperties)}
    >
      <KitIcon
        name="loading"
        data-slot="spinner-icon"
        className={cn("animate-spin motion-reduce:animate-none", classNames?.icon)}
      />
    </span>
  );
}
