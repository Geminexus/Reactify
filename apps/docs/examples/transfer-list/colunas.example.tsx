import { TransferList, type TransferListItem } from "@geminexus/reactify";
import { useState } from "react";

const columns: TransferListItem[] = [
  { id: "numero", label: "Número" },
  { id: "cliente", label: "Cliente" },
  { id: "data", label: "Data do pedido" },
  { id: "total", label: "Total" },
  { id: "pagamento", label: "Forma de pagamento" },
  { id: "entrega", label: "Previsão de entrega" },
  { id: "transportadora", label: "Transportadora" },
  { id: "vendedor", label: "Vendedor" },
];

export default function Colunas() {
  const [visible, setVisible] = useState(["numero", "cliente", "total"]);
  return (
    <div className="flex w-full flex-col gap-3">
      <TransferList
        items={columns}
        value={visible}
        onValueChange={setVisible}
        titles={{ available: "Colunas ocultas", chosen: "Colunas à vista" }}
        // A ordem da direita é a ordem das colunas na tabela.
        reorderable
      />
      <p className="m-0 text-meta text-muted-foreground">
        Ordem na tabela:{" "}
        {visible.map((id) => columns.find((column) => column.id === id)?.label).join(", ")}
      </p>
    </div>
  );
}
