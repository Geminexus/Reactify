export type DeliveryStatus = "inTransit" | "awaitingPickup" | "delivered" | "returned";

export interface Delivery {
  code: string;
  recipient: string;
  district: string;
  carrier: string;
  status: DeliveryStatus;
}

export const statusLabels: Record<DeliveryStatus, string> = {
  inTransit: "Em rota",
  awaitingPickup: "Aguardando coleta",
  delivered: "Entregue",
  returned: "Devolvida",
};

export const carriers = ["Rápido Sul", "Via Norte", "Expresso Centro"];

export const deliveries: Delivery[] = [
  ["BR4821", "Mercado Bom Preço", "Savassi", "Rápido Sul", "inTransit"],
  ["BR4822", "Padaria Trigo Fino", "Batel", "Via Norte", "delivered"],
  ["BR4823", "Café Serra Azul", "Boa Viagem", "Expresso Centro", "awaitingPickup"],
  ["BR4824", "Empório Vila Rica", "Centro", "Rápido Sul", "returned"],
  ["BR4825", "Hortifruti Boa Safra", "Cambuí", "Via Norte", "inTransit"],
  ["BR4826", "Papelaria Ponto Final", "Barra", "Expresso Centro", "delivered"],
  ["BR4827", "Restaurante Maré Alta", "Lagoa", "Rápido Sul", "inTransit"],
  ["BR4828", "Ana Souza", "Moinhos de Vento", "Via Norte", "awaitingPickup"],
].map(([code, recipient, district, carrier, status]) => ({
  code,
  recipient,
  district,
  carrier,
  status: status as DeliveryStatus,
}));
