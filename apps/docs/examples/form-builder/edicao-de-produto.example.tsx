import { FormBuilder, toast } from "@geminexus/reactify";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().min(3, "Informe o nome do produto."),
  price: z.number({ error: "Informe o preço." }).min(0.01, "Informe o preço."),
  minStock: z.number().int().min(0).optional(),
  category: z.string({ error: "Escolha a categoria." }),
  description: z.string().max(280).optional(),
});

const saved = {
  name: "Café torrado em grãos 1 kg",
  price: 64.9,
  minStock: 30,
  category: "cafes",
  description: "Torra média, 100% arábica, do sul de Minas. Pacote com válvula.",
};

export default function ProductEdit() {
  return (
    <div className="flex flex-col gap-6 p-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-md bg-secondary text-meta font-semibold text-secondary-foreground"
        >
          CAF
        </span>
        <div className="min-w-0">
          <p className="text-body font-semibold">{saved.name}</p>
          <p className="font-mono text-meta text-muted-foreground">CAF-1KG</p>
        </div>
      </div>
      <FormBuilder
        schema={productSchema}
        defaultValues={saved}
        fields={[
          { name: "name", type: "text", label: "Nome", colSpan: { base: 12, md: 8 } },
          { name: "price", type: "currency", label: "Preço", colSpan: { base: 6, md: 4 } },
          {
            name: "minStock",
            type: "number",
            label: "Estoque mínimo",
            suffix: "un.",
            min: 0,
            colSpan: { base: 6, md: 4 },
          },
          {
            name: "category",
            type: "select",
            label: "Categoria",
            options: [
              { value: "cafes", label: "Mercearia · Cafés" },
              { value: "acucares", label: "Mercearia · Açúcares" },
              { value: "laticinios", label: "Frios · Laticínios" },
            ],
            colSpan: { base: 12, md: 8 },
          },
          { name: "description", type: "textarea", label: "Descrição", counter: 280, rows: 3 },
        ]}
        saveBar
        onSubmit={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          toast.success("Produto atualizado");
        }}
      />
    </div>
  );
}
