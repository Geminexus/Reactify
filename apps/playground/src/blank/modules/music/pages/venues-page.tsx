import type { ReactElement } from "react";

import { AppPage } from "../../../core/ui/app-page";

// Onde cantar: por enquanto só o cabeçalho; o conteúdo entra nos próximos passos.
export function Component(): ReactElement {
  return (
    <AppPage
      label="Descobrir"
      title="Onde cantar"
      description="6 locais com karaokê · escolha um no mapa ou na lista"
    />
  );
}
