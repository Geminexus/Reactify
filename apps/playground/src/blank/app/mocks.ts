import MockAdapter from "axios-mock-adapter";

import { http } from "../core/http/client";
import { mockSongs } from "../modules/music";

// O backend falso do protótipo: cada módulo registra as próprias respostas
// aqui. Só carrega com `VITE_API_MOCK=true` (ver `main.tsx`).
export function startMocks(): void {
  // Chamada sem mock falha em vez de ir à rede.
  const mock = new MockAdapter(http, { delayResponse: 300, onNoMatch: "throwException" });
  mockSongs(mock);
}
