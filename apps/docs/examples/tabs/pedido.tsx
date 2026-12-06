import type { TabConfig } from "@geminexus/reactify";
import { FileTextIcon, MapPinIcon, PackageIcon, TruckIcon } from "lucide-react";

// Um painel curto de texto, com o respiro das abas.
function Painel({ children }: { children: string }) {
  return <p className="pt-4 text-body text-muted-foreground">{children}</p>;
}

// As seções do pedido #4821, cada uma com o painel dela.
export const abasDoPedido: TabConfig[] = [
  {
    value: "resumo",
    label: "Resumo",
    icon: <FileTextIcon aria-hidden />,
    content: <Painel>Mercado Bom Preço · R$ 1.249,90 · pago no Pix em 03/12.</Painel>,
  },
  {
    value: "itens",
    label: "Itens",
    icon: <PackageIcon aria-hidden />,
    count: 12,
    content: <Painel>12 itens em 3 volumes, 18,4 kg no total.</Painel>,
  },
  {
    value: "entrega",
    label: "Entrega",
    icon: <TruckIcon aria-hidden />,
    content: <Painel>Transportadora Rota Sul · previsão para 09/12.</Painel>,
  },
  {
    value: "endereco",
    label: "Endereço",
    icon: <MapPinIcon aria-hidden />,
    content: <Painel>Rua das Acácias, 128 · Centro · Campinas, SP.</Painel>,
  },
];
