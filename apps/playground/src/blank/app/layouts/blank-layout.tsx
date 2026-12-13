import type { ReactElement } from "react";
import { RouteOutlet } from "../../core/routing/route-outlet";

// Layout em branco: só a tela, sem casca (impressão, telas soltas).
export function BlankLayout(): ReactElement {
  return <RouteOutlet />;
}
