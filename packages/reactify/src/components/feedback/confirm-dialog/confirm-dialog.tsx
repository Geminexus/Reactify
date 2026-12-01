import { useEffect, useRef, useState } from "react";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { Trash2Icon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { useKit } from "../../../lib/kit-provider";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../../../primitives/alert-dialog";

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

// Um único host por app: o `confirm()` fala com ele por este ponteiro de módulo.
let openConfirm: ((pending: Pending) => void) | null = null;

/**
 * Abre a confirmação e resolve `true` (confirmou) ou `false` (cancelou, Esc ou
 * clique fora). Exige um `<ConfirmHost />` montado; sem ele, falha explícito.
 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (!openConfirm) {
      throw new Error("confirm() exige um <ConfirmHost /> montado na raiz do app.");
    }
    openConfirm({ ...options, resolve });
  });
}

/** Monte uma vez na raiz do app, ao lado do `<Toaster />`. */
export function ConfirmHost() {
  const { messages } = useKit();
  const [pending, setPending] = useState<Pending | null>(null);
  const [open, setOpen] = useState(false);
  // Espelho do pendente para resolvê-lo fora do ciclo de render (troca e desmontagem).
  const pendingRef = useRef<Pending | null>(null);

  useEffect(() => {
    openConfirm = (next) => {
      // Uma confirmação nova cancela a anterior em aberto.
      pendingRef.current?.resolve(false);
      pendingRef.current = next;
      setPending(next);
      setOpen(true);
    };
    return () => {
      openConfirm = null;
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
    <AlertDialog open={open} onOpenChange={(next) => !next && settle(false)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{pending?.title}</AlertDialogTitle>
          {pending?.description && (
            <AlertDialogDescription>{pending.description}</AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogPrimitive.Close
            render={
              <Button variant="outlined" color="neutral">
                {pending?.cancelLabel ?? messages.cancel}
              </Button>
            }
          />
          <Button
            variant="flat"
            color={pending?.destructive ? "destructive" : "primary"}
            onClick={() => settle(true)}
          >
            {pending?.destructive && <Trash2Icon aria-hidden />}
            {pending?.confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
