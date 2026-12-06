export type InvoiceStatus = "overdue" | "open" | "paid";

export interface Invoice {
  id: string;
  number: string;
  customer: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
}

// Faturas de dezembro de 2026; hoje é dia 6, e as vencidas antes disso
// ficam em atraso.
export const invoices: Invoice[] = [
  ["0410", "Mercado Bom Preço", "2026-12-02", 1284.9, "overdue"],
  ["0411", "Padaria Trigo Fino", "2026-12-04", 312, "paid"],
  ["0412", "Farmácia Vida Nova e Drogaria Popular do Centro", "2026-12-05", 2075.4, "overdue"],
  ["0413", "Café Serra Azul", "2026-12-08", 486.5, "open"],
  ["0414", "Empório Vila Rica", "2026-12-10", 1920, "open"],
  ["0415", "Papelaria Ponto Final", "2026-12-12", 158.75, "paid"],
  ["0416", "Restaurante Maré Alta", "2026-12-15", 3420, "open"],
  ["0417", "Hortifruti Boa Safra", "2026-12-18", 642.3, "open"],
].map(([number, customer, dueDate, amount, status]) => ({
  id: `inv_${number}`,
  number: `2026-${number}`,
  customer: customer as string,
  dueDate: dueDate as string,
  amount: amount as number,
  status: status as InvoiceStatus,
}));
