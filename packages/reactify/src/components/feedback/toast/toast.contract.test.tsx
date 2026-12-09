import type { RefObject } from "react";
import { BellIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { ToastCard, toastParts, toastStates } from "./toast";

describePieceContract({
  name: "Toast",
  slot: "toast",
  parts: toastParts,
  states: toastStates,
  // A ação e o fechar são `Button` (a guarda dele os cobre).
  subpieceSlots: ["button"],
  // O cartão parado, sem o host: o `Toaster` desenha o mesmo cartão por `toast.*`.
  render: (probe) => (
    <ToastCard
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do cartão é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      tone="success"
      title="Pedido enviado"
      description="O cliente recebe o aviso por e-mail."
      action={{ label: "Ver pedido", onSelect: () => {} }}
      onDismiss={() => {}}
    />
  ),
  extra: [
    () => <ToastCard tone="loading" title="Enviando faturas" onDismiss={() => {}} />,
    () => (
      <ToastCard
        tone="neutral"
        icon={<BellIcon />}
        title="Pedido arquivado"
        dismissible={false}
        onDismiss={() => {}}
      />
    ),
  ],
});
