import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const schema = z.object({ term: z.string({ error: "Digite o que buscar." }).min(2) });

// No `FormBuilder`, `type: "search"` guarda o texto; o Enter sem sugestão
// destacada envia o formulário, e a sugestão escolhida preenche o campo.
export default function OrderSearchForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      fields={[
        {
          name: "term",
          type: "search",
          label: "Buscar pedidos",
          placeholder: "Número, cliente ou produto",
          items: ["Mercado Bom Preço", "Padaria Central", "Hortifruti Vila Nova"],
          filter: true,
        },
      ]}
      submitLabel="Buscar"
      onSubmit={(values) => {
        toast.success(`Buscando “${values.term}”`);
      }}
    />
  );
}
