import { Button, CheckboxField, Popover, useFormat } from "@geminexus/reactify";
import { FilterIcon } from "lucide-react";
import { useState } from "react";

const statuses = [
  { value: "pending", label: "Aguardando pagamento" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "canceled", label: "Cancelado" },
];

const orders = [
  { id: "4821", customer: "Mercado Boa Safra", status: "picking", total: 1289.5 },
  { id: "4822", customer: "Padaria Trigo Fino", status: "pending", total: 342.8 },
  { id: "4825", customer: "Oficina do Bairro", status: "shipped", total: 918 },
  { id: "4830", customer: "Farmácia Vida Nova", status: "picking", total: 2075.4 },
  { id: "4833", customer: "Livraria Horizonte", status: "canceled", total: 156.9 },
];

const initialStatuses = ["pending", "picking"];

export default function OrderFilter() {
  const { formatNumber } = useFormat();
  // O filtro aplicado e o rascunho do painel: só o Aplicar troca a lista.
  const [applied, setApplied] = useState(initialStatuses);
  const [draft, setDraft] = useState<string[] | undefined>(applied);
  const visible = orders.filter((order) => applied.includes(order.status));
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Popover
        title="Filtrar pedidos"
        description="Mostra só os pedidos nos estados marcados."
        onOpenChange={(open) => open && setDraft(applied)}
        trigger={
          <Button
            variant="outlined"
            color="neutral"
            className="self-start"
            prependIcon={<FilterIcon aria-hidden />}
          >
            Filtrar ({applied.length})
          </Button>
        }
      >
        {({ close }) => (
          <div className="flex flex-col gap-3">
            <CheckboxField
              label="Estado do pedido"
              options={statuses}
              value={draft}
              onChange={setDraft}
            />
            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Button
                variant="text"
                color="neutral"
                size="sm"
                onClick={() => {
                  setApplied(statuses.map((status) => status.value));
                  close();
                }}
              >
                Mostrar todos
              </Button>
              <Button
                variant="flat"
                color="primary"
                size="sm"
                onClick={() => {
                  setApplied(draft ?? []);
                  close();
                }}
              >
                Aplicar
              </Button>
            </div>
          </div>
        )}
      </Popover>
      <ul className="divide-y divide-border rounded-lg border border-border">
        {visible.map((order) => (
          <li key={order.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <span className="block text-body tabular-nums">Pedido {order.id}</span>
              <span className="text-meta text-muted-foreground">
                {order.customer} · {statuses.find((s) => s.value === order.status)?.label}
              </span>
            </span>
            <span className="shrink-0 text-body tabular-nums">
              {formatNumber("currency", order.total)}
            </span>
          </li>
        ))}
        {visible.length === 0 && (
          <li className="px-4 py-6 text-center text-meta text-muted-foreground">
            Nenhum pedido nos estados marcados.
          </li>
        )}
      </ul>
    </div>
  );
}
