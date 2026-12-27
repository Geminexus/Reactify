import { day, hour, minute } from "./abertura";

export interface Activity {
  id: string;
  author: string;
  action: string;
  target: string;
  /** Há quanto tempo, em ms. No app, o registro traz a data (`createdAt`). */
  age: number;
}

export const activities: Activity[] = [
  {
    id: "a1",
    author: "Joana Lima",
    action: "aprovou o pagamento do",
    target: "pedido #4827",
    age: 30_000,
  },
  {
    id: "a2",
    author: "Júlio Andrade",
    action: "emitiu a nota fiscal do",
    target: "pedido #4826",
    age: 8 * minute,
  },
  {
    id: "a3",
    author: "Marina Costa",
    action: "separou os 14 itens do",
    target: "pedido #4821",
    age: 2 * hour,
  },
  {
    id: "a4",
    author: "Júlio Andrade",
    action: "cadastrou o cliente",
    target: "Empório Vida Plena",
    age: 26 * hour,
  },
  {
    id: "a5",
    author: "Joana Lima",
    action: "repôs o estoque de",
    target: "Luminária de mesa",
    age: 4 * day,
  },
  {
    id: "a6",
    author: "Marina Costa",
    action: "encerrou a fatura",
    target: "F-2291",
    age: 40 * day,
  },
];
