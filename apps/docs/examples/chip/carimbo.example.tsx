import { Chip } from "@geminexus/reactify";
import { CircleCheckIcon, CircleXIcon, ClockIcon, TruckIcon } from "lucide-react";

export default function OrderStamps() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Chip variant="stamp" color="success" density="compact" prependIcon={<CircleCheckIcon />}>
        Pago
      </Chip>
      <Chip variant="stamp" color="warning" density="compact" prependIcon={<ClockIcon />}>
        Aguardando pagamento
      </Chip>
      {/* Em andamento: o ícone gira; com movimento reduzido, fica parado. */}
      <Chip variant="stamp" color="progress" density="compact" prependIcon={<TruckIcon />} loading>
        Em separação
      </Chip>
      <Chip variant="stamp" color="danger" density="compact" prependIcon={<CircleXIcon />}>
        Cancelado
      </Chip>
    </div>
  );
}
