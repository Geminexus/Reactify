import { FormBuilder, FormSubmitError, toast } from "@geminexus/reactify";

import { customerSchema } from "./cliente";

const schema = customerSchema.pick({ legalName: true, taxId: true });

// O CNPJ que o servidor do exemplo já tem cadastrado.
const takenTaxId = "11222333000181";

export default function DuplicatedTaxId() {
  return (
    <FormBuilder
      className="w-full max-w-xl"
      schema={schema}
      defaultValues={{ legalName: "Mercado Bom Preço Ltda.", taxId: takenTaxId }}
      sections={[
        {
          title: "Dados do cliente",
          fields: [
            {
              name: "legalName",
              type: "text",
              label: "Razão social",
              colSpan: { base: 12, md: 7 },
            },
            {
              name: "taxId",
              type: "text",
              label: "CNPJ",
              mask: "cnpj",
              colSpan: { base: 12, md: 5 },
            },
          ],
        },
      ]}
      submitLabel="Cadastrar cliente"
      onSubmit={async (customer) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        // O app converte o erro do servidor no formato do kit.
        if (customer.taxId === takenTaxId) {
          throw new FormSubmitError({
            fieldErrors: { taxId: "Este CNPJ já está cadastrado." },
            formError: "Já existe um cliente com este CNPJ. Revise o campo marcado.",
          });
        }
        toast.success(`${customer.legalName} cadastrado`);
      }}
    />
  );
}
