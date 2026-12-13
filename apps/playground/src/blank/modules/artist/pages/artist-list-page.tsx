import type { ReactElement } from "react";

import { AppPage } from "../../../core/ui/app-page";

// Artistas: por enquanto só o cabeçalho; o conteúdo entra nos próximos passos.
export function Component(): ReactElement {
  return (
    <AppPage
      label="Catálogo"
      title="Artistas"
      description="12 artistas · ordenados por músicas mais cantadas"
      mobileDescription
    />
  );
}
