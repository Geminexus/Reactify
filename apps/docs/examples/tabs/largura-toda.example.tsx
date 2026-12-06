import { Tabs } from "@geminexus/reactify";
import { StoreIcon, TruckIcon } from "lucide-react";

export default function LarguraToda() {
  return (
    <div className="w-full max-w-md">
      <Tabs
        grow
        variant="pill"
        label="Modo de entrega"
        tabs={[
          {
            value: "entrega",
            label: "Entrega",
            icon: <TruckIcon aria-hidden />,
            content: <p className="pt-4 text-body">Chega em até 3 dias úteis · R$ 18,90.</p>,
          },
          {
            value: "retirada",
            label: "Retirada na loja",
            icon: <StoreIcon aria-hidden />,
            content: <p className="pt-4 text-body">Pronto em 2 horas na loja Centro · grátis.</p>,
          },
        ]}
      />
    </div>
  );
}
