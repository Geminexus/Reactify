import { rules } from "@geminexus/reactify";
import { z } from "zod";

// O mesmo schema nos dois modos: a regra do cadastro mora num lugar só. O
// vazio chega como `undefined` no FormBuilder e como `""` no campo solto: a
// mensagem do tipo e a do `min` são a mesma, e o erro sai igual nos dois.
export const customerSchema = z.object({
  legalName: z.string({ error: "Informe a razão social." }).min(3, "Informe a razão social."),
  taxId: z
    .string({ error: "Informe o CNPJ." })
    .min(1, "Informe o CNPJ.")
    .pipe(rules.cnpj({ message: "Confira o CNPJ." })),
  email: z.email("Informe um e-mail válido."),
  phone: rules.phone({ required: false }),
  state: z.string({ error: "Escolha a UF." }).length(2, "Escolha a UF."),
});

export type Customer = z.infer<typeof customerSchema>;

export const states = ["BA", "DF", "MG", "PR", "RJ", "RS", "SC", "SP"];

// No app, a chamada à API.
export async function saveCustomer(customer: Customer) {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return customer;
}
