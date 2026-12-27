// Pedidos por dia nas duas últimas semanas, do mais antigo ao mais novo.
export const ordersPerDay = [18, 22, 19, 27, 24, 31, 29, 26, 34, 38, 33, 41, 39, 46];

// Devoluções por dia no mesmo período: caem, o que é bom.
export const returnsPerDay = [9, 8, 9, 7, 8, 6, 6, 7, 5, 4, 5, 3, 4, 2];

// Ticket médio por semana, em reais.
export const averageTicket = [170, 176, 171, 180, 178, 184, 182.4];

export interface ProductSales {
  sku: string;
  name: string;
  /** Unidades vendidas por semana, nas últimas oito. */
  weekly: number[];
  /** Unidades vendidas na semana mais recente (o último valor de `weekly`). */
  lastWeek: number;
}

export const productSales: ProductSales[] = [
  {
    sku: "CAD-200",
    name: "Caderno universitário 200 folhas",
    weekly: [42, 48, 51, 47, 60, 66, 71, 78],
    lastWeek: 78,
  },
  {
    sku: "CAN-012",
    name: "Caneta esferográfica azul (cx. 12)",
    weekly: [90, 84, 88, 80, 76, 79, 70, 64],
    lastWeek: 64,
  },
  {
    sku: "AGE-026",
    name: "Agenda 2026 capa dura",
    weekly: [12, 14, 13, 13, 14, 12, 13, 13],
    lastWeek: 13,
  },
  {
    sku: "PAP-A4",
    name: "Papel sulfite A4 (resma)",
    weekly: [120, 132, 128, 140, 151, 149, 160, 172],
    lastWeek: 172,
  },
];
