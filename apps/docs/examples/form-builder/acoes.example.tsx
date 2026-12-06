import { Button, FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const invoiceSchema = z.object({
  customer: z.string({ error: "Escolha o cliente." }),
  amount: z.number({ error: "Informe o valor." }).min(0.01, "Informe o valor."),
  dueDate: z.date({ error: "Escolha o vencimento." }),
});

const customers = [
  { value: "c-12", label: "Mercado Bom Preço" },
  { value: "c-18", label: "Padaria Trigo Fino" },
  { value: "c-23", label: "Café Serra Azul" },
];

export default function NewInvoice() {
  return (
    <FormBuilder
      className="w-full max-w-xl"
      schema={invoiceSchema}
      defaultValues={{ customer: "c-18", amount: 386, dueDate: new Date(2026, 11, 20) }}
      fields={[
        { name: "customer", type: "select", label: "Cliente", options: customers, colSpan: 12 },
        { name: "amount", type: "currency", label: "Valor", colSpan: { base: 12, md: 6 } },
        { name: "dueDate", type: "date", label: "Vencimento", colSpan: { base: 12, md: 6 } },
      ]}
      actions={({ submitting }) => (
        <Button
          variant="text"
          disabled={submitting ? "Espere a fatura terminar de ser emitida." : false}
          onClick={() => toast("Rascunho da fatura salvo")}
        >
          Salvar rascunho
        </Button>
      )}
      submitLabel="Emitir fatura"
      onSubmit={async () => {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        toast.success("Fatura emitida");
      }}
    />
  );
}
