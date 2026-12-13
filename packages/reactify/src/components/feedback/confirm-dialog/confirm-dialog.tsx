import { Suspense } from "react";

import { lazyView, useDeferredView, type ConnectView } from "../../../lib/deferred-view";

// Só o tipo: a `Confirmation` (e o `Dialog` por trás dela) chega pelo
// `ConfirmDialogView`, baixado no primeiro pedido.
import type { ConfirmationProps } from "../../overlay/dialog/confirmation";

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

/** @internal Um pedido do `confirm()` à espera do desfecho. */
export interface Pending extends ConfirmOptions {
  resolve: (confirmed: boolean) => void;
}

/** @internal Abre (ou enfileira) um pedido numa caixa. */
export type OpenConfirm = (pending: Pending) => void;

/** @internal Liga a caixa carregada ao host (`null` ao desmontar). */
export type ConnectConfirm = ConnectView<Pending>;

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

function registerHost(open: OpenConfirm): () => void {
  hosts.push(open);
  return () => {
    hosts.splice(hosts.indexOf(open), 1);
  };
}

function cancel(pending: Pending): void {
  pending.resolve(false);
}

// A caixa fica num módulo à parte, baixado só no primeiro `confirm()`: o
// `KitProvider` (e todo `Button`, que lê o kit) não leva o `Dialog` ao pacote
// inicial do app. Se não baixar, o pedido resolve `false`, como um cancelar.
const ConfirmDialogView = lazyView<Pending>(
  () => import("./confirm-dialog-view").then((module) => module.ConfirmDialogView),
  "confirm(): a caixa de confirmação não carregou; o pedido resolve false.",
  cancel,
);

/**
 * Host do `confirm()`. Quem monta é o `KitProvider`; o app não monta outro.
 * Não desenha nada até o primeiro pedido; aí baixa a caixa
 * (`ConfirmDialogView`), e os pedidos feitos enquanto ela carrega abrem
 * quando ela chega, na ordem. O registro é num layout effect: um filho que
 * chama `confirm()` no próprio `useLayoutEffect` de montagem já acha o host.
 *
 * @internal
 */
export function ConfirmHost() {
  const { requested, connect } = useDeferredView(registerHost, cancel);
  if (!requested) return null;
  return (
    <Suspense fallback={null}>
      <ConfirmDialogView connect={connect} />
    </Suspense>
  );
}
