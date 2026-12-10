import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import { Dialog } from "../../overlay/dialog/dialog";
import type { ActionDialog } from "./action-config";

/** A ação que abre um diálogo: o `id` acha as props atuais dela na peça. */
export interface DialogAction {
  id?: string;
  dialog: ActionDialog;
}

/** Abre o diálogo de uma ação num host. */
export type OpenActionDialog = (action: DialogAction) => void;

interface Shown {
  /** A ação como estava ao abrir: vale se ela sair da lista da peça. */
  action: DialogAction;
  /** Um por abertura: o diálogo seguinte remonta, sem herdar estado do anterior. */
  key: number;
  open: boolean;
}

/**
 * O host do diálogo mais próximo. A barra, o menu e a paleta o fornecem aos
 * itens; fora deles, o `runAction` cai no host do `KitProvider` da raiz.
 */
export const ActionDialogContext = createContext<OpenActionDialog | undefined>(undefined);

/** O abridor do host mais próximo, ou `undefined` fora da barra, do menu e da paleta. */
export function useActionDialogOpener(): OpenActionDialog | undefined {
  return useContext(ActionDialogContext);
}

/**
 * Host local do `ActionConfig.dialog`, para a peça que continua montada
 * enquanto o diálogo está aberto (a barra, a raiz do menu, a raiz da paleta).
 * Guarda só qual ação abriu e lê o `dialog` dela nas `actions` atuais a cada
 * render: `loading`, `disabled` e `title` vindos do estado do app chegam ao
 * diálogo aberto, e o conteúdo fica na árvore da peça (contexto do app e
 * `KitDefaults` em volta valem). Devolve o abridor e o elemento, que a peça
 * desenha ao lado do gatilho. Interno.
 */
export function useActionDialog(
  actions: ReadonlyArray<{ id?: string; dialog?: ActionDialog }>,
): [OpenActionDialog, ReactNode] {
  const [shown, setShown] = useState<Shown | null>(null);
  const open = useCallback<OpenActionDialog>((action) => {
    setShown((current) => ({ action, key: (current?.key ?? 0) + 1, open: true }));
  }, []);
  if (!shown) return [open, null];
  const { id } = shown.action;
  const live = id === undefined ? undefined : actions.find((action) => action.id === id)?.dialog;
  return [open, renderShown(shown, live ?? shown.action.dialog, setShown)];
}

function renderShown(
  shown: Shown,
  dialog: ActionDialog,
  setShown: Dispatch<SetStateAction<Shown | null>>,
): ReactNode {
  const { key, open } = shown;
  return (
    <Dialog
      key={key}
      {...dialog}
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setShown((current) => (current?.key === key ? { ...current, open: false } : current));
        }
        dialog.onOpenChange?.(next);
      }}
      // Fechado, as props ficam até a saída terminar, para a animação de fechar.
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) setShown((current) => (current?.key === key ? null : current));
        dialog.onOpenChangeComplete?.(isOpen);
      }}
    />
  );
}

// Hosts da raiz montados, na ordem de montagem; o `openActionDialog` fala com
// o último, como o `confirm()`.
const rootHosts: OpenActionDialog[] = [];

/**
 * Abre o diálogo no host do `KitProvider` da raiz: a reserva de quem não tem
 * host local (o toast, o vazio). Ali as props ficam as da abertura, e só o
 * contexto acima do provider chega. Sem o host montado, lança, como o
 * `confirm()`. Interno: só o `runAction` chama.
 */
export function openActionDialog(action: DialogAction): void {
  const open = rootHosts.at(-1);
  if (!open) {
    throw new Error("ActionConfig.dialog exige o <KitProvider> montado na raiz do app.");
  }
  open(action);
}

const noActions: ReadonlyArray<DialogAction> = [];

/**
 * Host da raiz do `ActionConfig.dialog`. Quem monta é o `KitProvider` da
 * raiz; o app não monta outro.
 *
 * @internal
 */
export function ActionDialogHost() {
  const [open, element] = useActionDialog(noActions);
  // Layout effect: registrado antes dos efeitos dos filhos, como o `ConfirmHost`.
  useLayoutEffect(() => {
    rootHosts.push(open);
    return () => {
      rootHosts.splice(rootHosts.indexOf(open), 1);
    };
  }, [open]);
  return element;
}
