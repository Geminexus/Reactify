import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { customers } from "./clientes";

const schema = z.object({ customerId: z.string({ error: "Escolha o cliente." }) });

export default function CustomerPickerForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      fields={[
        {
          name: "customerId",
          type: "autocomplete",
          label: "Cliente",
          options: customers,
          placeholder: "Busque pelo nome",
        },
      ]}
      submitLabel="Continuar"
      onSubmit={() => {
        toast.success("Cliente escolhido");
      }}
    />
  );
}
