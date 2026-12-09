import { confirm } from "../../feedback/confirm-dialog/confirm-dialog";
import { warnOnce } from "../../../lib/dev-warning";
import { actionText, type ActionConfig } from "./action-config";

type RunnableAction = Pick<
  ActionConfig,
  "label" | "textValue" | "onSelect" | "confirm" | "destructive" | "href"
>;

/**
 * Se a ação pergunta antes de rodar. Link não pergunta: o tipo já barra
 * `confirm` com `href`, e em JS a combinação avisa em dev e o `confirm` é
 * ignorado, igual na barra, no menu e na paleta.
 */
export function asksConfirm(action: RunnableAction): boolean {
  if (!action.confirm) return false;
  if (action.href !== undefined) {
    warnOnce(
      "ActionConfig: ação com href não aceita confirm; confirme no destino, ou troque o href por onSelect.",
    );
    return false;
  }
  return true;
}

/**
 * Roda uma `ActionConfig`: com `confirm`, abre a confirmação do kit (a
 * destrutiva herda o `destructive` da ação, e o botão de confirmar, sem
 * `confirmLabel`, se chama como a ação: o texto do `label` ou o `textValue`;
 * sem os dois, avisa em dev e vale o `yes` das mensagens) e só chama o `onSelect` se a
 * pessoa confirmar. Sem `confirm` (ou com `href`), chama o `onSelect` na hora,
 * ainda dentro do gesto (o clique sintético de um link continua valendo).
 * Devolve se rodou. Interno: a barra, o menu e a paleta passam por aqui.
 */
export function runAction(action: RunnableAction): Promise<boolean> {
  const options = action.confirm;
  if (!options || !asksConfirm(action)) {
    action.onSelect?.();
    return Promise.resolve(true);
  }
  return confirm({
    ...options,
    // Vazio, a caixa usa o padrão das mensagens.
    confirmLabel: options.confirmLabel ?? actionText(action, "ActionConfig.confirm") ?? "",
    destructive: action.destructive,
  }).then((confirmed) => {
    if (confirmed) action.onSelect?.();
    return confirmed;
  });
}
