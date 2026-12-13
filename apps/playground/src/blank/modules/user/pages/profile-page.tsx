import type { ReactElement } from "react";

import { AppPage } from "../../../core/ui/app-page";

// Perfil: por enquanto só o cabeçalho; o conteúdo entra nos próximos passos.
export function Component(): ReactElement {
  return <AppPage label="Minha área" title="Perfil" description="Você está usando sem conta" />;
}
