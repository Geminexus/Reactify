import type { ReactElement } from "react";
import { RouteOutlet } from "../../core/routing/route-outlet";

// Layout padrão do app: a casca entra aqui nos próximos passos.
export function DefaultLayout(): ReactElement {
  return (
    <main>
      <RouteOutlet />
    </main>
  );
}
