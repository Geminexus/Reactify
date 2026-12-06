import { Button, CommandPalette } from "@geminexus/reactify";
import { useState } from "react";

import { comandos } from "./comandos";

export default function Recentes() {
  // #region recentes
  // Do mais novo ao mais antigo; cada comando escolhido vai para o topo.
  const [recentes, setRecentes] = useState(["imprimir", "configuracoes"]);
  const lembrar = (id: string) =>
    setRecentes((atuais) => [id, ...atuais.filter((outro) => outro !== id)].slice(0, 3));
  // #endregion
  return (
    <CommandPalette
      shortcut={false}
      recent={recentes}
      groups={comandos.map((grupo) => ({
        ...grupo,
        items: grupo.items.map((item) =>
          item.href === undefined
            ? {
                ...item,
                onSelect: () => {
                  item.onSelect();
                  lembrar(item.id);
                },
              }
            : item,
        ),
      }))}
      trigger={<Button variant="outlined">Abrir a paleta</Button>}
    />
  );
}
