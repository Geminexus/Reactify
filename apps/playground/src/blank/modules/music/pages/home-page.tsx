import type { ReactElement } from "react";

import { AppPage } from "../../../core/ui/app-page";

// A saudação pela hora do dia.
function greeting(hour: number): string {
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

// Início: por enquanto só o cabeçalho; o conteúdo entra nos próximos passos.
export function Component(): ReactElement {
  return (
    <AppPage
      label="Início"
      title={greeting(new Date().getHours())}
      description="O que vamos cantar hoje? · códigos RAF"
    />
  );
}
