import { Button, Dialog, useFormat } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";

const shipment = {
  order: "4821",
  customer: "Mercado Boa Safra",
  carrier: "Transportes Rota Sul",
  tracking: "RS-88231-BR",
  forecast: new Date(2026, 11, 9),
  volumes: 3,
};

export default function ShipmentSheet() {
  const { formatDate, formatCount } = useFormat();
  return (
    <Dialog
      // Abre já aberto, para o quadro mostrar o sheet; no app, quem abre é o botão.
      defaultOpen
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<TruckIcon aria-hidden />}>
          Ver entrega
        </Button>
      }
      title={`Entrega do pedido ${shipment.order}`}
      description={shipment.customer}
      actions={({ close }) => (
        <>
          <Button variant="outlined" color="neutral" onClick={close}>
            Copiar rastreio
          </Button>
          <Button variant="flat" color="primary" onClick={close}>
            Avisar o cliente
          </Button>
        </>
      )}
    >
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body">
        <dt className="text-muted-foreground">Transportadora</dt>
        <dd>{shipment.carrier}</dd>
        <dt className="text-muted-foreground">Rastreio</dt>
        <dd className="font-mono">{shipment.tracking}</dd>
        <dt className="text-muted-foreground">Previsão</dt>
        <dd className="tabular-nums">{formatDate(shipment.forecast, "date")}</dd>
        <dt className="text-muted-foreground">Volumes</dt>
        <dd className="tabular-nums">{formatCount(shipment.volumes)}</dd>
      </dl>
    </Dialog>
  );
}
