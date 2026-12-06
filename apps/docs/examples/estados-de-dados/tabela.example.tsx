import { Button, DataTable, type ColumnConfig } from "@geminexus/reactify";
import { RefreshCwIcon } from "lucide-react";
import { useState } from "react";

import { orders, type Order } from "./pedidos";

const columns: ColumnConfig<Order>[] = [
  { id: "id", header: "Pedido", priority: 2 },
  { id: "customer", header: "Cliente", priority: 1 },
  { id: "city", header: "Cidade", priority: 3 },
  { id: "createdAt", header: "Feito em", type: "date", format: "datetime", priority: 2 },
  { id: "total", header: "Valor", type: "number", format: "currency", priority: 2 },
];

export default function OrdersTable() {
  const [isFetching, setIsFetching] = useState(false);
  // Com os pedidos já em tela, a nova busca não os tira: a tabela marca
  // "Atualizando" e volta quando ela termina.
  const refetch = () => {
    setIsFetching(true);
    setTimeout(() => setIsFetching(false), 1500);
  };
  return (
    <div className="flex w-full flex-col gap-3">
      <Button
        className="self-start"
        loading={isFetching}
        prependIcon={<RefreshCwIcon aria-hidden />}
        onClick={refetch}
      >
        Atualizar
      </Button>
      <DataTable
        items={orders}
        columns={columns}
        query={{ status: "success", isFetching, refetch }}
      />
    </div>
  );
}
