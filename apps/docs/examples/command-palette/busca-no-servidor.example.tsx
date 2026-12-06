import { Button, CommandPalette, toast } from "@geminexus/reactify";
import { UserIcon } from "lucide-react";
import { useRef, useState } from "react";

import { searchCustomers, customers } from "./clientes";

export default function ServerSearch() {
  const [matches, setMatches] = useState(customers);
  const [searching, setSearching] = useState(false);
  // Só a última busca vale: a resposta de uma busca antiga é ignorada.
  const latest = useRef("");
  // #region servidor
  const search = async (query: string) => {
    latest.current = query;
    setSearching(true);
    const result = await searchCustomers(query);
    if (latest.current !== query) return;
    setMatches(result);
    setSearching(false);
  };
  // #endregion
  return (
    <CommandPalette
      shortcut={false}
      placeholder="Buscar cliente…"
      trigger={<Button variant="outlined">Buscar cliente</Button>}
      // #region props
      filter={false}
      loading={searching}
      onSearchChange={search}
      // #endregion
      groups={[
        {
          id: "clientes",
          label: "Clientes",
          items: matches.map((customer) => ({
            id: customer.id,
            label: customer.name,
            description: customer.city,
            icon: <UserIcon aria-hidden />,
            onSelect: () => toast(`Ficha de ${customer.name}`),
          })),
        },
      ]}
    />
  );
}
