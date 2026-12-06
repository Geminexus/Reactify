import { List, Pagination, useCollection, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { pedidos } from "./pedidos";

// Fora do render: o mesmo objeto a cada render.
const opcoes = { defaultState: { pageSize: 8 } } as const;

/** Trocar de página leva 400 ms, como uma busca ao servidor. */
const buscar = () => new Promise((resolve) => setTimeout(resolve, 400));

export default function ListaDePedidos() {
  const { formatNumber } = useFormat();
  const lista = useCollection(pedidos, opcoes);
  const [carregando, setCarregando] = useState(false);
  // #region trocar
  const irPara = async (pagina: number) => {
    setCarregando(true);
    await buscar();
    lista.setPage(pagina);
    setCarregando(false);
  };
  // #endregion
  return (
    <div className="flex w-full flex-col gap-4">
      <List
        label="Pedidos"
        items={lista.items}
        loading={carregando}
        render={(pedido) => ({
          id: pedido.id,
          title: pedido.cliente,
          description: `${pedido.id} · ${pedido.situacao}`,
          details: <span className="tabular-nums">{formatNumber("currency", pedido.total)}</span>,
        })}
      />
      {/* #region pagination */}
      <Pagination
        page={lista.page}
        pageCount={lista.pageCount}
        onPageChange={irPara}
        disabled={carregando}
        layout={{ mobile: "compact" }}
        className="self-center"
      />
      {/* #endregion */}
    </div>
  );
}
