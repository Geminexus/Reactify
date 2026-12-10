import { useKitDefaults } from "../../../lib/kit-defaults";
import type { SaveBarPlacement } from "./save-bar";

// Interno: não sai pela raiz do pacote.

/**
 * A posição que a `SaveBar` vai ter: a da instância, ou a do `KitDefaults`
 * (chave `SaveBar`), ou `bottom`. Quem monta a barra (`Page`, `FormBuilder`)
 * usa isto para decidir onde pô-la no fluxo, com a mesma fonte do `SaveBar`.
 */
export function useSaveBarPlacement(placement?: SaveBarPlacement): SaveBarPlacement {
  return useKitDefaults("SaveBar", { placement }).placement ?? "bottom";
}
