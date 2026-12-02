import { useEffect, useRef, useState } from "react";
import { Trash2Icon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { Dialog } from "../../overlay/dialog/dialog";
import { useKit } from "../../../lib/kit-provider";

export interface ConfirmOptions {
  title: string;
  description?: string;
  /** Verbo do que acontece ("Excluir agente"), nunca "OK". */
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
 * Abre a confirmação (o `Dialog` do kit, centrado também no celular) e resolve
 * `true` (confirmou) ou `false` (cancelou, Esc ou clique fora). O host vem com
 * o `KitProvider`; sem ele montado, rejeita explícito, em vez de ficar
 * pendurado.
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
    <Dialog
      open={open}
      onOpenChange={(next) => !next && settle(false)}
      title={pending?.title ?? ""}
      description={pending?.description}
      size="sm"
      mobile="dialog"
      role="alertdialog"
      actions={
        <>
          <Button variant="outlined" color="neutral" onClick={() => settle(false)}>
            {pending?.cancelLabel ?? messages.cancel}
          </Button>
          <Button
            variant="flat"
            color={pending?.destructive ? "destructive" : "primary"}
            onClick={() => settle(true)}
          >
            {pending?.destructive && <Trash2Icon aria-hidden />}
            {pending?.confirmLabel}
          </Button>
        </>
      }
    />
  );
}
