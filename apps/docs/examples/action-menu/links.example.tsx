import { ActionMenu } from "@geminexus/reactify";
import { ExternalLinkIcon, MapPinIcon, ReceiptTextIcon } from "lucide-react";

export default function MenuDaEntrega() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card py-2 ps-4 pe-2">
      <div className="min-w-0 flex-1">
        <p className="m-0 font-semibold">Entrega 8813</p>
        <p className="m-0 text-meta text-muted-foreground">Mercado Bom Preço · Savassi</p>
      </div>
      {/* Com `href`, o item é um link de verdade, pelo `linkRenderer` do app. */}
      <ActionMenu
        label="Ações da entrega 8813"
        actions={[
          {
            id: "pedido",
            label: "Abrir o pedido",
            icon: <ReceiptTextIcon aria-hidden />,
            href: "https://loja.example.com/pedidos/PED-1043",
          },
          {
            id: "rota",
            label: "Ver a rota",
            icon: <MapPinIcon aria-hidden />,
            href: "https://loja.example.com/entregas/8813/rota",
          },
          {
            id: "transportadora",
            label: "Site da transportadora",
            icon: <ExternalLinkIcon aria-hidden />,
            href: "https://rastreio.example.com/8813",
          },
        ]}
      />
    </div>
  );
}
