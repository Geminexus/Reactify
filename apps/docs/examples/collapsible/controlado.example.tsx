import { Button, Collapsible } from "@geminexus/reactify";
import { useState } from "react";

export default function ControladoDeFora() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-title text-foreground">Pedido 1042</p>
        {/* O botão de fora aponta o trecho: `aria-expanded` e `aria-controls`. */}
        <Button
          size="sm"
          variant="outlined"
          color="neutral"
          aria-expanded={open}
          aria-controls="observacoes-do-pedido"
          onClick={() => setOpen((current) => !current)}
        >
          {open ? "Esconder observações" : "Ver observações"}
        </Button>
      </div>
      <Collapsible open={open} onOpenChange={setOpen} panelId="observacoes-do-pedido">
        <p className="m-0 rounded-md bg-muted p-3 text-body text-foreground">
          Entregar na portaria, das 9h às 18h. Ligar para Marina antes de descarregar.
        </p>
      </Collapsible>
    </div>
  );
}
