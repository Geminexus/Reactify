import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  quantity: z.number({ error: "Informe a quantidade." }).int().min(1).max(48, "Até 48 caixas."),
  // Vazio, o número chega ao `onSubmit` como `undefined`.
  grossWeight: z.number().positive("O peso é maior que zero.").optional(),
});

export default function ItemQuantityForm() {
  return (
    <FormBuilder
      className="w-full max-w-xs"
      schema={schema}
      defaultValues={{ quantity: 6, grossWeight: 12.5 }}
      fields={[
        { name: "quantity", type: "number", label: "Quantidade", min: 1, max: 48, suffix: "cx." },
        {
          name: "grossWeight",
          type: "number",
          label: "Peso bruto",
          controls: "hidden",
          precision: 2,
          suffix: "kg",
          hint: "Da etiqueta da caixa.",
        },
      ]}
      submitLabel="Adicionar ao pedido"
      onSubmit={() => {
        toast.success("Item adicionado");
      }}
    />
  );
}
