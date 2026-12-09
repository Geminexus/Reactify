import type { RefObject } from "react";
import { PencilIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import type { ActionConfig } from "./action-config";
import { ActionMenu, actionMenuParts, actionMenuStates } from "./action-menu";

const actions: ActionConfig[] = [
  { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: () => {} },
  { id: "invoice", label: "Ver fatura", href: "/faturas/42" },
  { id: "export", label: "Exportar", disabled: "Sem permissão", onSelect: () => {} },
  { id: "sync", label: "Sincronizar", loading: true, onSelect: () => {} },
  { id: "delete", label: "Excluir", destructive: true, onSelect: () => {} },
];

describePieceContract({
  name: "ActionMenu",
  slot: "action-menu",
  parts: actionMenuParts,
  states: actionMenuStates,
  // Marcas do Base UI na caixa do menu (foco e dono da árvore), fora do nosso estado.
  internalAttrs: ["data-base-ui-focusable", "data-rootownerid"],
  // A raiz é o botão de reticências: um `Button` (a guarda dele o cobre).
  subpieceSlots: ["button"],
  render: (probe) => (
    <ActionMenu
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do menu é um `button`.
      ref={probe.ref as RefObject<HTMLButtonElement | null>}
      actions={actions}
      defaultOpen
    />
  ),
});
