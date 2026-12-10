import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";

import { router } from "./app/router";
import { apiMockEnabled } from "./core/http/client";
import "./theme.css";

// Playground montado do zero: bases (marca, fontes, barra de rolagem), rotas
// por módulo com layouts e a comunicação com o backend por repository.

if (apiMockEnabled) {
  const { startMocks } = await import("./app/mocks");
  startMocks();
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
