import { Button, Collapsible, TextField } from "@geminexus/reactify";
import { useState } from "react";

export default function CupomDeDesconto() {
  const [cupom, setCupom] = useState<string>();
  const [aplicado, setAplicado] = useState<string>();
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {/* `keepMounted`: o que foi digitado continua lá ao reabrir. */}
      <Collapsible trigger="Tenho um cupom de desconto" keepMounted>
        {({ close }) => (
          <div className="flex items-end gap-2 pt-3">
            <TextField label="Cupom" value={cupom} onChange={setCupom} className="flex-1" />
            <Button
              disabled={cupom ? false : "Digite o cupom"}
              onClick={() => {
                setAplicado(cupom);
                close();
              }}
            >
              Aplicar
            </Button>
          </div>
        )}
      </Collapsible>
      <p className="m-0 text-meta text-muted-foreground" aria-live="polite">
        {aplicado ? `Cupom ${aplicado} aplicado.` : "Nenhum cupom aplicado."}
      </p>
    </div>
  );
}
