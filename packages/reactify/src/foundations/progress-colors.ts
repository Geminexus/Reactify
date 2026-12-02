import type { KitThemeToken } from "./contrast";
import type { KitTone } from "./vocabulary";

/**
 * Token do traço do `Progress` para cada tom do kit. O traço é informação (a
 * parte feita), então pede 3:1 contra o trilho e as superfícies em volta nos
 * dois temas; `contrast.test.ts` cobre cada tom por `progressPairs`.
 *
 * Quase todo tom usa a cor sólida do `flat`. O `warning` usa a cor de texto do
 * tom: o amarelo sólido fica perto de 1,5:1 sobre o fundo claro. A `primary`
 * usa o contorno da primária (`primary-outline`): o vermelho de ação fica
 * abaixo de 3:1 sobre o trilho (`border`) no escuro.
 */
export const progressToneTokens = {
  primary: "primary-outline",
  neutral: "foreground",
  info: "state-info-solid",
  progress: "state-progress-solid",
  success: "state-success-solid",
  warning: "state-warning-foreground",
  danger: "state-danger-solid",
  destructive: "destructive",
} as const satisfies Record<KitTone, KitThemeToken>;
