import type { ReactElement } from "react";
import { Outlet } from "react-router";

// Layout padrão do app: a casca entra aqui nos próximos passos.
export function DefaultLayout(): ReactElement {
  return (
    <main>
      <Outlet />
    </main>
  );
}
