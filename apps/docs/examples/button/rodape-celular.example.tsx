import { Button } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

export default function ConfirmarColeta() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div>
        <p className="m-0 font-semibold">Coleta do pedido 4F2B11</p>
        <p className="m-0 text-meta text-muted-foreground">
          Padaria Estrela · 3 volumes · retirada até 17h
        </p>
      </div>
      {/* Abaixo de 640px (`sm`), a principal fica por cima e os dois ocupam a largura toda. */}
      <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button className="w-full sm:w-auto">Reagendar</Button>
        <Button
          variant="flat"
          color="primary"
          prependIcon={<TruckIcon aria-hidden />}
          className="w-full sm:w-auto"
        >
          Confirmar coleta
        </Button>
      </div>
    </div>
  );
}
