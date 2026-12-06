import { ChipGroup, List, useFormat } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";
import { useState } from "react";

import { pedidos, statusDoPedido } from "./pedidos";

export default function PedidosPorStatus() {
  const [status, setStatus] = useState<string[]>(["separacao", "transito"]);
  const { formatCount } = useFormat();
  // Sem status marcado, a lista mostra todos.
  const visiveis = status.length
    ? pedidos.filter((pedido) => status.includes(pedido.status))
    : pedidos;
  const rotulo = (valor: string) => statusDoPedido.find((item) => item.value === valor)?.label;
  return (
    <div className="flex w-full flex-col gap-3">
      <ChipGroup
        label="Filtrar por status"
        items={statusDoPedido}
        value={status}
        onValueChange={setStatus}
        multiple
        filter
      />
      <p className="m-0 text-meta text-muted-foreground" aria-live="polite">
        <span className="tabular-nums">{formatCount(visiveis.length)}</span> de{" "}
        <span className="tabular-nums">{formatCount(pedidos.length)}</span> pedidos
      </p>
      <List
        label="Pedidos"
        layout="media"
        divider="line"
        items={visiveis}
        render={(pedido) => ({
          id: pedido.codigo,
          title: pedido.cliente,
          description: `${pedido.codigo} · ${rotulo(pedido.status)}`,
          media: <PackageIcon aria-hidden />,
          details: <span className="tabular-nums">{pedido.itens} itens</span>,
        })}
      />
    </div>
  );
}
