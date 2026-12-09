import type { RefObject } from "react";
import { InfoIcon } from "lucide-react";

import { Button } from "../../actions/button/button";
import { describePieceContract } from "../../../test/piece-contract";
import { Alert, alertParts, alertStates } from "./alert";

describePieceContract({
  name: "Alert",
  slot: "alert",
  parts: alertParts,
  states: alertStates,
  // O X e as ações são `Button` (a guarda dele os cobre).
  subpieceSlots: ["button"],
  render: (probe) => (
    <Alert
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do aviso é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      tone="warning"
      variant="outlined"
      border="start"
      title="Estoque baixo"
      closable
      actions={<Button size="sm">Repor estoque</Button>}
    >
      Restam 3 unidades do produto.
    </Alert>
  ),
  extra: [
    () => (
      <Alert tone="info" icon={<InfoIcon />} variant="flat">
        Entrega prevista para amanhã.
      </Alert>
    ),
    () => <Alert tone="danger" icon={false} title="Falha ao enviar a fatura" />,
  ],
});
