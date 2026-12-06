import { FormBuilder, toast } from "@geminexus/reactify";

import { customerSchema, saveCustomer, states } from "./cliente";

// Por schema: a config dos campos e o schema; o kit monta o formulário,
// valida, mostra o erro e desabilita o botão durante o envio.
export function SchemaSignup() {
  return (
    <FormBuilder
      schema={customerSchema}
      fields={[
        { name: "legalName", type: "text", label: "Razão social" },
        { name: "taxId", type: "text", label: "CNPJ", mask: "cnpj" },
        { name: "email", type: "text", inputType: "email", label: "E-mail" },
        {
          name: "phone",
          type: "text",
          label: "Telefone",
          mask: "phone",
          colSpan: { base: 12, md: 7 },
        },
        {
          name: "state",
          type: "select",
          label: "UF",
          options: states,
          placeholder: "Escolha",
          colSpan: { base: 12, md: 5 },
        },
      ]}
      submitLabel="Cadastrar cliente"
      onSubmit={async (customer) => {
        await saveCustomer(customer);
        toast.success(`${customer.legalName} cadastrado`);
      }}
    />
  );
}
