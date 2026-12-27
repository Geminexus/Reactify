/** Pedidos recebidos e entregues em cada semana do trimestre. */
export interface WeekOrders {
  label: string;
  pedidos: number;
  entregas: number;
}

export const weeks: WeekOrders[] = [
  { label: "Sem 1", pedidos: 128, entregas: 119 },
  { label: "Sem 2", pedidos: 142, entregas: 131 },
  { label: "Sem 3", pedidos: 136, entregas: 140 },
  { label: "Sem 4", pedidos: 164, entregas: 149 },
  { label: "Sem 5", pedidos: 158, entregas: 162 },
  { label: "Sem 6", pedidos: 171, entregas: 160 },
  { label: "Sem 7", pedidos: 189, entregas: 174 },
  { label: "Sem 8", pedidos: 182, entregas: 185 },
  { label: "Sem 9", pedidos: 204, entregas: 191 },
  { label: "Sem 10", pedidos: 197, entregas: 201 },
  { label: "Sem 11", pedidos: 221, entregas: 208 },
  { label: "Sem 12", pedidos: 236, entregas: 219 },
];

/** Receita e despesa da loja em cada mês do ano, na moeda do provider. */
export interface MonthResult {
  label: string;
  receita: number;
  despesa: number;
}

export const year: MonthResult[] = [
  { label: "Jan", receita: 42_300, despesa: 31_200 },
  { label: "Fev", receita: 38_900, despesa: 29_400 },
  { label: "Mar", receita: 45_100, despesa: 33_800 },
  { label: "Abr", receita: 48_200, despesa: 32_100 },
  { label: "Mai", receita: 51_700, despesa: 35_600 },
  { label: "Jun", receita: 49_400, despesa: 34_300 },
  { label: "Jul", receita: 53_800, despesa: 36_900 },
  { label: "Ago", receita: 56_200, despesa: 37_400 },
  { label: "Set", receita: 54_600, despesa: 38_800 },
  { label: "Out", receita: 59_100, despesa: 39_200 },
  { label: "Nov", receita: 66_400, despesa: 43_700 },
  { label: "Dez", receita: 72_900, despesa: 47_100 },
];

/** O estoque do café contado a cada dia; nos dias sem contagem, não há valor. */
export const stockCount: { label: string; value: number | null }[] = [
  { label: "02/03", value: 312 },
  { label: "03/03", value: 287 },
  { label: "04/03", value: 261 },
  { label: "05/03", value: null },
  { label: "06/03", value: null },
  { label: "07/03", value: 198 },
  { label: "08/03", value: 174 },
  { label: "09/03", value: 420 },
  { label: "10/03", value: 396 },
];
