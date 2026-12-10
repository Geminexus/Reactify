import { isKitTone, type KitColor, type KitTone } from "../foundations/vocabulary";

// A cor sólida de cada tom: o fundo do `flat` dele.
const toneSolid: Record<KitTone, string> = {
  primary: "var(--primary)",
  neutral: "var(--foreground)",
  info: "var(--state-info-solid)",
  progress: "var(--state-progress-solid)",
  success: "var(--state-success-solid)",
  warning: "var(--state-warning-solid)",
  danger: "var(--state-danger-solid)",
  destructive: "var(--destructive)",
};

/**
 * A cor exata de um `KitColor`, para pintar um traço ou um ponto: o sólido do
 * tom, ou a cor livre como veio. Interno.
 */
export function solidColor(color: KitColor): string {
  return isKitTone(color) ? toneSolid[color] : color;
}
