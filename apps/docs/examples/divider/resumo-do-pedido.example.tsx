import { Card, Divider, useFormat } from "@geminexus/reactify";

const items = [
  { id: "i1", name: "Luminária de mesa", quantity: 1, price: 189.9 },
  { id: "i2", name: "Lâmpada de 9 W", quantity: 2, price: 14.5 },
  { id: "i3", name: "Cabo de 2 m", quantity: 1, price: 32 },
];
const shipping = 18.6;

export default function OrderSummary() {
  const { formatNumber } = useFormat();
  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  return (
    <Card title="Resumo do pedido" className="w-full max-w-sm">
      <div className="flex flex-col gap-3 text-ui">
        <ul className="flex flex-col gap-2">
          {items.map((item) => (
            <li key={item.id} className="flex items-baseline justify-between gap-4">
              <span className="min-w-0 break-words">
                <span className="text-muted-foreground tabular-nums">{item.quantity}×</span>{" "}
                {item.name}
              </span>
              <span className="shrink-0 tabular-nums">
                {formatNumber("currency", item.quantity * item.price)}
              </span>
            </li>
          ))}
        </ul>
        <Divider />
        <div className="flex items-baseline justify-between gap-4 text-muted-foreground">
          <span>Frete</span>
          <span className="tabular-nums">{formatNumber("currency", shipping)}</span>
        </div>
        {/* O tracejado lembra o recibo e separa o total do resto. */}
        <Divider line="dashed" />
        <div className="flex items-baseline justify-between gap-4 font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{formatNumber("currency", subtotal + shipping)}</span>
        </div>
      </div>
    </Card>
  );
}
