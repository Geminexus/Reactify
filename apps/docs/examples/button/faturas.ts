export interface Fatura {
  numero: string;
  cliente: string;
  valor: string;
  vencimento: string;
  paga: boolean;
}

export const faturas: Fatura[] = [
  {
    numero: "2026-0410",
    cliente: "Mercado Bom Preço",
    valor: "R$ 1.284,90",
    vencimento: "08/12",
    paga: true,
  },
  {
    numero: "2026-0411",
    cliente: "Padaria Estrela",
    valor: "R$ 312,00",
    vencimento: "10/12",
    paga: false,
  },
  {
    numero: "2026-0412",
    cliente: "Farmácia Vida Nova e Drogaria Popular do Centro",
    valor: "R$ 2.075,40",
    vencimento: "12/12",
    paga: false,
  },
];
