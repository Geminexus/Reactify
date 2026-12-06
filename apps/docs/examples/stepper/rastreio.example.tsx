import { Stepper } from "@geminexus/reactify";
import { ClipboardCheckIcon, HouseIcon, PackageIcon, TruckIcon } from "lucide-react";

export default function Rastreio() {
  return (
    <div className="w-full max-w-sm">
      <Stepper
        layout="vertical"
        label="Entrega do pedido #4821"
        value="rota"
        steps={[
          {
            id: "recebido",
            title: "Pedido recebido",
            icon: <ClipboardCheckIcon aria-hidden />,
            content: "03/12 às 09:14",
          },
          {
            id: "separado",
            title: "Separado no estoque",
            icon: <PackageIcon aria-hidden />,
            content: "03/12 às 15:40 · 3 volumes",
          },
          {
            id: "rota",
            title: "Em rota de entrega",
            icon: <TruckIcon aria-hidden />,
            content: "Saiu às 08:30 com a Rota Sul · previsão até 18h",
          },
          { id: "entregue", title: "Entregue", icon: <HouseIcon aria-hidden /> },
        ]}
      />
    </div>
  );
}
