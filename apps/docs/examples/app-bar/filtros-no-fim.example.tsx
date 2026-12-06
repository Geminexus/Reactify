import {
  AppBar,
  AppShell,
  Button,
  Chip,
  Drawer,
  Page,
  SwitchField,
  useAppShell,
} from "@geminexus/reactify";
import { ListFilterIcon } from "lucide-react";
import { useState } from "react";

import { AcoesDaBarra, AppDeExemplo, Conta, Marca, navegacao } from "./loja";

const pedidos = [
  { codigo: "4821", cliente: "Mercado Bom Preço", pendente: true, hoje: true },
  { codigo: "4820", cliente: "Padaria Trigo Fino", pendente: false, hoje: true },
  { codigo: "4819", cliente: "Café Serra Azul", pendente: true, hoje: false },
  { codigo: "4818", cliente: "Empório Vila Rica", pendente: false, hoje: false },
];

interface Filtros {
  pendentes: boolean;
  hoje: boolean;
}

// O botão da barra: o kit só o posiciona; o clique abre a drawer `end`.
function BotaoDeFiltros({ ativos }: { ativos: number }) {
  const shell = useAppShell();
  return (
    <Button
      variant="outlined"
      prependIcon={<ListFilterIcon aria-hidden />}
      onClick={() => shell?.setEndOpen(true)}
    >
      Filtros{ativos > 0 ? ` (${ativos})` : ""}
    </Button>
  );
}

// O conteúdo da drawer age nela: Aplicar filtra e fecha.
function PainelDeFiltros({
  filtros,
  onAplicar,
}: {
  filtros: Filtros;
  onAplicar: (f: Filtros) => void;
}) {
  const shell = useAppShell();
  const [rascunho, setRascunho] = useState(filtros);
  return (
    <div className="flex flex-col gap-4 px-3 py-2">
      <SwitchField
        label="Só pagamento pendente"
        value={rascunho.pendentes}
        onChange={(valor) => setRascunho({ ...rascunho, pendentes: valor === true })}
      />
      <SwitchField
        label="Só entrega hoje"
        value={rascunho.hoje}
        onChange={(valor) => setRascunho({ ...rascunho, hoje: valor === true })}
      />
      <Button
        variant="flat"
        color="primary"
        block
        onClick={() => {
          onAplicar(rascunho);
          shell?.setEndOpen(false);
        }}
      >
        Aplicar filtros
      </Button>
    </div>
  );
}

export default function FiltrosNoFim() {
  const [filtros, setFiltros] = useState<Filtros>({ pendentes: false, hoje: false });
  const visiveis = pedidos.filter(
    (pedido) => (!filtros.pendentes || pedido.pendente) && (!filtros.hoje || pedido.hoje),
  );
  const ativos = Number(filtros.pendentes) + Number(filtros.hoje);
  return (
    <AppDeExemplo>
      {() => (
        <AppShell
          nav={navegacao}
          appBar={
            <AppBar
              brand={<Marca />}
              actions={<AcoesDaBarra />}
              endButton={<BotaoDeFiltros ativos={ativos} />}
            />
          }
          start={<Drawer footer={<Conta />} />}
          end={
            // Temporária também no desktop: abre por cima, pelo `endButton`.
            <Drawer location="end" mode="temporary" label="Filtros dos pedidos">
              <PainelDeFiltros filtros={filtros} onAplicar={setFiltros} />
            </Drawer>
          }
        >
          <Page title="Pedidos" description={`${visiveis.length} de ${pedidos.length} pedidos`}>
            <ul className="m-0 flex list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
              {visiveis.map((pedido) => (
                <li
                  key={pedido.codigo}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3"
                >
                  <span className="font-mono text-meta">#{pedido.codigo}</span>
                  <span className="min-w-0 flex-1 text-body">{pedido.cliente}</span>
                  {pedido.pendente && (
                    <Chip variant="tonal" color="warning" density="compact">
                      Pagamento pendente
                    </Chip>
                  )}
                  {pedido.hoje && (
                    <Chip variant="tonal" color="info" density="compact">
                      Entrega hoje
                    </Chip>
                  )}
                </li>
              ))}
            </ul>
          </Page>
        </AppShell>
      )}
    </AppDeExemplo>
  );
}
