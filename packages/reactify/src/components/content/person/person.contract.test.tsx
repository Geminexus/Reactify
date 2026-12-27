import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Person, personParts, personStates } from "./person";

describePieceContract({
  name: "Person",
  slot: "person",
  parts: personParts,
  states: personStates,
  // O avatar, o esqueleto e o texto cortado são peças do kit, com a guarda delas.
  subpieceSlots: ["avatar", "skeleton", "truncated-text"],
  render: (probe) => (
    <Person
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      name="Renata Souza"
      description="renata@lojaaurora.com.br"
      meta="Gerente"
      reverse
    />
  ),
  extra: [
    () => <Person name="Diego Martins" description="Entregas" layout="vertical" size="lg" />,
    () => <Person name="Lúcia Andrade" description="Financeiro" loading />,
  ],
});
