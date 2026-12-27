/** As vendas do mês por categoria de produto, na moeda do provider. */
export interface CategorySales {
  id: string;
  label: string;
  value: number;
}

export const salesByCategory: CategorySales[] = [
  { id: "cafes", label: "Cafés", value: 21_480 },
  { id: "mercearia", label: "Mercearia", value: 14_260 },
  { id: "laticinios", label: "Laticínios", value: 8_920 },
  { id: "limpeza", label: "Limpeza", value: 4_870 },
  { id: "outros", label: "Outros", value: 2_170 },
];

/** Os pedidos do mês pelo canal em que chegaram. */
export const ordersByChannel = [
  { label: "Loja", value: 412 },
  { label: "Site", value: 286 },
  { label: "WhatsApp", value: 148 },
  { label: "Telefone", value: 39 },
];
