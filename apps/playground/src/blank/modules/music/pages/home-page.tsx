import type { ReactElement } from "react";

import { AppPage } from "../../../core/ui/app-page";
import { useCodeSystem } from "../code-system/code-system";
import { CodeSystemPicker } from "../code-system/code-system-picker";

// A saudação pela hora do dia.
function greeting(hour: number): string {
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

// Início: por enquanto só o cabeçalho; o conteúdo entra nos próximos passos.
// No celular, só "Início" como título (sem a saudação, para sobrar lugar), com
// o seletor do sistema à direita.
export function Component(): ReactElement {
  const { system } = useCodeSystem();
  return (
    <AppPage
      label="Início"
      title={greeting(new Date().getHours())}
      description={`O que vamos cantar hoje? · códigos ${system.label}`}
      swapOnMobile
      mobileLabel={false}
      mobileAction={<CodeSystemPicker />}
    />
  );
}
