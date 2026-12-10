import type { ReactElement } from "react";
import { Outlet } from "react-router";

// Layout em branco: só a tela, sem casca (impressão, telas soltas).
export function BlankLayout(): ReactElement {
  return <Outlet />;
}
