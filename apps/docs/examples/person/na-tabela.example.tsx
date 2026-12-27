import { DataTable, Person, type ColumnConfig } from "@geminexus/reactify";

import { team, type Member } from "./equipe";

const columns: ColumnConfig<Member>[] = [
  {
    id: "name",
    header: "Pessoa",
    priority: 1,
    // A pessoa na célula: `sm` acompanha a altura da linha, e o `href` leva
    // ao perfil pelo link do app.
    cell: (member) => (
      <Person
        size="sm"
        name={member.name}
        description={member.email}
        href={`/equipe/${member.id}`}
      />
    ),
  },
  { id: "role", header: "Área", priority: 2 },
  { id: "openOrders", header: "Pedidos em aberto", type: "number", priority: 2 },
];

export default function TeamTable() {
  return (
    <DataTable
      aria-label="Equipe da loja"
      className="w-full"
      items={team}
      getItemId={(member) => member.id}
      columns={columns}
    />
  );
}
