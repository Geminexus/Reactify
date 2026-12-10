import type { RefObject } from "react";
import { WalletIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { Metric, metricParts, metricStates } from "./metric";

describePieceContract({
  name: "Metric",
  slot: "metric",
  parts: metricParts,
  states: metricStates,
  // O valor longo vai num `TruncatedText` e a dica dele, num `Tooltip`: as guardas deles os cobrem.
  subpieceSlots: ["truncated-text", "tooltip", "skeleton", "loading-region"],
  render: (probe) => (
    <Metric
      {...probe}
      ref={probe.ref as RefObject<HTMLDListElement | null>}
      label="Receita no mês"
      value={48_200}
      format="currency"
      prependIcon={<WalletIcon aria-hidden />}
      delta={{ value: 0.12, format: "percent", goodWhen: "up", label: "vs. novembro" }}
      href="/faturas"
    />
  ),
  extra: [() => <Metric label="Pedidos" loading delta={{ value: 3 }} />],
});
