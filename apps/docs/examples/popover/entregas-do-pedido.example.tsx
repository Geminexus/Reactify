import { Button, Popover } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";

const shipments = [
  { id: "ENT-1032", items: "3 caixas de café em grãos", status: "Entregue em 02/12" },
  { id: "ENT-1033", items: "1 moedor elétrico", status: "Em trânsito, previsão 09/12" },
  { id: "ENT-1034", items: "12 filtros de papel e 2 jarras de vidro", status: "Aguardando coleta" },
];

export default function OrderShipments() {
  return (
    // O respiro em volta do gatilho e a altura do painel aberto, reservada no quadro.
    <div className="flex min-h-96 justify-center p-6">
      <Popover
        // Abre já aberto, para o quadro mostrar o painel; no app, quem abre é o botão.
        defaultOpen
        title="Entregas do pedido 4821"
        description="O pedido saiu em três volumes."
        // A largura vai no `className`: `w-96` troca a padrão do kit.
        className="w-96"
        trigger={
          <Button variant="outlined" color="neutral" prependIcon={<PackageIcon aria-hidden />}>
            Ver entregas
          </Button>
        }
      >
        <ul className="flex flex-col divide-y divide-border">
          {shipments.map((shipment) => (
            <li key={shipment.id} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
              <span className="flex justify-between gap-3 text-ui">
                <span>{shipment.items}</span>
                <span className="shrink-0 font-mono text-meta text-muted-foreground">
                  {shipment.id}
                </span>
              </span>
              <span className="text-meta text-muted-foreground">{shipment.status}</span>
            </li>
          ))}
        </ul>
      </Popover>
    </div>
  );
}
