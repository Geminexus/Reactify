import { Button, CommandPalette } from "@geminexus/reactify";
import { SearchIcon } from "lucide-react";

import { comandos } from "./comandos";

export default function PorBotao() {
  return (
    // #region trigger
    <CommandPalette
      groups={comandos}
      // O atalho Ctrl+K fica com a busca do site; no seu app, deixe ligado.
      shortcut={false}
      trigger={
        <Button variant="outlined" color="neutral" prependIcon={<SearchIcon aria-hidden />}>
          Buscar ação
        </Button>
      }
    />
    // #endregion
  );
}
