import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";

import { apiMockEnabled } from "./core/http/client";
import "./theme.css";

// Playground montado do zero: bases (marca, fontes, barra de rolagem), rotas
// por módulo com layouts e a comunicação com o backend por repository.

// Os mocks entram antes do router: ao ser criado, ele já roda os `loader` da
// rota aberta, que chamam o backend.
if (apiMockEnabled) {
  const { startMocks } = await import("./app/mocks");
  startMocks();
}
const { router } = await import("./app/router");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
