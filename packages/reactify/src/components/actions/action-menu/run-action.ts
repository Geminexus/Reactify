import { confirm } from "../../feedback/confirm-dialog/confirm-dialog";
import type { ActionConfig } from "./action-menu";

/**
 * Roda uma `ActionConfig`: com `confirm`, abre a confirmação do kit (a
 * destrutiva herda o `destructive` da ação) e só chama o `onSelect` se a
 * pessoa confirmar. Sem `confirm`, chama o `onSelect` na hora, ainda dentro
 * do gesto (o clique sintético de um link continua valendo). Devolve se rodou.
 * Interno: a barra, o menu e a paleta passam por aqui.
 */
export function runAction(
  action: Pick<ActionConfig, "onSelect" | "confirm" | "destructive">,
): Promise<boolean> {
  if (!action.confirm) {
    action.onSelect?.();
    return Promise.resolve(true);
  }
  return confirm({ ...action.confirm, destructive: action.destructive }).then((confirmed) => {
    if (confirmed) action.onSelect?.();
    return confirmed;
  });
}
