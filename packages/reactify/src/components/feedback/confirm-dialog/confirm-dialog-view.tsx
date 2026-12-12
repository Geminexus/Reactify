import { useLayoutEffect, useRef, useState } from "react";

import { Confirmation } from "../../overlay/dialog/confirmation";
import { ConfirmationSession } from "../../overlay/dialog/confirmation-session";
import { useKit } from "../../../lib/kit-provider";
import type { ConnectConfirm, OpenConfirm, Pending } from "./confirm-dialog";

/**
 * A caixa do `confirm()`, baixada sob demanda pelo `ConfirmHost` no primeiro
 * pedido (fica fora do pacote inicial: traz o `Dialog` e o que ele usa). Liga
 * o próprio abridor ao host por `connect`; os pedidos que chegaram antes dela
 * carregar entram por ali, na ordem.
 *
 * @internal
 */
export function ConfirmDialogView({ connect }: { connect: ConnectConfirm }) {
  const { messages } = useKit();
  const [pending, setPending] = useState<Pending | null>(null);
  const [open, setOpen] = useState(false);
  // Um por pedido mostrado (`ConfirmationSession`): o carregando e o erro de um
  // nunca aparecem na caixa do seguinte.
  const [request, setRequest] = useState(0);
  // Espelho do pendente para resolvê-lo fora do ciclo de render (troca e desmontagem).
  const pendingRef = useRef<Pending | null>(null);
  // O pedido cujo `onConfirm` terminou bem: o fechar que vem em seguida resolve `true`.
  const confirmedRef = useRef<Pending | null>(null);

  // Pedidos que chegaram com um `onConfirm` em andamento: esperam a vez.
  const queueRef = useRef<Pending[]>([]);
  const sendingRef = useRef(false);
  const showNextRef = useRef<() => boolean>(() => false);

  // Layout effect: liga ao host antes da pintura, e os pedidos guardados
  // durante o carregamento abrem já no primeiro quadro da caixa.
  useLayoutEffect(() => {
    const queue = queueRef.current;
    const show = (next: Pending) => {
      pendingRef.current = next;
      setPending(next);
      setRequest((count) => count + 1);
      setOpen(true);
    };
    const openConfirm: OpenConfirm = (next) => {
      if (pendingRef.current && (sendingRef.current || queue.length > 0)) {
        // Enviando: a caixa em andamento fica, e o novo pedido espera o desfecho dela.
        // Com fila (a caixa ficou com o erro de um envio), o novo entra no fim dela.
        queue.push(next);
        return;
      }
      // Parada (sem envio), a confirmação anterior é cancelada pela nova.
      pendingRef.current?.resolve(false);
      show(next);
    };
    showNextRef.current = () => {
      const next = queue.shift();
      if (next) show(next);
      return next !== undefined;
    };
    connect(openConfirm);
    return () => {
      connect(null);
      // Caixa desmontada: quem aguardava não fica pendurado.
      pendingRef.current?.resolve(false);
      pendingRef.current = null;
      sendingRef.current = false;
      for (const waiting of queue.splice(0)) waiting.resolve(false);
    };
  }, [connect]);

  function settle(confirmed: boolean) {
    pendingRef.current?.resolve(confirmed);
    pendingRef.current = null;
    sendingRef.current = false;
    // Com pedido na fila, a caixa fica aberta e troca de conteúdo.
    if (!showNextRef.current()) setOpen(false);
  }

  /**
   * O `onConfirm` da `Confirmation`: o carregando, o erro (`errorDetail`) e o
   * fechar ao terminar são dela. Aqui fica só o desfecho do pedido: terminou
   * bem, o fechar seguinte resolve `true`.
   */
  function runConfirm(): Promise<void> | undefined {
    const current = pendingRef.current;
    if (!current) return undefined;
    if (!current.onConfirm) {
      confirmedRef.current = current;
      return undefined;
    }
    // Se lançar antes de devolver a `Promise`, a exceção sobe à `Confirmation`
    // (que mostra o erro) sem marcar envio: a fila não fica presa. O retorno que
    // não é `Promise` (JS, `any`) vale como envio que terminou bem.
    const sending = Promise.resolve(current.onConfirm());
    sendingRef.current = true;
    return sending.then(
      () => {
        confirmedRef.current = current;
      },
      (failure: unknown) => {
        // Outra chamada ou o desmonte já resolveram este pedido: nada a mostrar.
        if (pendingRef.current !== current) return;
        sendingRef.current = false;
        throw failure;
      },
    );
  }

  return (
    <ConfirmationSession.Provider value={request}>
      <Confirmation
        kind="confirm"
        open={open}
        // Esperando o `onConfirm`, a `Confirmation` não pede para fechar.
        onOpenChange={(next) => {
          if (next) return;
          const confirmed =
            confirmedRef.current !== null && confirmedRef.current === pendingRef.current;
          confirmedRef.current = null;
          settle(confirmed);
        }}
        title={pending?.title ?? ""}
        description={pending?.description}
        // Sem verbo (a ação de rótulo em nó sem `textValue`), o padrão das mensagens.
        confirmLabel={pending?.confirmLabel || messages.yes}
        cancelLabel={pending?.cancelLabel ?? messages.cancel}
        destructive={pending?.destructive ?? false}
        onConfirm={runConfirm}
        className={pending?.className}
        classNames={pending?.classNames}
        slots={pending?.slots}
        slotProps={pending?.slotProps}
      />
    </ConfirmationSession.Provider>
  );
}
