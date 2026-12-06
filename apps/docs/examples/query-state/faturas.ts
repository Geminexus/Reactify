export interface Invoice {
  id: string;
  customer: string;
  dueDate: string;
  total: number;
}

export const invoices: Invoice[] = [
  { id: "1093", customer: "Mercado Bom Preço", dueDate: "2026-12-10", total: 1249.9 },
  { id: "1092", customer: "Padaria Trigo Fino", dueDate: "2026-12-12", total: 386 },
  { id: "1090", customer: "Café Serra Azul", dueDate: "2026-12-15", total: 2180.5 },
];
