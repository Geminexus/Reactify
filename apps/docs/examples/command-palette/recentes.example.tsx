import { Button, CommandPalette } from "@geminexus/reactify";
import { useState } from "react";

import { commands } from "./comandos";

export default function RecentCommands() {
  // #region recentes
  // Do mais novo ao mais antigo; cada comando escolhido vai para o topo.
  const [recent, setRecent] = useState(["imprimir", "configuracoes"]);
  const remember = (id: string) =>
    setRecent((current) => [id, ...current.filter((other) => other !== id)].slice(0, 3));
  // #endregion
  return (
    <CommandPalette
      shortcut={false}
      recent={recent}
      groups={commands.map((group) => ({
        ...group,
        items: group.items.map((item) =>
          item.href === undefined
            ? {
                ...item,
                onSelect: () => {
                  item.onSelect?.();
                  remember(item.id);
                },
              }
            : item,
        ),
      }))}
      trigger={<Button variant="outlined">Abrir a paleta</Button>}
    />
  );
}
