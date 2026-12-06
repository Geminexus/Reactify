export interface Entrega {
  codigo: string;
  cliente: string;
  bairro: string;
  janela: string;
  volumes: number;
}

export const entregas: Entrega[] = [
  { codigo: "8812", cliente: "Padaria Estrela", bairro: "Centro", janela: "9h–10h", volumes: 14 },
  {
    codigo: "8813",
    cliente: "Mercado Bom Preço",
    bairro: "Savassi",
    janela: "10h–11h",
    volumes: 32,
  },
  {
    codigo: "8814",
    cliente: "Farmácia Vida Nova",
    bairro: "Funcionários",
    janela: "11h–12h",
    volumes: 6,
  },
  { codigo: "8815", cliente: "Empório Serra", bairro: "Lourdes", janela: "14h–15h", volumes: 9 },
];
