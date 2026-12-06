export interface Product {
  name?: string;
  price?: number;
  minStock?: number;
  description?: string;
}

export const savedProduct: Product = {
  name: "Café torrado em grãos 1 kg",
  price: 64.9,
  minStock: 30,
  description: "Torra média, 100% arábica, do sul de Minas. Pacote com válvula.",
};

// No app, a chamada à API; aqui, a resposta chega em 0,8 s.
export async function saveProduct(product: Product) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return product;
}
