import { FormBuilder, toast, useFormat } from "@geminexus/reactify";
import { z } from "zod";

import { products } from "./produtos";

const orderSchema = z.object({
  items: z
    .array(
      z.object({
        product: z.string({ error: "Escolha o produto." }),
        quantity: z.number({ error: "Informe a quantidade." }).int().min(1, "Use ao menos 1."),
      }),
    )
    .min(1),
});

type Order = z.infer<typeof orderSchema>;

function OrderTotal({ items }: { items: Partial<Order["items"][number]>[] }) {
  const { formatNumber } = useFormat();
  const total = items.reduce((sum, item) => {
    const product = products.find((candidate) => candidate.value === item.product);
    return sum + (product?.price ?? 0) * (item.quantity ?? 0);
  }, 0);
  return (
    <p className="flex justify-between border-t border-border pt-3 text-body">
      <span className="text-muted-foreground">Total do pedido</span>
      <strong className="tabular-nums">{formatNumber("currency", total)}</strong>
    </p>
  );
}

export default function OrderItems() {
  return (
    <FormBuilder
      className="w-full max-w-2xl"
      schema={orderSchema}
      defaultValues={{ items: [{ product: "caf-1kg", quantity: 4 }] }}
      fields={[
        {
          type: "repeat",
          name: "items",
          min: 1,
          max: 5,
          addLabel: "Adicionar item",
          renderItemTitle: ({ index, item }) =>
            products.find((product) => product.value === item.product)?.label ??
            `Novo item (${index + 1})`,
          fields: [
            {
              name: "product",
              type: "select",
              label: "Produto",
              options: products,
              colSpan: { base: 12, md: 8 },
            },
            {
              name: "quantity",
              type: "number",
              label: "Quantidade",
              min: 1,
              colSpan: { base: 12, md: 4 },
            },
          ],
        },
        {
          type: "content",
          id: "total",
          render: (values) => <OrderTotal items={values.items ?? []} />,
        },
      ]}
      submitLabel="Registrar pedido"
      onSubmit={(order) => {
        const count = order.items.length;
        toast.success(`Pedido com ${count} ${count === 1 ? "item" : "itens"} registrado`);
      }}
    />
  );
}
