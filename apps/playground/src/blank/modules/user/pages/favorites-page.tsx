import type { ReactElement } from "react";

import { AppPage } from "../../../core/ui/app-page";

// Favoritos: por enquanto só o cabeçalho; o conteúdo entra nos próximos passos.
export function Component(): ReactElement {
  return <AppPage label="Sua coleção" title="Favoritos" description="3 músicas · 2 artistas" />;
}
