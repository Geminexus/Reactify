import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  creditLimit: z
    .number({ error: "Informe o limite." })
    .max(50000, "Acima de R$ 50 mil, peça aprovação."),
});

export default function CreditLimitForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ creditLimit: 15000 }}
      fields={[
        {
          name: "creditLimit",
          type: "currency",
          label: "Limite de crédito",
          clearable: true,
          hint: "Revisado a cada 6 meses.",
        },
      ]}
      submitLabel="Salvar limite"
      onSubmit={() => {
        toast.success("Limite salvo");
      }}
    />
  );
}
