import { Button, CommandPalette } from "@geminexus/reactify";
import { SearchIcon } from "lucide-react";

import { commands } from "./comandos";

export default function ByButton() {
  return (
    // #region trigger
    <CommandPalette
      groups={commands}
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
