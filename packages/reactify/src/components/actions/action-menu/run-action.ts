import { confirm } from "../../feedback/confirm-dialog/confirm-dialog";
import { warnOnce } from "../../../lib/dev-warning";
import { actionText, type ActionConfig } from "./action-config";
import { openActionDialog, type OpenActionDialog } from "./action-dialog";

type RunnableAction = Pick<
  ActionConfig,
  "label" | "textValue" | "onSelect" | "confirm" | "destructive" | "href" | "dialog"
> & { id?: string };

/**
 * Se a ação pergunta antes de rodar. Link não pergunta: o tipo já barra
 * `confirm` com `href`, e em JS a combinação avisa em dev e o `confirm` é
 * ignorado, igual na barra, no menu e na paleta. Com `dialog`, o mesmo: o
 * diálogo é o passo seguinte, e o `confirm` é ignorado com aviso.
 */
export function asksConfirm(action: RunnableAction): boolean {
  if (!action.confirm) return false;
  if (action.href !== undefined) {
    warnOnce(
      "ActionConfig: ação com href não aceita confirm; confirme no destino, ou troque o href por onSelect.",
    );
    return false;
  }
  if (action.dialog !== undefined) {
    warnOnce(
      "ActionConfig: ação com dialog não aceita confirm; confirme dentro do diálogo (nas `actions` dele), ou tire o dialog.",
    );
    return false;
  }
  return true;
}

/**
 * Se a ação abre um diálogo do kit (o `confirm` ou o `dialog`): quem a
 * desenha num menu ou na paleta fecha antes, e a caixa fica sozinha na tela.
 * Link não abre: com `href`, o `dialog` é ignorado com aviso em dev.
 */
export function opensDialog(action: RunnableAction): boolean {
  return asksConfirm(action) || opensActionDialog(action);
}

function opensActionDialog(action: RunnableAction): boolean {
  if (action.dialog === undefined) return false;
  if (action.href !== undefined) {
    warnOnce(
      "ActionConfig: ação com href não aceita dialog; abra o diálogo no destino, ou troque o href por onSelect.",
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
 * pessoa confirmar. Com `dialog`, chama o `onSelect` e abre o `Dialog` do kit
 * no host dado (`openDialog`, o da barra, do menu ou da paleta, que lê as
 * props atuais da ação) ou, sem ele, no do `KitProvider` da raiz. Sem os
 * dois (ou com `href`), chama o `onSelect` na hora,
 * ainda dentro do gesto (o clique sintético de um link continua valendo).
 * Devolve se rodou. Interno: a barra, o menu e a paleta passam por aqui.
 */
export function runAction(
  action: RunnableAction,
  openDialog: OpenActionDialog = openActionDialog,
): Promise<boolean> {
  const options = action.confirm;
  if (!options || !asksConfirm(action)) {
    action.onSelect?.();
    if (action.dialog && opensActionDialog(action)) {
      openDialog({ id: action.id, dialog: action.dialog });
    }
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
