import type { TabConfig } from "@geminexus/reactify";
import { FileTextIcon, MapPinIcon, PackageIcon, TruckIcon } from "lucide-react";

// Um painel curto de texto, com o respiro das abas.
function Panel({ children }: { children: string }) {
  return <p className="pt-4 text-body text-muted-foreground">{children}</p>;
}

// As seções do pedido #4821, cada uma com o painel dela.
export const orderTabs: TabConfig[] = [
  {
    value: "resumo",
    label: "Resumo",
    icon: <FileTextIcon aria-hidden />,
    content: <Panel>Mercado Bom Preço · R$ 1.249,90 · pago no Pix em 03/12.</Panel>,
  },
  {
    value: "itens",
    label: "Itens",
    icon: <PackageIcon aria-hidden />,
    count: 12,
    content: <Panel>12 itens em 3 volumes, 18,4 kg no total.</Panel>,
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    content: <Panel>Transportadora Rota Sul · previsão para 09/12.</Panel>,
  },
  {
    value: "endereco",
    label: "Endereço",
    icon: <MapPinIcon aria-hidden />,
    content: <Panel>Rua das Acácias, 128 · Centro · Campinas, SP.</Panel>,
  },
];
