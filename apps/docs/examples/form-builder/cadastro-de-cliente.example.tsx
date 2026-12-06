import { FormBuilder, toast, type FormSection } from "@geminexus/reactify";

import { customerSchema, saveCustomer, states, type Customer } from "./cliente";

const sections: FormSection<Customer>[] = [
  {
    title: "Dados do cliente",
    description: "Como aparece na nota fiscal.",
    fields: [
      {
        name: "legalName",
        type: "text",
        label: "Razão social",
        colSpan: { base: 12, md: 8 },
      },
      { name: "taxId", type: "text", label: "CNPJ", mask: "cnpj", colSpan: { base: 12, md: 4 } },
      {
        name: "email",
        type: "text",
        inputType: "email",
        label: "E-mail",
        colSpan: { base: 12, md: 6 },
      },
      {
        name: "phone",
        type: "text",
        label: "Telefone",
        mask: "phone",
        colSpan: { base: 12, md: 6 },
      },
    ],
  },
  {
    title: "Endereço de entrega",
    description: "Onde os pedidos chegam.",
    fields: [
      { name: "zipCode", type: "text", label: "CEP", mask: "cep", colSpan: { base: 12, md: 3 } },
      { name: "street", type: "text", label: "Rua", colSpan: { base: 12, md: 6 } },
      { name: "number", type: "text", label: "Número", colSpan: { base: 6, md: 3 } },
      { name: "complement", type: "text", label: "Complemento", colSpan: { base: 6, md: 4 } },
      { name: "city", type: "text", label: "Cidade", colSpan: { base: 8, md: 5 } },
      { name: "state", type: "select", label: "UF", options: states, colSpan: { base: 4, md: 3 } },
    ],
  },
];

export default function CustomerSignup() {
  return (
    <FormBuilder
      className="p-4"
      schema={customerSchema}
      sections={sections}
      // O rascunho que a pessoa já começou; o resto ela preenche.
      defaultValues={{
        legalName: "Mercado Bom Preço Ltda.",
        taxId: "11222333000181",
        email: "compras@bompreco.com.br",
        zipCode: "30140071",
        street: "Rua da Bahia",
        city: "Belo Horizonte",
        state: "MG",
      }}
      submitLabel="Cadastrar cliente"
      onSubmit={async (customer) => {
        await saveCustomer(customer);
        toast.success(`${customer.legalName} cadastrado`);
      }}
    />
  );
}
