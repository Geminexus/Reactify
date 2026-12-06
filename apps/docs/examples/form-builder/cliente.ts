import { rules } from "@geminexus/reactify";
import { z } from "zod";

export const customerSchema = z.object({
  legalName: z.string().min(3, "Informe a razão social."),
  taxId: rules.cnpj(),
  email: z.email("Informe um e-mail válido."),
  phone: rules.phone({ required: false }),
  zipCode: rules.cep(),
  street: z.string().min(1, "Informe a rua."),
  number: z.string().min(1, "Informe o número."),
  complement: z.string().optional(),
  city: z.string().min(1, "Informe a cidade."),
  state: z.string({ error: "Escolha a UF." }).length(2, "Escolha a UF."),
});

export type Customer = z.infer<typeof customerSchema>;

export const states = ["BA", "DF", "MG", "PR", "RJ", "RS", "SC", "SP"];

// No app, a chamada à API.
export async function saveCustomer(customer: Customer) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return customer;
}
