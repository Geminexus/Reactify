import type { RefObject } from "react";
import { MegaphoneIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { Banner, bannerParts, bannerStates } from "./banner";

describePieceContract({
  name: "Banner",
  slot: "banner",
  parts: bannerParts,
  states: bannerStates,
  // O X e a ação são `Button` (a guarda dele os cobre).
  subpieceSlots: ["button"],
  render: (probe) => (
    <Banner
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz da faixa é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      variant="tonal"
      color="warning"
      align="start"
      sticky
      urgent
      closable
      prependIcon={<MegaphoneIcon />}
      action={{ label: "Renovar plano", href: "/plano" }}
    >
      O plano vence em 3 dias.
    </Banner>
  ),
  extra: [() => <Banner>Frete grátis em pedidos acima de R$ 200.</Banner>],
});
