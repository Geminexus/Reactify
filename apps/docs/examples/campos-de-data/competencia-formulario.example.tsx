import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  // O campo guarda "yyyy-MM"; texto que não é mês chega como foi digitado e o schema recusa.
  month: z.string({ error: "Escolha o mês." }).regex(/^\d{4}-\d{2}$/, "Digite um mês válido."),
  // O ano é o número; texto que não é ano não passa no `z.number()`.
  fiscalYear: z.number({ error: "Digite um ano válido." }).int(),
});

export default function BillingPeriodForm() {
  return (
    <FormBuilder
      className="w-full max-w-md"
      schema={schema}
      defaultValues={{ month: "2026-12", fiscalYear: 2026 }}
      fields={[
        { name: "month", type: "month", label: "Competência", colSpan: 7 },
        { name: "fiscalYear", type: "year", label: "Ano fiscal", min: 2020, colSpan: 5 },
      ]}
      submitLabel="Gerar faturas"
      onSubmit={(values) => {
        toast.success(`Faturas de ${values.month}, ano fiscal ${values.fiscalYear}`);
      }}
    />
  );
}
