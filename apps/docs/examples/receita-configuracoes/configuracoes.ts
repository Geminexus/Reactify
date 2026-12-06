import { rules, type FormSection } from "@geminexus/reactify";
import { z } from "zod";

export const settingsSchema = z.object({
  storeName: z.string().min(3, "Informe o nome da loja."),
  taxId: rules.cnpj({ message: "Confira o CNPJ." }),
  email: z.email("Informe um e-mail válido."),
  phone: rules.phone({ required: false, message: "Informe o telefone com DDD." }),
  freeShippingAbove: z.number().min(0).optional(),
  pickingDays: z.number({ error: "Informe o prazo." }).int().min(0).max(10, "Use até 10 dias."),
  storePickup: z.boolean(),
  paymentMethods: z.array(z.string()).min(1, "Aceite ao menos uma forma de pagamento."),
  maxInstallments: z.string(),
  notifyNewOrder: z.boolean(),
  notifyLowStock: z.boolean(),
});

export type StoreSettings = z.infer<typeof settingsSchema>;

export const settingsSections: FormSection<StoreSettings>[] = [
  {
    title: "Dados da loja",
    description: "Aparecem na nota fiscal e nos e-mails ao cliente.",
    fields: [
      { name: "storeName", type: "text", label: "Nome da loja", colSpan: { base: 12, md: 8 } },
      { name: "taxId", type: "text", label: "CNPJ", mask: "cnpj", colSpan: { base: 12, md: 4 } },
      {
        name: "email",
        type: "text",
        inputType: "email",
        label: "E-mail de atendimento",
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
    title: "Entrega",
    fields: [
      {
        name: "freeShippingAbove",
        type: "currency",
        label: "Frete grátis acima de",
        hint: "Vazio, nenhum pedido tem frete grátis.",
        colSpan: { base: 12, md: 6 },
      },
      {
        name: "pickingDays",
        type: "number",
        label: "Prazo de separação",
        suffix: "dias úteis",
        min: 0,
        max: 10,
        colSpan: { base: 12, md: 6 },
      },
      { name: "storePickup", type: "switch", label: "Oferecer retirada na loja" },
    ],
  },
  {
    title: "Pagamento",
    fields: [
      {
        name: "paymentMethods",
        type: "checkbox",
        label: "Formas aceitas",
        inline: true,
        options: [
          { value: "pix", label: "Pix" },
          { value: "boleto", label: "Boleto" },
          { value: "card", label: "Cartão de crédito" },
        ],
      },
      {
        name: "maxInstallments",
        type: "select",
        label: "Parcelamento no cartão",
        options: [
          { value: "1", label: "Só à vista" },
          { value: "3", label: "Até 3 vezes" },
          { value: "6", label: "Até 6 vezes" },
          { value: "10", label: "Até 10 vezes" },
        ],
        // Sem cartão, não há o que parcelar.
        disabled: (values) => !values.paymentMethods?.includes("card"),
        colSpan: { base: 12, md: 6 },
      },
    ],
  },
  {
    title: "Avisos por e-mail",
    fields: [
      { name: "notifyNewOrder", type: "switch", label: "A cada pedido novo" },
      {
        name: "notifyLowStock",
        type: "switch",
        label: "Quando um produto fica abaixo do estoque mínimo",
      },
    ],
  },
];

export const savedSettings: StoreSettings = {
  storeName: "Loja Aurora",
  taxId: "11222333000181",
  email: "atendimento@lojaaurora.com.br",
  phone: "3132248810",
  freeShippingAbove: 299.9,
  pickingDays: 2,
  storePickup: true,
  paymentMethods: ["pix", "boleto", "card"],
  maxInstallments: "6",
  notifyNewOrder: false,
  notifyLowStock: true,
};
