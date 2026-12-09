import type { RefObject } from "react";
import { PencilIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import type { ActionConfig } from "../action-menu/action-config";
import { ContextMenu, contextMenuParts, contextMenuStates } from "./context-menu";

const actions: ActionConfig[] = [
  { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: () => {} },
  { id: "invoice", label: "Ver fatura", href: "/faturas/42" },
  { id: "export", label: "Exportar", disabled: "Sem permissão", onSelect: () => {} },
  { id: "delete", label: "Excluir", destructive: true, onSelect: () => {} },
];

describePieceContract({
  name: "ContextMenu",
  slot: "context-menu",
  parts: contextMenuParts,
  states: contextMenuStates,
  // Marcas do Base UI na caixa do menu (foco e dono da árvore), fora do nosso estado.
  internalAttrs: ["data-base-ui-focusable", "data-rootownerid"],
  render: (probe) => (
    <ContextMenu
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a área é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      actions={actions}
      defaultOpen
    >
      <div>Pedido PED-1042</div>
    </ContextMenu>
  ),
});
