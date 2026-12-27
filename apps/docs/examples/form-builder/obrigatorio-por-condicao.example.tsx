import { FormBuilder, KitDefaults, toast } from "@geminexus/reactify";
import { z } from "zod";

// O CNPJ e a razão social ficam opcionais no schema: quem os exige, só para
// empresa, é o `required` da config.
const customerSchema = z.object({
  kind: z.enum(["person", "company"]),
  name: z.string().min(1, "Informe o nome."),
  taxId: z.string().optional(),
  legalName: z.string().optional(),
});

// A marca do obrigatório é um padrão do app (`Field.requiredMark`); sem ela, o
// campo leva só o `aria-required`. Constante de módulo, como o `KitDefaults` pede.
const withRequiredMark: KitDefaults = { Field: { requiredMark: "required" } };

export default function CustomerKind() {
  return (
    <KitDefaults value={withRequiredMark}>
      <FormBuilder
        className="w-full max-w-md"
        schema={customerSchema}
        defaultValues={{ kind: "person" }}
        fields={[
          {
            name: "kind",
            type: "radio",
            label: "Tipo de cliente",
            options: [
              { value: "person", label: "Pessoa física" },
              { value: "company", label: "Empresa" },
            ],
          },
          { name: "name", type: "text", label: "Nome" },
          {
            name: "taxId",
            type: "text",
            label: "CNPJ",
            mask: "cnpj",
            // O texto devolvido é a mensagem do erro.
            required: (values) => values.kind === "company" && "Informe o CNPJ da empresa.",
          },
          {
            name: "legalName",
            type: "text",
            label: "Razão social",
            // Com `true`, vale a mensagem do kit.
            required: (values) => values.kind === "company",
          },
        ]}
        submitLabel="Cadastrar cliente"
        onSubmit={(values) => {
          toast.success(`${values.name} entrou nos clientes`);
        }}
      />
    </KitDefaults>
  );
}
