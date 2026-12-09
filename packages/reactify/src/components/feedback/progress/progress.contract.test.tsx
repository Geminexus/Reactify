import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Progress, progressParts, progressStates } from "./progress";

describePieceContract({
  name: "Progress",
  slot: "progress",
  parts: progressParts,
  states: progressStates,
  render: (probe) => (
    <Progress
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do progresso é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Importando pedidos"
      value={40}
      showValue
    />
  ),
  extra: [
    // Indeterminado, completo e o anel (com e sem valor).
    () => <Progress label="Sincronizando estoque" />,
    () => <Progress label="Faturas enviadas" value={100} />,
    () => <Progress type="circular" label="Enviando arquivos" value={60} size="lg" />,
    () => <Progress type="circular" label="Carregando" />,
  ],
});
