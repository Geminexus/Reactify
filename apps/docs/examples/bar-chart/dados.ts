/** Receita e despesa da loja em cada mês do semestre, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const semester: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
];

/** Pedidos de cada mês pelo estado em que terminaram. */
export interface MonthOrders {
  label: string;
  entregues: number;
  emRota: number;
  cancelados: number;
}

export const ordersByStatus: MonthOrders[] = [
  { label: "Jan", entregues: 312, emRota: 0, cancelados: 18 },
  { label: "Fev", entregues: 287, emRota: 0, cancelados: 22 },
  { label: "Mar", entregues: 341, emRota: 0, cancelados: 15 },
  { label: "Abr", entregues: 366, emRota: 0, cancelados: 19 },
  { label: "Mai", entregues: 402, emRota: 0, cancelados: 24 },
  { label: "Jun", entregues: 318, emRota: 64, cancelados: 11 },
];

/** Os produtos mais vendidos do mês, em unidades. */
export interface ProductSales {
  id: string;
  name: string;
  units: number;
}

export const topProducts: ProductSales[] = [
  { id: "CAF-500", name: "Café torrado e moído, 500 g", units: 1_284 },
  { id: "ARZ-5KG", name: "Arroz tipo 1, 5 kg", units: 962 },
  { id: "FEJ-1KG", name: "Feijão carioca, 1 kg", units: 871 },
  { id: "OLE-900", name: "Óleo de soja, 900 ml", units: 655 },
  { id: "ACU-1KG", name: "Açúcar cristal, 1 kg", units: 548 },
  { id: "MAC-500", name: "Macarrão espaguete, 500 g", units: 402 },
];
