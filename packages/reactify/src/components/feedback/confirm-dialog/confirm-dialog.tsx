import { useLayoutEffect, useRef, useState } from "react";

import { Confirmation, type ConfirmationProps } from "../../overlay/dialog/confirmation";
import { ConfirmationSession } from "../../overlay/dialog/confirmation-session";
import { useKit } from "../../../lib/kit-provider";

export interface ConfirmOptions extends Partial<
  Pick<ConfirmationProps, "className" | "classNames" | "slots" | "slotProps">
> {
  title: string;
  description?: string;
  /** Verbo do que acontece ("Excluir fatura"), nunca "OK". */
  confirmLabel: string;
  /** Rótulo de quem desiste; o padrão é o `cancel` das mensagens do kit. */
  cancelLabel?: string;
  /** Apaga ou interrompe: botão destrutivo, com ícone e texto. */
  destructive?: boolean;
  /**
   * Roda ao confirmar; a caixa espera, carregando (Cancelar, o X, o Esc e o
   * clique fora não fecham). Rejeitar mostra o erro nela, com
   * `messages.actionFailed` e o detalhe do servidor (`errorDetail`, nunca a
   * `message` crua), e confirmar de novo roda outra vez.
   */
  onConfirm?: () => Promise<unknown>;
}

interface Pending extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

type OpenConfirm = (pending: Pending) => void;

// Hosts montados, na ordem de montagem; o `confirm()` fala com o último. Cada
// `KitProvider` monta o seu, e um provider aninhado que sai não derruba o de fora.
const hosts: OpenConfirm[] = [];

/**
 * Abre a confirmação (a `Confirmation` do kit, `kind="confirm"`, centrada
 * também no celular) e resolve `true` (confirmou) ou `false` (cancelou, Esc ou
 * clique fora). Com `onConfirm`, só resolve `true` quando ele resolve; se
 * rejeitar, a caixa fica aberta com o erro e deixa tentar de novo, e Cancelar
 * resolve `false`. O host vem com o `KitProvider`; sem ele montado, rejeita
 * explícito, em vez de ficar pendurado.
 *
 * Customização: `className`, `classNames`, `slots` e `slotProps` da chamada valem só para
 * ela (a instância) e somam aos padrões da chave `Confirmation`. O host é
 * montado só pelo `KitProvider` da raiz, então só os padrões desse provider
 * chegam aqui; um `KitDefaults` ou provider aninhado em volta de quem chama
 * não chega. Para um trecho, passe as opções na própria chamada.
 *
 * Com um `onConfirm` em andamento, um `confirm()` novo entra numa fila e a caixa
 * só abre para ele quando o pedido em andamento terminar.
 *
 * Sob `StrictMode`, em desenvolvimento, o host é desmontado e remontado: a
 * promessa de um `confirm()` feito no efeito de montagem resolve `false` na
 * limpeza, e o efeito, rodando de novo, abre outra caixa. Se o efeito se protege
 * por `ref` e não roda duas vezes, a primeira caixa continua aberta sem dono (a
 * promessa já resolveu `false`) e confirmar nela não roda o `onConfirm`. A fila
 * não muda isso; só afeta o desenvolvimento.
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    const open = hosts.at(-1);
    if (!open) {
      throw new Error("confirm() exige o <KitProvider> montado na raiz do app.");
    }
    open({ ...options, resolve });
  });
}

/**
 * Host do `confirm()`. Quem monta é o `KitProvider`; o app não monta outro.
 *
 * @internal
 */
export function ConfirmHost() {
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

  // Layout effect: o host precisa estar registrado também quando um filho
  // chama `confirm()` no próprio `useLayoutEffect` de montagem.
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
    hosts.push(openConfirm);
    return () => {
      hosts.splice(hosts.indexOf(openConfirm), 1);
      // Host desmontado: quem aguardava não fica pendurado.
      pendingRef.current?.resolve(false);
      pendingRef.current = null;
      sendingRef.current = false;
      for (const waiting of queue.splice(0)) waiting.resolve(false);
    };
  }, []);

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
