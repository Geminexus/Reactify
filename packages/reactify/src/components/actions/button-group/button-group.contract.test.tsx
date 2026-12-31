import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Button } from "../button/button";
import { ButtonGroup, buttonGroupStates } from "./button-group";

describePieceContract({
  name: "ButtonGroup",
  slot: "button-group",
  // Só a raiz: a classe entra por `className`.
  parts: [],
  states: buttonGroupStates,
  // Os botões de dentro são o `Button` do kit, com a guarda dele.
  subpieceSlots: ["button"],
  render: (probe) => (
    <ButtonGroup
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Histórico"
      block
      disabled
    >
      <Button>Desfazer</Button>
      <Button>Refazer</Button>
    </ButtonGroup>
  ),
  extra: [
    () => (
      <ButtonGroup label="Documentos do pedido" orientation="vertical">
        <Button>Nota fiscal</Button>
        <Button>Romaneio</Button>
      </ButtonGroup>
    ),
  ],
});
