// 47 pedidos da loja, do mais novo ao mais antigo.
const clientes = [
  "Mercado Bom Preço",
  "Padaria Pão Quente",
  "Ana Beatriz Costa",
  "Armazém Santa Luzia",
  "Bruno Almeida",
  "Empório do Centro",
  "Carla Mendes Ribeiro",
];
const situacoes = ["Em separação", "Despachado", "Entregue"] as const;

export interface Pedido {
  id: string;
  cliente: string;
  total: number;
  situacao: (typeof situacoes)[number];
}

export const pedidos: Pedido[] = Array.from({ length: 47 }, (_, indice) => ({
  id: `#${4821 - indice}`,
  cliente: clientes[indice % clientes.length],
  total: 89.9 + ((indice * 137) % 1200),
  situacao: situacoes[indice % situacoes.length],
}));
