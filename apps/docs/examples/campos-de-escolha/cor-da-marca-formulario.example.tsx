import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2, "Dê um nome à etiqueta."),
  // O campo entrega a cor em hex maiúsculo; texto que não é cor chega como foi
  // digitado, e a regra o recusa.
  color: z
    .string({ error: "Escolha a cor da etiqueta." })
    .regex(/^#[0-9A-F]{6}$/, "Use uma cor em hex, como #1D4ED8."),
});

export default function OrderLabelForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ name: "Entrega expressa", color: "#EA580C" }}
      fields={[
        { name: "name", type: "text", label: "Nome da etiqueta" },
        {
          name: "color",
          type: "color",
          label: "Cor da etiqueta",
          swatches: ["#1D4ED8", "#16A34A", "#F59E0B", "#EA580C", "#DC2626", "#9333EA"],
        },
      ]}
      submitLabel="Salvar etiqueta"
      onSubmit={(values) => {
        toast.success(`Etiqueta "${values.name}" salva em ${values.color}`);
      }}
    />
  );
}
