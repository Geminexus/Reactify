export interface Fatura {
  numero: string;
  cliente: string;
  /** Em reais; a tela formata com o `useFormat` do kit. */
  valor: number;
}

export const faturasEmAberto: Fatura[] = [
  { numero: "2026-0411", cliente: "Padaria Estrela", valor: 312 },
  { numero: "2026-0412", cliente: "Farmácia Vida Nova", valor: 2075.4 },
  { numero: "2026-0413", cliente: "Empório Serra", valor: 864.15 },
  { numero: "2026-0414", cliente: "Mercado Bom Preço", valor: 1490 },
  { numero: "2026-0415", cliente: "Hortifruti da Praça", valor: 238.6 },
];
