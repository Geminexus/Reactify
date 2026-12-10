import type { ReactElement } from "react";

import { Card } from "@geminexus/reactify";

import { Icon, type IconName } from "./icons";

/**
 * Marcador do que fica no app (QR, mapa, botão flutuante arrastável, campo
 * de cor, reordenar por arrasto): o kit não desenha; o cartão marca o lugar.
 */
export function AppOnly({
  icon,
  name,
  children,
}: {
  icon: IconName;
  name: string;
  children: string;
}): ReactElement {
  return (
    <Card
      variant="outlined"
      prependIcon={<Icon name={icon} />}
      title={`No app: ${name}`}
      subtitle={children}
    />
  );
}
