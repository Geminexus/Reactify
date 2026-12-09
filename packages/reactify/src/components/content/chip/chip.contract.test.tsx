import { CheckIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { Chip, chipParts, chipStates } from "./chip";

describePieceContract({
  name: "Chip",
  slot: "chip",
  parts: chipParts,
  states: chipStates,
  // O fechar é um `Button`: a guarda dele o cobre.
  subpieceSlots: ["button"],
  render: (probe) => (
    <Chip
      {...probe}
      color="success"
      variant="stamp"
      prependIcon={<CheckIcon aria-hidden />}
      appendIcon={<CheckIcon aria-hidden />}
      onClose={() => {}}
    >
      Pago
    </Chip>
  ),
  extra: [
    () => (
      <Chip onClick={() => {}} selected disabled>
        Pendente
      </Chip>
    ),
    () => (
      <Chip href="/pedidos?status=enviado" loading>
        Enviado
      </Chip>
    ),
  ],
});
