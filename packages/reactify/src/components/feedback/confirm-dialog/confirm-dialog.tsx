import { useEffect, useRef, useState } from "react";

import { Confirmation, type ConfirmationProps } from "../../overlay/dialog/confirmation";
import { useKit } from "../../../lib/kit-provider";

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
 * clique fora). O host vem com o `KitProvider`; sem ele montado, rejeita
 * explícito, em vez de ficar pendurado.
 *
 * Customização: `className`, `classNames` e `slots` da chamada valem só para
 * ela (a instância) e somam aos padrões da chave `Confirmation`. O host é
 * montado só pelo `KitProvider` da raiz, então só os padrões desse provider
 * chegam aqui; um `KitDefaults` ou provider aninhado em volta de quem chama
 * não chega. Para um trecho, passe as opções na própria chamada.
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
  // Espelho do pendente para resolvê-lo fora do ciclo de render (troca e desmontagem).
  const pendingRef = useRef<Pending | null>(null);

  useEffect(() => {
    const openConfirm: OpenConfirm = (next) => {
      // Uma confirmação nova cancela a anterior em aberto.
      pendingRef.current?.resolve(false);
      pendingRef.current = next;
      setPending(next);
      setOpen(true);
    };
    hosts.push(openConfirm);
    return () => {
      hosts.splice(hosts.indexOf(openConfirm), 1);
      // Host desmontado: quem aguardava não fica pendurado.
      pendingRef.current?.resolve(false);
      pendingRef.current = null;
    };
  }, []);

  function settle(confirmed: boolean) {
    pendingRef.current?.resolve(confirmed);
    pendingRef.current = null;
    setOpen(false);
  }

  return (
    <Confirmation
      kind="confirm"
      open={open}
      onOpenChange={(next) => !next && settle(false)}
      title={pending?.title ?? ""}
      description={pending?.description}
      confirmLabel={pending?.confirmLabel ?? ""}
      cancelLabel={pending?.cancelLabel ?? messages.cancel}
      destructive={pending?.destructive ?? false}
      onConfirm={() => settle(true)}
      className={pending?.className}
      classNames={pending?.classNames}
      slots={pending?.slots}
    />
  );
}
