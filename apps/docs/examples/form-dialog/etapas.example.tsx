import { Button, FormDialog, toast } from "@geminexus/reactify";
import { z } from "zod";

const productSchema = z.object({
  name: z.string().min(3, "Informe o nome do produto."),
  sku: z.string().regex(/^[A-Z]{3}-\w+$/, "Use o formato ABC-123."),
  category: z.string({ error: "Escolha a categoria." }),
  price: z.number({ error: "Informe o preço." }).min(0.01, "Informe o preço."),
  stock: z.number({ error: "Informe o estoque." }).int().min(0),
  minStock: z.number().int().min(0).optional(),
});

export default function ProductSteps() {
  return (
    <FormDialog
      trigger={
        <Button variant="flat" color="primary">
          Cadastrar produto
        </Button>
      }
      title="Novo produto"
      schema={productSchema}
      sections={[
        {
          id: "dados",
          title: "Dados do produto",
          fields: [
            { name: "name", type: "text", label: "Nome" },
            {
              name: "sku",
              type: "text",
              label: "SKU",
              hint: "Três letras, traço e o código.",
              colSpan: { base: 12, md: 6 },
            },
            {
              name: "category",
              type: "select",
              label: "Categoria",
              options: ["Cafés", "Açúcares", "Laticínios"],
              colSpan: { base: 12, md: 6 },
            },
          ],
        },
        {
          id: "estoque",
          title: "Preço e estoque",
          fields: [
            { name: "price", type: "currency", label: "Preço", colSpan: { base: 12, md: 4 } },
            {
              name: "stock",
              type: "number",
              label: "Em estoque",
              suffix: "un.",
              min: 0,
              colSpan: { base: 6, md: 4 },
            },
            {
              name: "minStock",
              type: "number",
              label: "Estoque mínimo",
              suffix: "un.",
              min: 0,
              colSpan: { base: 6, md: 4 },
            },
          ],
        },
      ]}
      steps={[
        { title: "Dados", sectionIds: ["dados"] },
        { title: "Estoque", sectionIds: ["estoque"] },
      ]}
      submitLabel="Cadastrar produto"
      onSubmit={async (product) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        toast.success(`${product.name} cadastrado`);
      }}
    />
  );
}
