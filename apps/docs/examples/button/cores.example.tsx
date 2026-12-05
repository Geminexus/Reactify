import { Button } from "@geminexus/reactify";
import { BanIcon, CheckIcon, TruckIcon } from "lucide-react";

export default function ConferenciaDaEntrega() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-lg border border-border bg-card p-4">
      <div>
        <p className="m-0 font-semibold">Entrega 8812 · Rota Centro</p>
        <p className="m-0 text-meta text-muted-foreground">
          Padaria Estrela · 14 volumes · saída às 9h40
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="flat" color="success" prependIcon={<CheckIcon aria-hidden />}>
          Confirmar entrega
        </Button>
        <Button color="primary" prependIcon={<TruckIcon aria-hidden />}>
          Reagendar
        </Button>
        <Button variant="text" color="destructive" prependIcon={<BanIcon aria-hidden />}>
          Recusar
        </Button>
      </div>
    </div>
  );
}
