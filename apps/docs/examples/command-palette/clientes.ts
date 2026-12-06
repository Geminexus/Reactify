// Os clientes da loja, como o servidor os devolveria.
export const clientes = [
  { id: "ana", nome: "Ana Beatriz Costa", cidade: "Campinas, SP" },
  { id: "bruno", nome: "Bruno Almeida", cidade: "Belo Horizonte, MG" },
  { id: "carla", nome: "Carla Mendes Ribeiro", cidade: "Recife, PE" },
  { id: "diego", nome: "Diego Fernandes", cidade: "Porto Alegre, RS" },
  { id: "elisa", nome: "Elisa Nogueira", cidade: "Curitiba, PR" },
  { id: "fabio", nome: "Fábio Souza", cidade: "Salvador, BA" },
  { id: "mariana", nome: "Mariana Araújo", cidade: "São Paulo, SP" },
];

/** Sem caixa nem acento, como o banco de verdade faria. */
const simples = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** A busca no "servidor": leva 600 ms e devolve os clientes que casam. */
export function buscarClientes(busca: string) {
  return new Promise<typeof clientes>((resolve) =>
    setTimeout(
      () =>
        resolve(
          clientes.filter((cliente) =>
            simples(`${cliente.nome} ${cliente.cidade}`).includes(simples(busca.trim())),
          ),
        ),
      600,
    ),
  );
}
