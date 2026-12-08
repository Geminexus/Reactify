import {
  AppBar,
  AppShell,
  Button,
  Drawer,
  Page,
  useAppShell,
  useFormat,
} from "@geminexus/reactify";
import { useState } from "react";

import { pedidos, type PedidoDoCliente } from "./pedidos";
import { AcoesDaBarra, AppDeExemplo, Conta, Marca, navegacao } from "./loja";

function ListaDePedidos({
  selecionado,
  onSelecionar,
}: {
  selecionado: PedidoDoCliente;
  onSelecionar: (pedido: PedidoDoCliente) => void;
}) {
  const { formatNumber } = useFormat();
  const shell = useAppShell();
  return (
    <Page title="Pedidos" description="Escolha um pedido para ver o cliente.">
      <ul className="m-0 flex list-none flex-col divide-y divide-border overflow-hidden rounded-lg border border-border bg-card p-0">
        {pedidos.map((pedido) => (
          <li key={pedido.codigo}>
            <button
              type="button"
              aria-pressed={pedido.codigo === selecionado.codigo}
              onClick={() => {
                onSelecionar(pedido);
                // No celular a drawer `end` é temporária: o clique a abre.
                shell?.setEndOpen(true);
              }}
              className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-start hover:bg-muted focus-visible:focus-outline-inset aria-pressed:bg-accent"
            >
              <span className="font-mono text-meta">#{pedido.codigo}</span>
              <span className="min-w-32 flex-1 break-words text-body">{pedido.cliente.nome}</span>
              <span className="text-body tabular-nums">
                {formatNumber("currency", pedido.total)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Page>
  );
}

function Cliente({ pedido }: { pedido: PedidoDoCliente }) {
  const { formatNumber } = useFormat();
  const { cliente } = pedido;
  return (
    <div className="flex flex-col gap-4 px-3 py-2 text-ui">
      <div>
        <p className="m-0 text-body font-semibold">{cliente.nome}</p>
        <p className="m-0 text-meta text-muted-foreground">Cliente desde {cliente.desde}</p>
      </div>
      {/* Rótulo em cima do valor: na largura da drawer, o CNPJ cabe numa linha. */}
      <dl className="m-0 flex flex-col gap-3">
        <div>
          <dt className="text-meta text-muted-foreground">CNPJ</dt>
          <dd className="m-0 tabular-nums">{cliente.cnpj}</dd>
        </div>
        <div>
          <dt className="text-meta text-muted-foreground">Contato</dt>
          <dd className="m-0">{cliente.contato}</dd>
        </div>
        <div>
          <dt className="text-meta text-muted-foreground">Telefone</dt>
          <dd className="m-0 tabular-nums">{cliente.telefone}</dd>
        </div>
        <div>
          <dt className="text-meta text-muted-foreground">Crédito livre</dt>
          <dd className="m-0 tabular-nums">{formatNumber("currency", cliente.creditoLivre)}</dd>
        </div>
      </dl>
      <Button variant="outlined" block>
        Abrir o cadastro
      </Button>
    </div>
  );
}

export default function PainelDoCliente() {
  const [selecionado, setSelecionado] = useState(pedidos[0]);
  return (
    <AppDeExemplo>
      {() => (
        <AppShell
          nav={navegacao}
          appBar={<AppBar brand={<Marca />} actions={<AcoesDaBarra />} />}
          start={<Drawer footer={<Conta />} />}
          // A `end` tem nome próprio: não é a navegação do app.
          end={
            <Drawer location="end" label="Cliente do pedido">
              <Cliente pedido={selecionado} />
            </Drawer>
          }
        >
          <ListaDePedidos selecionado={selecionado} onSelecionar={setSelecionado} />
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
