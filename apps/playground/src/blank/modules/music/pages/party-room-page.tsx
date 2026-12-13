import type { ReactElement } from "react";

import { AppPage } from "../../../core/ui/app-page";

// Sala de festa: por enquanto só o cabeçalho; o conteúdo entra nos próximos passos.
export function Component(): ReactElement {
  return (
    <AppPage
      label="Descobrir"
      title="Sala de festa"
      description="Peça músicas na máquina e acompanhe a fila"
    />
  );
}
