import { List, ListItem, useFormat } from "@geminexus/reactify";

const deliveries = [
  {
    id: "A-12",
    customer: "Papelaria Ponto Final",
    address: "Rua das Flores, 120 · sala 4, fundos",
    packages: 3,
  },
  {
    id: "B-07",
    customer: "Restaurante Maré Alta",
    address: "Avenida Beira-Mar, 2.400 · entrega pela doca de serviço até as 10h",
    packages: 12,
  },
  { id: "C-31", customer: "Empório Vila Rica", address: "Praça Central, 8", packages: 1 },
];

export default function DeliveryQueue() {
  const { formatPlural } = useFormat();
  return (
    <List
      label="Fila de entregas"
      ordered
      items={deliveries}
      getItemId={(delivery) => delivery.id}
      renderItem={(delivery) => (
        // #region item
        <ListItem
          // O código e os pacotes em coluna, ao lado do título e da descrição.
          metaLayout="column"
          title={delivery.customer}
          description={delivery.address}
          meta={
            <>
              <div className="text-title text-foreground">{delivery.id}</div>
              <div>{formatPlural(delivery.packages, { one: "# pacote", other: "# pacotes" })}</div>
            </>
          }
        />
        // #endregion
      )}
    />
  );
}
