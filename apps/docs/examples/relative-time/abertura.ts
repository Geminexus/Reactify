import { useSyncExternalStore } from "react";

export const minute = 60_000;
export const hour = 60 * minute;
export const day = 24 * hour;

let openedAt: number | undefined;
const subscribe = () => () => {};
const getSnapshot = () => (openedAt ??= Date.now());
const getServerSnapshot = () => undefined;

/**
 * O instante em que a tela abriu, fixo dali em diante; `undefined` no
 * servidor. As datas de mentira dos exemplos contam a partir dele, para o
 * texto relativo ser o mesmo em toda visita. No app, a data vem do registro.
 */
export function useOpenedAt(): number | undefined {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
