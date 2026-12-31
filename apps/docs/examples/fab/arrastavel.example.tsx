import { Fab } from "@geminexus/reactify";
import { MicIcon } from "lucide-react";
import { useState } from "react";

import { PainelDePedidos } from "./painel";

export default function Arrastavel() {
  const [gravando, setGravando] = useState(false);
  return (
    <PainelDePedidos>
      {/* Arraste para a outra borda; o toque curto segue acionando. No app,
          `storageKey="fab-ditado"` guardaria onde a pessoa o deixou. */}
      <Fab
        anchor="container"
        draggable
        color={gravando ? "destructive" : "primary"}
        icon={<MicIcon aria-hidden />}
        label={gravando ? "Parar o ditado" : "Ditar um pedido"}
        onClick={() => setGravando((atual) => !atual)}
      />
    </PainelDePedidos>
  );
}
