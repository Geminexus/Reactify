import { Button, Dialog, List, toast } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";
import { useState } from "react";

const carriers = [
  { id: "expressa", name: "Expressa Sul", detail: "Entrega amanhã · R$ 38,00" },
  { id: "rodovia", name: "Rodovia Cargas", detail: "Entrega em 3 dias úteis · R$ 21,50" },
  { id: "retirada", name: "Retirada na loja", detail: "Pronto hoje às 16h · sem custo" },
];

export default function ChooseCarrier() {
  const [carrier, setCarrier] = useState(carriers[1]);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-body">
        Pedido #4820 · <span className="font-medium">{carrier.name}</span>
      </p>
      <Dialog
        title="Trocar a transportadora"
        description="A etiqueta é gerada de novo com a escolhida."
        trigger={<Button prependIcon={<TruckIcon aria-hidden />}>Trocar</Button>}
      >
        {/* O conteúdo recebe `close`: a escolha fecha o diálogo, sem estado de aberto no app. */}
        {({ close }) => (
          <List
            label="Transportadoras"
            divider="line"
            items={carriers}
            render={(item) => ({
              id: item.id,
              title: item.name,
              description: item.detail,
              selected: item.id === carrier.id,
              onClick: () => {
                setCarrier(item);
                toast.success(`Pedido #4820 vai por ${item.name}`);
                close();
              },
            })}
          />
        )}
      </Dialog>
    </div>
  );
}
