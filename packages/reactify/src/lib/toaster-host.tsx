import type { ToasterProps as SonnerToasterProps } from "sonner";

import { Toaster as ToasterPrimitive } from "../primitives/sonner";
import { useOptionalTheme } from "./theme";

// O contexto vive no módulo folha; reexportado para quem já o importa daqui.
export { ToasterMountedContext } from "./toaster-mounted";

export type ToastPosition = NonNullable<SonnerToasterProps["position"]>;

export interface ToasterProps extends Omit<SonnerToasterProps, "position"> {
  /**
   * Canto da tela onde os toasts aparecem. Padrão: `bottom-right`. Abaixo de
   * 600px, o toast ocupa a largura da tela (menos a margem) e só o lado de
   * cima ou de baixo vale.
   */
  position?: ToastPosition;
}

/** O host do sonner com o tema do kit; o `Toaster` público e o provider o usam. */
export function ToasterHost({ position = "bottom-right", ...props }: ToasterProps) {
  const kitTheme = useOptionalTheme()?.resolvedTheme;
  return (
    <ToasterPrimitive {...props} position={position} theme={props.theme ?? kitTheme ?? "system"} />
  );
}
