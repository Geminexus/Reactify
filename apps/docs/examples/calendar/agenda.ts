// A data fixa dos exemplos: nenhum deles depende do relógio de quem abre.
export const HOJE = new Date(2026, 11, 15);

export interface Entrega {
  id: string;
  /** O dia do mês de dezembro de 2026. */
  dia: number;
  pedido: string;
  cliente: string;
  janela: string;
  atrasada?: boolean;
}

export const entregas: Entrega[] = [
  { id: "e1", dia: 3, pedido: "Pedido 1031", cliente: "Mercado Bom Preço", janela: "8h às 12h" },
  { id: "e2", dia: 9, pedido: "Pedido 1036", cliente: "Padaria Trigo Fino", janela: "13h às 18h" },
  {
    id: "e3",
    dia: 11,
    pedido: "Pedido 1038",
    cliente: "Farmácia Vida",
    janela: "8h às 12h",
    atrasada: true,
  },
  { id: "e4", dia: 15, pedido: "Pedido 1042", cliente: "Mercado Bom Preço", janela: "8h às 12h" },
  {
    id: "e5",
    dia: 15,
    pedido: "Pedido 1043",
    cliente: "Restaurante Sabor da Serra",
    janela: "13h às 18h",
  },
  { id: "e6", dia: 15, pedido: "Pedido 1044", cliente: "Papelaria Central", janela: "13h às 18h" },
  { id: "e7", dia: 18, pedido: "Pedido 1047", cliente: "Padaria Trigo Fino", janela: "8h às 12h" },
  { id: "e8", dia: 18, pedido: "Pedido 1048", cliente: "Farmácia Vida", janela: "13h às 18h" },
  { id: "e9", dia: 22, pedido: "Pedido 1052", cliente: "Mercado Bom Preço", janela: "8h às 12h" },
  { id: "e10", dia: 29, pedido: "Pedido 1060", cliente: "Papelaria Central", janela: "8h às 12h" },
];

/** As entregas de um dia de dezembro de 2026; fora dele, nenhuma. */
export function entregasDe(data: Date): Entrega[] {
  if (data.getFullYear() !== 2026 || data.getMonth() !== 11) return [];
  return entregas.filter((entrega) => entrega.dia === data.getDate());
}
