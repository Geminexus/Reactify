import { Button, Countdown, toast } from "@geminexus/reactify";
import { useState } from "react";

import { second } from "./prazo";

export default function Terminou() {
  // Dez segundos a cada rodada, para ver o fim sem esperar.
  const [endsAt, setEndsAt] = useState(() => Date.now() + 10 * second);
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <Countdown
        to={endsAt}
        units={["minutes", "seconds"]}
        aria-label="Fim da oferta"
        onComplete={() => toast("A oferta acabou.")}
        completed={
          <p className="m-0 text-body font-medium text-foreground">
            Oferta encerrada. A próxima abre na segunda-feira.
          </p>
        }
      />
      <Button variant="outlined" onClick={() => setEndsAt(Date.now() + 10 * second)}>
        Contar de novo
      </Button>
    </div>
  );
}
