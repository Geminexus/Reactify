import { confirm } from "../../feedback/confirm-dialog/confirm-dialog";
import { warnOnce } from "../../../lib/dev-warning";
import { isThenable } from "../../../lib/is-thenable";
import { actionText, type ActionConfig } from "./action-config";
import { openActionDialog, type OpenActionDialog } from "./action-dialog";

type RunnableAction = Pick<
  ActionConfig,
  | "label"
  | "textValue"
  | "onSelect"
  | "confirm"
  | "destructive"
  | "href"
  | "dialog"
  | "successMessage"
  | "errorMessage"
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
 *
 * `onSelect` que devolve uma promessa é ação assíncrona: `onPending` recebe
 * a promessa que termina junto (nunca rejeita), para quem desenha a ação
 * mostrá-la em andamento; a rejeição vira o aviso de erro do kit e o fim
 * bom, o `successMessage`, se houver.
 *
 * Devolve se rodou. Interno: a barra, o menu e a paleta passam por aqui.
 */
export function runAction(
  action: RunnableAction,
  openDialog: OpenActionDialog = openActionDialog,
  onPending?: (settled: Promise<void>) => void,
): Promise<boolean> {
  const options = action.confirm;
  if (!options || !asksConfirm(action)) {
    select(action, onPending);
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
    if (confirmed) select(action, onPending);
    return confirmed;
  });
}

// O toast fica fora do pacote de quem só desenha um botão: baixa no primeiro aviso.
function feedback() {
  return import("./action-feedback");
}

/**
 * Chama o `onSelect`. O síncrono que lança segue lançando (erro de código,
 * à vista de quem chamou); o assíncrono que rejeita vira aviso, e o erro vai
 * ao console: a falha nunca some em silêncio.
 */
function select(action: RunnableAction, onPending?: (settled: Promise<void>) => void): void {
  const result: unknown = action.onSelect?.();
  const { errorMessage } = action;
  // O aviso de sucesso é do `onSelect` sozinho: o link e o diálogo têm o próprio fim.
  const successMessage =
    action.href === undefined && action.dialog === undefined ? action.successMessage : undefined;
  if (!isThenable(result)) {
    if (successMessage !== undefined)
      void feedback().then((m) => m.showActionSuccess(successMessage));
    return;
  }
  const settled = Promise.resolve(result).then(
    () => {
      if (successMessage !== undefined) {
        return feedback().then((m) => m.showActionSuccess(successMessage));
      }
    },
    (error: unknown) => {
      console.error(error);
      return feedback().then((m) => m.showActionError(error, errorMessage));
    },
  );
  // Se o aviso não carregar, o andamento termina do mesmo jeito.
  onPending?.(settled.catch(() => undefined));
}
