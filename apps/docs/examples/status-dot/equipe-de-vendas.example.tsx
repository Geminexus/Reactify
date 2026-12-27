import { Avatar, Card, ListItem, StatusDot } from "@geminexus/reactify";

import { sellers, statusOf } from "./equipe";

export default function SalesTeam() {
  return (
    <Card title="Equipe de vendas" className="w-full max-w-md">
      <ul aria-label="Equipe de vendas" className="m-0 flex list-none flex-col p-0">
        {sellers.map((seller) => {
          const status = statusOf[seller.status];
          return (
            <li key={seller.id}>
              <ListItem
                title={seller.name}
                description={seller.store}
                // O ponto no canto do avatar: o rótulo fica só para o leitor de tela.
                media={
                  <Avatar
                    name={seller.name}
                    badge={<StatusDot label={status.label} color={status.color} hideLabel />}
                  />
                }
                meta={<StatusDot label={status.label} color={status.color} size="sm" />}
              />
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
