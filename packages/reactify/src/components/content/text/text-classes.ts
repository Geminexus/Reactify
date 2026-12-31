import type { TextColor } from "./text";

// As classes comuns ao `Text` e ao `Heading`. Interno: não sai pela raiz.

/** A classe de cada cor de texto; `inherit` não põe classe. */
export const textColorClass: Record<TextColor, string | undefined> = {
  default: "text-foreground",
  muted: "text-muted-foreground",
  primary: "text-primary-outline",
  success: "text-state-success-foreground",
  warning: "text-state-warning-foreground",
  danger: "text-state-danger-foreground",
  info: "text-state-info-foreground",
  inherit: undefined,
};

/** A classe de cada alinhamento. */
export const textAlignClass = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
} as const;
