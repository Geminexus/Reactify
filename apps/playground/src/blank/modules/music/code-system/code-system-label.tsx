import type { ReactElement } from "react";

import { useCodeSystem } from "./code-system";

/**
 * O nome do sistema escolhido, como texto. Só ele renderiza quando o sistema
 * muda: a tela que o usa numa frase não precisa assinar o contexto.
 */
export function CodeSystemLabel(): ReactElement {
  return <>{useCodeSystem().system.label}</>;
}
