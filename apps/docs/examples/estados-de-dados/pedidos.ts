export interface Order {
  id: string;
  customer: string;
  city: string;
  total: number;
  createdAt: string;
}

export const orders: Order[] = [
  {
    id: "4821",
    customer: "Mercado Bom Preço",
    city: "Campinas",
    total: 1249.9,
    createdAt: "2026-12-06T09:12:00",
  },
  {
    id: "4820",
    customer: "Padaria Trigo Fino",
    city: "Sorocaba",
    total: 386,
    createdAt: "2026-12-06T08:47:00",
  },
  {
    id: "4819",
    customer: "Café Serra Azul",
    city: "Jundiaí",
    total: 2180.5,
    createdAt: "2026-12-06T08:05:00",
  },
  {
    id: "4818",
    customer: "Empório Vila Rica",
    city: "Santos",
    total: 714.2,
    createdAt: "2026-12-06T07:30:00",
  },
];
