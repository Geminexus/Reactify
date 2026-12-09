import { createContext } from "react";

// O `nonce` da requisição, que o `KitProvider` da raiz guarda para o `KitScript`
// de dentro. Módulo à parte para não criar ciclo: o `kit-provider` já importa o `theme`.
export const KitNonceContext = createContext<string | undefined>(undefined);
