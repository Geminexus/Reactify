import { ActionMenu, Chip, ContextMenu } from "@geminexus/reactify";

import { acoesDoPedido } from "./acoes";

const pedidos = [
  { codigo: "PED-1042", cliente: "Padaria Estrela", itens: 12, separado: true },
  { codigo: "PED-1043", cliente: "Mercado Bom Preço", itens: 48, separado: false },
  { codigo: "PED-1044", cliente: "Farmácia Vida Nova", itens: 6, separado: true },
];

export default function PedidosDoDia() {
  return (
    <ul className="m-0 flex w-full list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
      {pedidos.map((pedido) => {
        const acoes = acoesDoPedido(pedido.codigo, pedido.separado);
        return (
          // Clique direito (ou toque longo) na linha abre as mesmas ações do
          // menu à vista, que segue como o caminho do teclado e do leitor de tela.
          <ContextMenu key={pedido.codigo} actions={acoes}>
            <li className="flex items-center gap-3 py-2 ps-4 pe-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="m-0 font-semibold tabular-nums">{pedido.codigo}</p>
                  <Chip
                    variant="tonal"
                    color={pedido.separado ? "success" : "warning"}
                    density="compact"
                  >
                    {pedido.separado ? "Separado" : "Em separação"}
                  </Chip>
                </div>
                <p className="m-0 text-meta text-muted-foreground">
                  {pedido.cliente} · <span className="tabular-nums">{pedido.itens}</span> itens
                </p>
              </div>
              <ActionMenu label={`Ações do pedido ${pedido.codigo}`} actions={acoes} />
            </li>
          </ContextMenu>
        );
      })}
    </ul>
  );
}
