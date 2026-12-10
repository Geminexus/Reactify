import { Button, Popover } from "@geminexus/reactify";
import { FilterIcon } from "lucide-react";

const status = ["Aguardando", "Em separação", "Enviado", "Entregue"];

export default function CabecalhoProprio() {
  return (
    <Popover
      // Sem título: o `label` dá o nome, e o slot desenha o cabeçalho.
      label="Filtrar entregas"
      description="Mostra só as entregas destes status."
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<FilterIcon aria-hidden />}>
          Status
        </Button>
      }
      slots={{
        header: ({ renderDescription }) => (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="text-ui font-medium">2 de 4 status</span>
              <Button variant="text" size="sm">
                Limpar
              </Button>
            </div>
            {renderDescription()}
          </>
        ),
      }}
    >
      <ul className="flex flex-col gap-1 text-ui font-normal">
        {status.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </Popover>
  );
}
