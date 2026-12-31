import { StoreIcon } from "lucide-react";
import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { QrCode, qrCodeParts, qrCodeStates } from "./qr-code";

describePieceContract({
  name: "QrCode",
  slot: "qr-code",
  parts: qrCodeParts,
  states: qrCodeStates,
  render: (probe) => (
    <QrCode
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      value="https://loja.example.com/pedidos/1042"
      icon={<StoreIcon aria-hidden />}
    />
  ),
  // Sem valor: o aviso no lugar do código (a parte `message`).
  extra: [() => <QrCode value="" />],
});
