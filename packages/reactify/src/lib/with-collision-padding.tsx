import type { ReactNode } from "react";

import { useCollisionPadding, type ShellInsets } from "./shell-geometry";

/**
 * Entrega o `collisionPadding` da casca a um posicionador (interno). É um
 * componente para o hook rodar sob o `Portal` do Base UI, que só monta com o
 * popup aberto; a prop do uso, quando existe, vence o valor da casca.
 */
export function WithCollisionPadding({
  value,
  children,
}: {
  value?: number | Partial<ShellInsets>;
  children: (padding: number | Partial<ShellInsets>) => ReactNode;
}) {
  const shellPadding = useCollisionPadding();
  return <>{children(value ?? shellPadding)}</>;
}
