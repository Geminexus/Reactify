export interface Delivery {
  id: string;
  order: string;
  customer: string;
  city: string;
  window: string;
}

export const deliveries: Delivery[] = [
  { id: "e1", order: "4821", customer: "Mercado Bom Preço", city: "Campinas", window: "8h–10h" },
  { id: "e2", order: "4820", customer: "Padaria Trigo Fino", city: "Sorocaba", window: "10h–12h" },
  { id: "e3", order: "4818", customer: "Café Serra Azul", city: "Jundiaí", window: "13h–15h" },
  { id: "e4", order: "4815", customer: "Oficina do Bairro", city: "Valinhos", window: "15h–17h" },
];
