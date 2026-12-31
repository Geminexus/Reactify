import { MentionsField, type FieldOption } from "@geminexus/reactify";

const customers: FieldOption[] = [
  { value: "c-01", label: "Mercearia Aurora", description: "Recife" },
  { value: "c-02", label: "Padaria do Largo", description: "Olinda" },
  { value: "c-03", label: "Empório Central", description: "Recife" },
  { value: "c-04", label: "Mercado Bom Preço", description: "Jaboatão" },
  { value: "c-05", label: "Armazém São Jorge", description: "Paulista" },
  { value: "c-06", label: "Quitanda da Praça", description: "Olinda" },
];

// Uma busca de mentira: a função recebe o texto digitado depois do `@`
// (vazio logo depois dele) e devolve as opções.
async function searchCustomers(query: string): Promise<FieldOption[]> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const wanted = query.trim().toLowerCase();
  return customers.filter((customer) => String(customer.label).toLowerCase().includes(wanted));
}

export default function ServerSuggestions() {
  return (
    <MentionsField
      className="w-full max-w-sm"
      label="Recado para o motorista"
      placeholder="Use @ para citar um cliente da rota"
      options={searchCustomers}
      rows={3}
    />
  );
}
