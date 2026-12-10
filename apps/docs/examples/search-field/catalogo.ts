/** Um produto ou uma marca do catálogo, como a API de sugestões devolve. */
export interface CatalogHit {
  id: string;
  kind: "product" | "brand";
  name: string;
  /** Categoria do produto ou número de produtos da marca. */
  detail: string;
  stock?: number;
}

export const catalog: CatalogHit[] = [
  { id: "101", kind: "product", name: "Caneca esmaltada 350 ml", detail: "Cozinha", stock: 42 },
  { id: "102", kind: "product", name: "Caneca térmica com tampa", detail: "Cozinha", stock: 8 },
  { id: "103", kind: "product", name: "Cafeteira italiana 6 xícaras", detail: "Cozinha", stock: 0 },
  {
    id: "204",
    kind: "product",
    name: "Luminária de mesa articulada",
    detail: "Escritório",
    stock: 7,
  },
  { id: "205", kind: "product", name: "Organizador de gaveta", detail: "Escritório", stock: 25 },
  { id: "301", kind: "product", name: "Vaso autoirrigável", detail: "Jardim", stock: 12 },
  { id: "ceramica-sol", kind: "brand", name: "Cerâmica Sol", detail: "18 produtos" },
  { id: "casa-cafe", kind: "brand", name: "Casa Café", detail: "6 produtos" },
];

/** A busca da API, sem caixa nem acento, com até 8 resultados. */
export function searchCatalog(query: string): CatalogHit[] {
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const term = normalize(query);
  return catalog.filter((hit) => normalize(hit.name).includes(term)).slice(0, 8);
}
