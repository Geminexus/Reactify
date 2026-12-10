import type { RefObject } from "react";
import { PencilIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import type { ActionConfig } from "../action-menu/action-config";
import { ActionBar, actionBarParts, actionBarStates } from "./action-bar";

const actions: ActionConfig[] = [
  { id: "edit", label: "Editar", icon: <PencilIcon />, onSelect: () => {} },
  { id: "export", label: "Exportar", disabled: "Sem permissão", onSelect: () => {} },
  { id: "archive", label: "Arquivar", overflow: "always", onSelect: () => {} },
  { id: "delete", label: "Excluir", destructive: true, onSelect: () => {} },
];

describePieceContract({
  name: "ActionBar",
  slot: "action-bar",
  parts: actionBarParts,
  states: actionBarStates,
  // Os botões são `Button` e o "Mais ações" é um `ActionMenu`: a guarda deles os cobre.
  subpieceSlots: ["button", "action-menu", "truncated-text"],
  render: (probe) => (
    <ActionBar
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz da barra é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      variant="bar"
      aria-label="Ações da fatura"
      primaryAction={{ id: "send", label: "Enviar fatura", loading: true, onSelect: () => {} }}
      actions={actions}
    >
      2 faturas
    </ActionBar>
  ),
  extra: [() => <ActionBar actions={actions} />],
});
