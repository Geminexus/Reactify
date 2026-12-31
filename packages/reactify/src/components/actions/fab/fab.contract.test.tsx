import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Fab, fabParts, fabStates } from "./fab";

const actions = [
  { id: "pedido", label: "Novo pedido", icon: <span aria-hidden>+</span>, onSelect: () => {} },
  { id: "cliente", label: "Novo cliente", icon: <span aria-hidden>+</span>, onSelect: () => {} },
  {
    id: "limpar",
    label: "Limpar a fila",
    destructive: true,
    disabled: "A fila já está vazia",
    onSelect: () => {},
  },
];

describePieceContract({
  name: "Fab",
  slot: "fab",
  parts: fabParts,
  states: fabStates,
  // O botão é o `Button` do kit, com a guarda dele.
  subpieceSlots: ["button"],
  render: (probe) => (
    <Fab
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      icon={<span aria-hidden>+</span>}
      label="Criar"
      extended
      backdrop
      defaultOpen
      actions={actions}
    />
  ),
  extra: [
    () => (
      <Fab
        icon={<span aria-hidden>+</span>}
        label="Novo pedido"
        anchor="container"
        position="bottom-start"
        draggable
        onClick={() => {}}
      />
    ),
  ],
});
