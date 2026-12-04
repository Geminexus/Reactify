import type { ComponentProps } from "react";

import type { KitIconName } from "./icons";
import { useKit } from "./kit-provider";
import { cn } from "./utils";

export interface KitIconProps extends Omit<ComponentProps<"span">, "children"> {
  /** O papel do ícone (um de `kitIconNames`). */
  name: KitIconName;
}

/**
 * Desenha um ícone do kit pelo papel (`useKit().icons`) numa casa decorativa
 * (`aria-hidden`). A classe vai na casa: o tamanho se dá por
 * `[&_svg]:size-*` (com `!` onde o pai já dimensiona o `<svg>` sem
 * `size-*`), e giro ou rotação valem para o ícone de qualquer biblioteca.
 * Onde o pai dimensiona o `<svg>` filho direto, use o elemento de
 * `useKit().icons` sem a casa. Os `icons` do `KitProvider` já chegam sem
 * classes de tamanho: o kit sempre dimensiona.
 */
export function KitIcon({ name, className, ...props }: KitIconProps) {
  const { icons } = useKit();
  return (
    <span
      aria-hidden
      {...props}
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
    >
      {icons[name]}
    </span>
  );
}
