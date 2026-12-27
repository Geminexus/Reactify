import { Button, Card, Grid, Metric, SearchField } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import type { ReactNode } from "react";

/** O painel de pedidos que os passeios mostram: métricas, busca, ação e a lista. */
export function OrdersPanel({ actions }: { actions?: ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="m-0 min-w-0 flex-1 basis-40 text-heading text-foreground">
          Pedidos de hoje
        </h2>
        {actions}
        <Button
          id="tour-novo-pedido"
          variant="flat"
          color="primary"
          prependIcon={<PlusIcon aria-hidden />}
        >
          Novo pedido
        </Button>
      </div>
      <Grid id="tour-metricas" minItemWidth="9rem" gap="md">
        <Metric label="Pedidos" value={128} />
        <Metric label="Receita" value={18420.5} format="currency" />
        <Metric label="Em separação" value={14} />
      </Grid>
      <div id="tour-busca">
        <SearchField
          label="Buscar pedidos"
          labelPlacement="hidden"
          placeholder="Código ou cliente"
        />
      </div>
      <Card id="tour-lista" variant="plain" headingLevel={3} title="Últimos pedidos">
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {[
            "PED-1042 · Mercado Bom Preço",
            "PED-1043 · Padaria Estrela",
            "PED-1044 · Farmácia Vida",
          ].map((order) => (
            <li key={order} className="py-2.5 text-body">
              {order}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
