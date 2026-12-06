import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ invoiceByEmail: z.boolean() });

export default function InvoiceByEmailForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ invoiceByEmail: true }}
      fields={[
        {
          name: "invoiceByEmail",
          type: "checkbox",
          label: "Enviar a nota fiscal por e-mail",
          hint: "Vai para compras@bompreco.com.br.",
        },
      ]}
      submitLabel="Finalizar pedido"
      onSubmit={() => {
        toast.success("Pedido finalizado");
      }}
    />
  );
}
