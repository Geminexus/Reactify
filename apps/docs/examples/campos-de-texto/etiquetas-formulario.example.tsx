import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({
  // Sem etiqueta, o campo entrega `undefined`; o limite do envio é regra do schema.
  tags: z.array(z.string()).max(5, { error: "Use no máximo 5 etiquetas." }).optional(),
});

export default function OrderTagsForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      defaultValues={{ tags: ["Frágil"] }}
      fields={[
        {
          name: "tags",
          type: "tags",
          label: "Etiquetas do pedido",
          suggestions: ["Frágil", "Urgente", "Presente", "Retirada na loja", "Pago na entrega"],
          max: 5,
        },
      ]}
      submitLabel="Salvar etiquetas"
      onSubmit={(values) => {
        toast.success(`${values.tags?.length ?? 0} etiqueta(s) salva(s)`);
      }}
    />
  );
}
