import type { RefObject } from "react";
import { StarIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { ChipGroup, chipGroupParts, chipGroupStates, type ChipGroupItem } from "./chip-group";

const statuses: ChipGroupItem[] = [
  { value: "pago", label: "Pago", icon: <StarIcon aria-hidden /> },
  { value: "enviado", label: <span>Enviado</span>, textValue: "Enviado" },
  { value: "entregue", label: "Entregue", disabled: "Sem entregas ainda" },
  { value: "cancelado", label: "Cancelado", disabled: true },
];

describePieceContract({
  name: "ChipGroup",
  slot: "chip-group",
  parts: chipGroupParts,
  states: chipGroupStates,
  // Cada chip é um `Chip` (a guarda dele o cobre); o motivo usa o `Tooltip`.
  subpieceSlots: ["chip", "tooltip"],
  // Marca do Base UI no grupo com `multiple`.
  internalAttrs: ["data-multiple"],
  render: (probe) => (
    <ChipGroup
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do grupo é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Status do pedido"
      items={statuses}
      defaultValue={["pago"]}
      multiple
      filter
    />
  ),
  extra: [() => <ChipGroup label="Status" items={statuses} disabled />],
});
