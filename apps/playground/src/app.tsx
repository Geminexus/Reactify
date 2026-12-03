import { z } from "zod";

import { Button } from "@geminexus/reactify/components/actions/button/button";
import { Card } from "@geminexus/reactify/components/content/card/card";
import { FormBuilder } from "@geminexus/reactify/components/form/form-builder";
import type { FormSection } from "@geminexus/reactify/components/form/form-sections";
import { applyMask, rules } from "@geminexus/reactify/helpers";
import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import { Badge } from "@geminexus/reactify/primitives/badge";

// Pedido de exemplo: cliente, documento e itens.
const orderSchema = z.object({
  customer: z.string().min(1),
  document: rules.cpf(),
  items: z
    .array(z.object({ product: z.string().min(1), quantity: z.number().min(1) }))
    .min(1),
});

type OrderValues = z.infer<typeof orderSchema>;

const sections: FormSection<OrderValues>[] = [
  {
    title: "Cliente",
    fields: [
      { type: "text", name: "customer", label: "Nome", colSpan: 6 },
      { type: "text", name: "document", label: "CPF", mask: "cpf", colSpan: 6 },
    ],
  },
  {
    title: "Itens",
    fields: [
      {
        type: "repeat",
        name: "items",
        min: 1,
        addLabel: "Adicionar item",
        fields: [
          { type: "text", name: "product", label: "Produto", colSpan: 8 },
          { type: "number", name: "quantity", label: "Quantidade", min: 1, colSpan: 4 },
        ],
      },
    ],
  },
];

// CPF válido de exemplo, formatado pelo helper público do kit.
const sampleDocument = applyMask("52998224725", "cpf");

async function createOrder(values: OrderValues): Promise<void> {
  console.info("pedido criado", values);
}

export function App() {
  return (
    <KitProvider>
      <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
        <Card
          headingLevel={2}
          title="Novo pedido"
          subtitle={
            <>
              Cliente de exemplo <Badge variant="secondary">{sampleDocument}</Badge>
            </>
          }
          actions={<Button variant="text">Cancelar</Button>}
        >
          <FormBuilder
            schema={orderSchema}
            sections={sections}
            defaultValues={{ items: [{ product: "", quantity: 1 }] }}
            onSubmit={createOrder}
            submitLabel="Criar pedido"
          />
        </Card>
      </main>
    </KitProvider>
  );
}
