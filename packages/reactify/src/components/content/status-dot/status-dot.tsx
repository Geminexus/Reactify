import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";

import { progressToneTokens } from "../../../foundations/progress-colors";
import { isKitTone, type KitColor } from "../../../foundations/vocabulary";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";

/** As partes do `StatusDot` que aceitam classe em `classNames`. */
export const statusDotParts = ["dot", "label"] as const;
export type StatusDotPart = (typeof statusDotParts)[number];

/** Os atributos `data-*` estáveis do `StatusDot`. */
export const statusDotStates = [
  { part: "root", attr: "data-pulse", when: "O ponto pulsa (`pulse`): algo acontece agora." },
] as const satisfies readonly StateAttribute<StatusDotPart | "root">[];

export interface StatusDotProps
  extends Omit<ComponentPropsWithRef<"span">, "color" | "children" | "className">, KitCommonProps {
  /**
   * O que o ponto diz ("Online", "Sincronizando"). Aparece ao lado do ponto;
   * com `hideLabel`, só o leitor de tela o ouve. A cor nunca é o único sinal.
   */
  label: ReactNode;
  /** Esconde o texto do rótulo (o ponto no canto de um avatar, numa célula estreita). */
  hideLabel?: boolean | undefined;
  /** Um tom do kit ou uma cor CSS. Padrão: `"success"`. */
  color?: KitColor | undefined;
  /** Uma onda sai do ponto, em laço: ao vivo, gravando, sincronizando. Padrão: `false`. */
  pulse?: boolean | undefined;
  /** O tamanho do ponto. Padrão: `"md"`. */
  size?: "sm" | "md" | "lg" | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`statusDotParts`). */
  classNames?: ClassNames<StatusDotPart> | undefined;
}

const sizeClasses = { sm: "size-1.5", md: "size-2", lg: "size-2.5" } as const;

/**
 * Um ponto colorido com o estado de algo, e o texto que o diz: online ou
 * offline, ao vivo, sincronizando, pago ou pendente numa linha densa. Com
 * `pulse`, uma onda sai do ponto (parada no movimento reduzido). O rótulo é
 * obrigatório: escondido ou não, é ele que o leitor de tela lê.
 *
 * Para o estado com mais peso (um selo), use o `Chip`.
 *
 * @example
 * <StatusDot label="Online" />
 * <StatusDot label="Sincronizando" color="progress" pulse />
 */
export function StatusDot(props: StatusDotProps) {
  const {
    label,
    hideLabel = false,
    color = "success",
    pulse = false,
    size = "md",
    className,
    classNames,
    style,
    ...rest
  } = useKitDefaults("StatusDot", props);
  if (label === undefined || label === null || label === "") {
    warnOnce(
      "StatusDot: sem `label`, o estado não chega ao leitor de tela (a cor não pode ser o único sinal). Passe o `label`; `hideLabel` o esconde da tela.",
    );
  }
  return (
    <span
      {...rest}
      data-slot="status-dot"
      data-pulse={pulse || undefined}
      className={cn("inline-flex min-w-0 items-center gap-2 text-ui text-foreground", className)}
      style={
        {
          ...style,
          "--status-color": isKitTone(color) ? `var(--${progressToneTokens[color]})` : color,
        } as CSSProperties
      }
    >
      <span
        aria-hidden
        data-slot="status-dot-dot"
        className={cn(
          "relative inline-flex shrink-0 rounded-full bg-(--status-color)",
          sizeClasses[size],
          pulse && "motion-ping",
          classNames?.dot,
        )}
      />
      <span
        data-slot="status-dot-label"
        className={cn(hideLabel ? "sr-only" : "min-w-0", classNames?.label)}
      >
        {label}
      </span>
    </span>
  );
}
