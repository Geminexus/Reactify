import { Button, List, ListItem, Person } from "@geminexus/reactify";
import { useState } from "react";

import { team } from "./equipe";

export default function Assignees() {
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <List
        label="Responsáveis pelo pedido PED-1042"
        items={team.slice(0, 3)}
        getItemId={(member) => member.id}
        renderItem={(member) => (
          <ListItem
            title={
              // Carregando, o esqueleto ocupa a mesma caixa: nada salta ao chegar.
              <Person
                loading={loading}
                name={member.name}
                description={member.role}
                meta={member.online ? "Agora" : "Há 2 h"}
              />
            }
          />
        )}
      />
      <Button
        variant="outlined"
        color="neutral"
        className="self-start"
        onClick={() => {
          setLoading(true);
          setTimeout(() => setLoading(false), 1500);
        }}
      >
        Recarregar a equipe
      </Button>
    </div>
  );
}
