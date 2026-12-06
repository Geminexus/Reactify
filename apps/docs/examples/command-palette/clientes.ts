// Os clientes da loja, como o servidor os devolveria.
export const customers = [
  { id: "ana", name: "Ana Beatriz Costa", city: "Campinas, SP" },
  { id: "bruno", name: "Bruno Almeida", city: "Belo Horizonte, MG" },
  { id: "carla", name: "Carla Mendes Ribeiro", city: "Recife, PE" },
  { id: "diego", name: "Diego Fernandes", city: "Porto Alegre, RS" },
  { id: "elisa", name: "Elisa Nogueira", city: "Curitiba, PR" },
  { id: "fabio", name: "Fábio Souza", city: "Salvador, BA" },
  { id: "mariana", name: "Mariana Araújo", city: "São Paulo, SP" },
];

/** Sem caixa nem acento, como o banco de verdade faria. */
const normalized = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** A busca no "servidor": leva 600 ms e devolve os clientes que casam. */
export function searchCustomers(query: string) {
  return new Promise<typeof customers>((resolve) =>
    setTimeout(
      () =>
        resolve(
          customers.filter((customer) =>
            normalized(`${customer.name} ${customer.city}`).includes(normalized(query.trim())),
          ),
        ),
      600,
    ),
  );
}
