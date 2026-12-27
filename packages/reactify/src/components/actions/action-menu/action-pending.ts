import { useId, useSyncExternalStore } from "react";

import type { ActionConfig } from "./action-config";
import { useActionDialogScope } from "./action-dialog";
import { runAction } from "./run-action";

// Quantas execuções assíncronas cada ação tem em andamento. Fica fora do
// React: o item do menu desmonta quando o menu fecha, e ao reabrir a ação
// ainda aparece em andamento.
const running = new Map<string, number>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function notify(): void {
  for (const listener of listeners) listener();
}

function track(key: string, settled: Promise<void>): void {
  running.set(key, (running.get(key) ?? 0) + 1);
  notify();
  void settled.then(() => {
    const left = (running.get(key) ?? 1) - 1;
    if (left > 0) running.set(key, left);
    else running.delete(key);
    notify();
  });
}

const neverPending = () => false;

type PendingAction = Parameters<typeof runAction>[0] & Pick<ActionConfig, "loading">;

/**
 * Roda uma ação e diz se ela está em andamento: o `loading` dado pelo app ou
 * o `onSelect` assíncrono que ainda não terminou. Dentro de uma barra, de um
 * menu ou da paleta, o andamento é da ação na peça (o botão da barra e o item
 * de "Mais ações" mostram o mesmo); fora delas, é do próprio botão. Interno.
 */
export function useActionRun(action: PendingAction): {
  /** Em andamento: desabilita a ação e mostra o indicador. */
  loading: boolean;
  /** Roda a ação pelo `runAction`, no host de diálogo da peça em volta. */
  run: () => Promise<boolean>;
} {
  const scope = useActionDialogScope();
  const own = useId();
  const key = scope && action.id !== undefined ? `${scope.key}\n${action.id}` : own;
  const pending = useSyncExternalStore(subscribe, () => running.has(key), neverPending);
  return {
    loading: action.loading === true || pending,
    run: () => runAction(action, scope?.open, (settled) => track(key, settled)),
  };
}
