export interface Fatura {
  numero: string;
  cliente: string;
  /** Em reais; a tela formata com o `useFormat` do kit. */
  valor: number;
  vencimento: Date;
  paga: boolean;
}

export const faturas: Fatura[] = [
  {
    numero: "2026-0410",
    cliente: "Mercado Bom Preço",
    valor: 1284.9,
    vencimento: new Date(2026, 11, 8),
    paga: true,
  },
  {
    numero: "2026-0411",
    cliente: "Padaria Estrela",
    valor: 312,
    vencimento: new Date(2026, 11, 10),
    paga: false,
  },
  {
    numero: "2026-0412",
    cliente: "Farmácia Vida Nova e Drogaria Popular do Centro",
    valor: 2075.4,
    vencimento: new Date(2026, 11, 12),
    paga: false,
  },
];
