import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { orderStatuses } from "./pedidos";

const schema = z.object({ status: z.string({ error: "Escolha o status." }) });

export default function OrderStatusForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ status: "picking" }}
      fields={[
        {
          name: "status",
          type: "select",
          label: "Status do pedido",
          options: orderStatuses,
          hint: "O cliente recebe um aviso a cada troca.",
        },
      ]}
      submitLabel="Salvar status"
      onSubmit={() => {
        toast.success("Status salvo");
      }}
    />
  );
}
