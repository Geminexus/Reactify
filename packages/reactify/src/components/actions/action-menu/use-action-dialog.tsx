import {
  Suspense,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import { lazyPart } from "../../../lib/lazy-part";
import type { DialogProps } from "../../overlay/dialog/dialog";
import type { ActionDialog } from "./action-config";
import type { ActionDialogScope, DialogAction, OpenActionDialog } from "./action-dialog";
import type { DeferredViewProps } from "../../../lib/deferred-view";

// O `Dialog` (com `Drawer`, `floating-ui` e o `Alert`) fica fora do pacote de
// quem só desenha um menu ou uma barra: baixa quando alguma ação tem `dialog`.
const Dialog = lazyPart<DialogProps>(() =>
  import("../../overlay/dialog/dialog").then((module) => module.Dialog),
);

/** Baixa o `Dialog` dos diálogos de ação antes do primeiro uso. @internal */
export function preloadActionDialog(): Promise<unknown> {
  return Dialog.preload();
}

interface Shown {
  /** A ação como estava ao abrir: vale se ela sair da lista da peça. */
  action: DialogAction;
  /** Um por abertura: o diálogo seguinte remonta, sem herdar estado do anterior. */
  key: number;
  open: boolean;
}

/**
 * Host local do `ActionConfig.dialog`, para a peça que continua montada
 * enquanto o diálogo está aberto (a barra, a raiz do menu, a raiz da paleta).
 * Guarda só qual ação abriu e lê o `dialog` dela nas `actions` atuais a cada
 * render: `loading`, `disabled` e `title` vindos do estado do app chegam ao
 * diálogo aberto, e o conteúdo fica na árvore da peça (contexto do app e
 * `KitDefaults` em volta valem). Devolve o abridor e o elemento, que a peça
 * desenha ao lado do gatilho (montado mesmo quando a peça não tem mais nada
 * a mostrar, para o diálogo sair animando). Interno.
 */
export function useActionDialog(
  actions: ReadonlyArray<{ id?: string; dialog?: ActionDialog }>,
): [ActionDialogScope, ReactNode] {
  const key = useId();
  const [shown, setShown] = useState<Shown | null>(null);
  const open = useCallback<OpenActionDialog>((action) => {
    setShown((current) => ({ action, key: (current?.key ?? 0) + 1, open: true }));
  }, []);
  // Estável entre renders com as mesmas `actions`: o contexto não renderiza
  // de novo quem o lê à toa.
  const scope = useMemo<ActionDialogScope>(
    () => ({
      open,
      key,
      owns: (id) => id !== undefined && actions.some((action) => action.id === id),
    }),
    [open, key, actions],
  );
  // Adianta o `Dialog` assim que há ação com diálogo: aberto, ele monta sem
  // suspender e anima a entrada.
  const hasDialog = actions.some((action) => action.dialog !== undefined);
  useEffect(() => {
    if (hasDialog) void Dialog.preload();
  }, [hasDialog]);
  if (!shown) return [scope, null];
  const { id } = shown.action;
  const live = id === undefined ? undefined : actions.find((action) => action.id === id)?.dialog;
  return [scope, renderShown(shown, live ?? shown.action.dialog, setShown)];
}

function renderShown(
  shown: Shown,
  dialog: ActionDialog,
  setShown: Dispatch<SetStateAction<Shown | null>>,
): ReactNode {
  const { key, open } = shown;
  return (
    <Suspense key={key} fallback={null}>
      <Dialog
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
    </Suspense>
  );
}

const noActions: ReadonlyArray<DialogAction> = [];

/**
 * O diálogo do host da raiz (`ActionDialogHost`), baixado sob demanda no
 * primeiro `openActionDialog`: fica fora do pacote inicial, com o `Dialog`.
 * Liga o próprio abridor ao host por `connect`; as aberturas pedidas antes de
 * ele carregar entram por ali, na ordem.
 *
 * @internal
 */
export function RootActionDialog({ connect }: DeferredViewProps<DialogAction>) {
  const [{ open }, element] = useActionDialog(noActions);
  useLayoutEffect(() => {
    connect(open);
    return () => connect(null);
  }, [connect, open]);
  return element;
}
