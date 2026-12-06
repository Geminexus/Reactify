import { rules, type FormSection } from "@geminexus/reactify";
import { z } from "zod";

// O schema e os valores iniciais são do app; o kit só desenha os campos.
export const customerSchema = z.object({
  legalName: z.string().min(3, "Informe a razão social."),
  taxId: rules.cnpj({ message: "Confira o CNPJ." }),
  email: z.email("Informe um e-mail válido."),
  phone: rules.phone({ required: false, message: "Informe o telefone com DDD." }),
  paymentTerm: z.string().min(1, "Escolha o prazo."),
  notes: z.string().max(200, "Use até 200 caracteres."),
});

export type Customer = z.infer<typeof customerSchema>;

export const customerSections: FormSection<Customer>[] = [
  {
    title: "Dados do cliente",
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
    title: "Cobrança",
    fields: [
      {
        name: "paymentTerm",
        type: "select",
        label: "Prazo de pagamento",
        options: [
          { value: "a-vista", label: "À vista" },
          { value: "28-dias", label: "28 dias" },
          { value: "28-56-dias", label: "28 e 56 dias" },
        ],
        colSpan: { base: 12, md: 6 },
      },
      { name: "notes", type: "textarea", label: "Observações", counter: 200, rows: 2 },
    ],
  },
];

export const savedCustomer: Customer = {
  legalName: "Papelaria Ponto Final Ltda.",
  taxId: "11222333000181",
  email: "compras@pontofinal.com.br",
  phone: "8132224810",
  paymentTerm: "28-dias",
  notes: "Entregas só pela manhã, na doca dos fundos.",
};
