import { createContext, Suspense, useContext } from "react";

import { lazyView, useDeferredView } from "../../../lib/deferred-view";
import type { ActionDialog } from "./action-config";

/** A ação que abre um diálogo: o `id` acha as props atuais dela na peça. */
export interface DialogAction {
  id?: string;
  dialog: ActionDialog;
}

/** Abre o diálogo de uma ação num host. */
export type OpenActionDialog = (action: DialogAction) => void;

/** Um host local: o abridor e quais ações ele conhece (pelo `id`). */
export interface ActionDialogScope {
  open: OpenActionDialog;
  /** A chave do host: junto com o `id`, identifica a ação em andamento na peça. */
  key: string;
  /** Se a ação de `id` é da peça dona do host (só ela lê as props atuais). */
  owns: (id: string | undefined) => boolean;
}

/**
 * O host do diálogo mais próximo. A barra, o menu, o menu de contexto e a
 * paleta o fornecem aos itens; fora deles, o `runAction` cai no host do
 * `KitProvider` da raiz.
 */
export const ActionDialogContext = createContext<ActionDialogScope | undefined>(undefined);

/** O host mais próximo, ou `undefined` fora da barra, dos menus e da paleta. */
export function useActionDialogScope(): ActionDialogScope | undefined {
  return useContext(ActionDialogContext);
}

/** O abridor do host mais próximo, ou `undefined` fora da barra, dos menus e da paleta. */
export function useActionDialogOpener(): OpenActionDialog | undefined {
  return useContext(ActionDialogContext)?.open;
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

function registerRootHost(open: OpenActionDialog): () => void {
  rootHosts.push(open);
  return () => {
    rootHosts.splice(rootHosts.indexOf(open), 1);
  };
}

// Abertura guardada quando o host sai antes do diálogo chegar: some, como
// sumiria o diálogo aberto num host desmontado.
function discard(): void {}

// O diálogo fica num módulo à parte, baixado só na primeira abertura: o
// `KitProvider` (e todo `Button`) não leva o `Dialog` ao pacote inicial.
const RootActionDialog = lazyView<DialogAction>(
  // Junto com o `Dialog`: aberto logo em seguida, ele monta sem suspender e anima.
  () =>
    import("./use-action-dialog").then(async (module) => {
      await module.preloadActionDialog();
      return module.RootActionDialog;
    }),
  "ActionConfig.dialog: o diálogo não carregou; a abertura foi descartada.",
  discard,
);

/**
 * Host da raiz do `ActionConfig.dialog`. Quem monta é o `KitProvider` da
 * raiz; o app não monta outro. Não desenha nada até a primeira abertura; aí
 * baixa o diálogo, e as aberturas pedidas enquanto ele carrega valem quando
 * ele chega. Registrado num layout effect, antes dos efeitos dos filhos, como
 * o `ConfirmHost`.
 *
 * @internal
 */
export function ActionDialogHost() {
  const { requested, connect } = useDeferredView(registerRootHost, discard);
  if (!requested) return null;
  return (
    <Suspense fallback={null}>
      <RootActionDialog connect={connect} />
    </Suspense>
  );
}
