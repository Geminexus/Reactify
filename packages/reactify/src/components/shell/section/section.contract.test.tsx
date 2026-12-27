import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Section, sectionParts, sectionStates } from "./section";

describePieceContract({
  name: "Section",
  slot: "section",
  parts: sectionParts,
  states: sectionStates,
  subpieceSlots: ["container"],
  render: (probe) => (
    <Section
      {...probe}
      ref={probe.ref as RefObject<HTMLElement | null>}
      id="recursos"
      eyebrow="Recursos"
      title="Tudo o que a loja precisa"
      description="Pedidos, estoque e faturas num só lugar."
      actions={<button type="button">Ver todos</button>}
      tone="muted"
    >
      Conteúdo
    </Section>
  ),
});
