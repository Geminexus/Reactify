import { Card, TruncatedText, TruncatedTextGroup } from "@geminexus/reactify";
import { UsersIcon } from "lucide-react";

const customers = [
  { name: "Joana Lima", email: "joana.lima@bompreco.com.br" },
  { name: "Júlio Andrade", email: "julio@livrariadobairro.com.br" },
  { name: "Distribuidora Horizonte de Materiais", email: "compras@horizontemateriais.ind.br" },
  { name: "Vida Plena", email: "contato@vidaplena.com.br" },
];

export default function RecentCustomers() {
  return (
    <Card
      className="w-60"
      density="compact"
      prependIcon={<UsersIcon aria-hidden />}
      title="Clientes recentes"
      subtitle="Últimos 7 dias"
    >
      <TruncatedTextGroup>
        <ul className="flex flex-col gap-3">
          {customers.map((customer) => (
            <li key={customer.email} className="flex min-w-0 flex-col">
              <TruncatedText className="text-ui" text={customer.name} />
              <TruncatedText className="text-meta text-muted-foreground" text={customer.email} />
            </li>
          ))}
        </ul>
      </TruncatedTextGroup>
    </Card>
  );
}
