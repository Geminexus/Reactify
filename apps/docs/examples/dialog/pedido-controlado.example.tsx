import { Button, Dialog, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const orders = [
  { id: "4821", customer: "Mercado Boa Safra", total: 1289.5, items: 14 },
  { id: "4822", customer: "Padaria Trigo Fino", total: 342.8, items: 6 },
  { id: "4830", customer: "Farmácia Vida Nova", total: 2075.4, items: 21 },
];

export default function OrderDetails() {
  const { formatNumber, formatCount } = useFormat();
  // Um diálogo serve a lista inteira: o app diz quando abrir e qual pedido mostrar.
  const [open, setOpen] = useState(false);
  // O pedido fica depois de fechar, para o título não trocar durante a saída.
  const [order, setOrder] = useState(orders[0]);
  return (
    <>
      <ul className="w-full max-w-md divide-y divide-border rounded-lg border border-border">
        {orders.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0">
              <span className="block text-body tabular-nums">Pedido {item.id}</span>
              <span className="text-meta text-muted-foreground">{item.customer}</span>
            </span>
            <Button
              variant="tonal"
              color="primary"
              size="sm"
              aria-label={`Ver o pedido ${item.id}`}
              onClick={() => {
                setOrder(item);
                setOpen(true);
              }}
            >
              Ver
            </Button>
          </li>
        ))}
      </ul>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={`Pedido ${order.id}`}
        description={order.customer}
        actions={({ close }) => (
          <Button variant="flat" color="primary" onClick={close}>
            Entendi
          </Button>
        )}
      >
        <p className="text-body">
          <span className="tabular-nums">{formatCount(order.items)}</span> itens, no total de{" "}
          <span className="tabular-nums">{formatNumber("currency", order.total)}</span>. Sai do
          Depósito Centro amanhã.
        </p>
      </Dialog>
    </>
  );
}
