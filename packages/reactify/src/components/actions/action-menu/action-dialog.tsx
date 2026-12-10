import { useLayoutEffect, useState } from "react";

import { Dialog } from "../../overlay/dialog/dialog";
import type { ActionDialog } from "./action-config";

type OpenActionDialog = (dialog: ActionDialog) => void;

// Hosts montados, na ordem de montagem; o `openActionDialog` fala com o
// último, como o `confirm()`.
const hosts: OpenActionDialog[] = [];

/**
 * Abre o diálogo de uma `ActionConfig` (`dialog`) no host do `KitProvider`.
 * Um diálogo novo troca o que estiver aberto. Sem o host montado, lança,
 * como o `confirm()`. Interno: só o `runAction` chama.
 */
export function openActionDialog(dialog: ActionDialog): void {
  const open = hosts.at(-1);
  if (!open) {
    throw new Error("ActionConfig.dialog exige o <KitProvider> montado na raiz do app.");
  }
  open(dialog);
}

interface Shown {
  dialog: ActionDialog;
  /** Um por abertura: o diálogo seguinte remonta, sem herdar estado do anterior. */
  key: number;
  open: boolean;
}

/**
 * Host dos diálogos das ações (`ActionConfig.dialog`). Quem monta é o
 * `KitProvider` da raiz; o app não monta outro. Fechado, guarda as props até
 * a saída terminar, para a animação de fechar.
 *
 * @internal
 */
export function ActionDialogHost() {
  const [shown, setShown] = useState<Shown | null>(null);

  // Layout effect: registrado antes dos efeitos dos filhos, como o `ConfirmHost`.
  useLayoutEffect(() => {
    const openDialog: OpenActionDialog = (dialog) => {
      setShown((current) => ({ dialog, key: (current?.key ?? 0) + 1, open: true }));
    };
    hosts.push(openDialog);
    return () => {
      hosts.splice(hosts.indexOf(openDialog), 1);
    };
  }, []);

  if (!shown) return null;
  const { dialog, key, open } = shown;
  return (
    <Dialog
      key={key}
      {...dialog}
      open={open}
      onOpenChange={(next) => {
        if (!next)
          setShown((current) => (current?.key === key ? { ...current, open: false } : current));
        dialog.onOpenChange?.(next);
      }}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) setShown((current) => (current?.key === key ? null : current));
        dialog.onOpenChangeComplete?.(isOpen);
      }}
    />
  );
}
