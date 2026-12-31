import type { CascadeOption } from "@geminexus/reactify";

// O catálogo em níveis: seção, categoria e tipo de produto.
export const catalog: CascadeOption[] = [
  {
    value: "bebidas",
    label: "Bebidas",
    children: [
      {
        value: "cafes",
        label: "Cafés",
        children: [
          { value: "graos", label: "Em grãos" },
          { value: "moido", label: "Torrado e moído" },
          { value: "capsulas", label: "Cápsulas", disabled: "Sem fornecedor ativo" },
        ],
      },
      {
        value: "chas",
        label: "Chás e infusões",
        children: [
          { value: "saches", label: "Em sachês" },
          { value: "granel", label: "A granel" },
        ],
      },
      { value: "sucos", label: "Sucos e néctares" },
    ],
  },
  {
    value: "mercearia",
    label: "Mercearia",
    children: [
      {
        value: "graos",
        label: "Grãos e cereais",
        children: [
          { value: "arroz", label: "Arroz" },
          { value: "feijao", label: "Feijão" },
          { value: "aveia", label: "Aveia" },
        ],
      },
      { value: "massas", label: "Massas" },
      { value: "conservas", label: "Conservas e enlatados" },
    ],
  },
  {
    value: "limpeza",
    label: "Limpeza",
    children: [
      { value: "roupas", label: "Cuidado com as roupas" },
      { value: "casa", label: "Limpeza da casa" },
    ],
  },
  { value: "sazonais", label: "Sazonais", description: "Entram no catálogo em dezembro." },
];

// As regiões de entrega, do estado ao bairro; as cidades e os bairros vêm da API.
export const states: CascadeOption[] = [
  { value: "PE", label: "Pernambuco", hasChildren: true },
  { value: "PB", label: "Paraíba", hasChildren: true },
  { value: "AL", label: "Alagoas", hasChildren: true },
];

const cities: Record<string, CascadeOption[]> = {
  PE: [
    { value: "recife", label: "Recife", hasChildren: true },
    { value: "olinda", label: "Olinda", hasChildren: true },
    { value: "caruaru", label: "Caruaru" },
  ],
  PB: [
    { value: "joao-pessoa", label: "João Pessoa", hasChildren: true },
    { value: "campina-grande", label: "Campina Grande" },
  ],
  AL: [{ value: "maceio", label: "Maceió" }],
  recife: [
    { value: "boa-viagem", label: "Boa Viagem" },
    { value: "casa-forte", label: "Casa Forte" },
    { value: "varzea", label: "Várzea" },
  ],
  olinda: [
    { value: "carmo", label: "Carmo" },
    { value: "bairro-novo", label: "Bairro Novo" },
  ],
  "joao-pessoa": [
    { value: "tambau", label: "Tambaú" },
    { value: "manaira", label: "Manaíra" },
  ],
};

/** Uma API de mentira: o nível seguinte chega depois de um tempo. */
export function listRegions(option: CascadeOption): Promise<CascadeOption[]> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(cities[String(option.value)] ?? []), 700);
  });
}
