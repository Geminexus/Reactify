import type { FieldOption } from "@geminexus/reactify";

export const orderStatuses: FieldOption[] = [
  { value: "new", label: "Novo" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
  { value: "delivered", label: "Entregue" },
  { value: "canceled", label: "Cancelado" },
];

export const deliveryOptions: FieldOption[] = [
  { value: "pickup", label: "Retirada na loja", description: "Pronto em 2 horas · grátis" },
  { value: "standard", label: "Entrega padrão", description: "3 a 5 dias úteis · R$ 18,90" },
  { value: "express", label: "Expressa", description: "Até amanhã · R$ 39,90" },
];

// Os produtos agrupados por categoria: a lista do `SelectField` mostra o grupo.
export const products: FieldOption[] = [
  { value: "cafe-500", label: "Café torrado 500 g", group: "Mercearia" },
  { value: "acucar-1k", label: "Açúcar cristal 1 kg", group: "Mercearia" },
  { value: "arroz-5k", label: "Arroz agulhinha 5 kg", group: "Mercearia" },
  { value: "detergente", label: "Detergente neutro 500 ml", group: "Limpeza" },
  { value: "esponja", label: "Esponja dupla face (3 un.)", group: "Limpeza" },
  { value: "sabao-po", label: "Sabão em pó 1,6 kg", group: "Limpeza", disabled: true },
];
