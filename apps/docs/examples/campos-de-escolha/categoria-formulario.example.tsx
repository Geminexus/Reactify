import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

import { catalog } from "./categorias";

// O valor é o caminho: a lista dos `value`, da seção ao tipo de produto.
const schema = z.object({
  category: z.array(z.string(), { error: "Escolha a categoria." }).min(1, "Escolha a categoria."),
});

export default function ProductCategoryForm() {
  return (
    <FormBuilder
      className="w-full max-w-sm"
      schema={schema}
      fields={[
        {
          name: "category",
          type: "cascade",
          label: "Categoria do produto",
          options: catalog,
          hint: "Define a prateleira do produto na loja.",
        },
      ]}
      submitLabel="Salvar categoria"
      onSubmit={(values) => {
        toast.success(`Categoria salva: ${values.category.join(" > ")}`);
      }}
    />
  );
}
