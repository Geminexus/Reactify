import type { ReactElement } from "react";

import { AppPage } from "../../../core/ui/app-page";

// Gêneros: por enquanto só o cabeçalho; o conteúdo entra nos próximos passos.
export function Component(): ReactElement {
  return (
    <AppPage
      label="Catálogo"
      title="Gêneros"
      description="Explore por estilo; subgêneros ficam dentro do gênero principal"
    />
  );
}
