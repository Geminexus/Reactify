import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { Confirmation, type ConfirmationProps } from "../../overlay/dialog/confirmation";
import { useKit } from "../../../lib/kit-provider";
import { errorDetail } from "../../../lib/error-detail";

export interface ConfirmOptions extends Partial<
  Pick<ConfirmationProps, "className" | "classNames" | "slots">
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
 * Customização: `className`, `classNames` e `slots` da chamada valem só para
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

/** Host do `confirm()`. Quem monta é o `KitProvider`; o app não monta outro. */
export function ConfirmHost() {
  const { messages } = useKit();
  const [pending, setPending] = useState<Pending | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ReactNode>(null);
  // Espelho do pendente para resolvê-lo fora do ciclo de render (troca e desmontagem).
  const pendingRef = useRef<Pending | null>(null);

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
      setLoading(false);
      setError(null);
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

  async function runConfirm() {
    const current = pendingRef.current;
    if (!current?.onConfirm) return settle(true);
    setError(null);
    setLoading(true);
    sendingRef.current = true;
    try {
      await current.onConfirm();
    } catch (failure) {
      // Outra chamada ou o desmonte já resolveram este pedido: nada a mostrar.
      if (pendingRef.current !== current) return;
      sendingRef.current = false;
      setLoading(false);
      setError(errorDetail(failure) ?? true);
      return;
    }
    if (pendingRef.current !== current) return;
    // Sem `setLoading(false)`: o botão segue carregando até a caixa sair; o
    // próximo pedido zera o estado.
    settle(true);
  }

  return (
    <Confirmation
      kind="confirm"
      open={open}
      // Esperando o `onConfirm`, nada fecha a caixa.
      onOpenChange={(next) => !next && !loading && settle(false)}
      title={pending?.title ?? ""}
      description={pending?.description}
      confirmLabel={pending?.confirmLabel ?? ""}
      cancelLabel={pending?.cancelLabel ?? messages.cancel}
      destructive={pending?.destructive ?? false}
      loading={loading}
      error={error}
      onConfirm={() => void runConfirm()}
      className={pending?.className}
      classNames={pending?.classNames}
      slots={pending?.slots}
    />
  );
}
