import { StrictMode, type ReactElement } from "react";
import { createRoot } from "react-dom/client";

import { KitProvider } from "@geminexus/reactify";

import { blankKit } from "./kit";
import "./theme.css";

// Playground vazio, montado do zero: por enquanto só as bases (marca, fontes e
// barra de rolagem).

function App(): ReactElement {
  return <KitProvider kit={blankKit}>{null}</KitProvider>;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
