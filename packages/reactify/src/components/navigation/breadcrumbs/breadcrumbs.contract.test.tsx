import { HouseIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { Breadcrumbs, breadcrumbsParts, breadcrumbsStates } from "./breadcrumbs";

describePieceContract({
  name: "Breadcrumbs",
  slot: "breadcrumbs",
  parts: breadcrumbsParts,
  states: breadcrumbsStates,
  // O texto cortado e o ícone são peças do kit, com guarda e `data-slot` próprios.
  subpieceSlots: ["truncated-text", "icon-slot"],
  internalAttrs: ["data-base-ui-focusable", "data-base-ui-tooltip-trigger", "data-rootownerid"],
  render: (probe) => (
    <Breadcrumbs
      {...probe}
      maxItems={3}
      items={[
        { label: "Início", href: "/", icon: <HouseIcon aria-hidden /> },
        { label: "Clientes", href: "/clientes" },
        { label: "Seção sem página" },
        { label: <b>Mercado Central</b>, textValue: "Mercado Central", href: "/clientes/1" },
        { label: "Pedido PED-1042" },
      ]}
    />
  ),
  extra: [
    () => (
      <Breadcrumbs
        items={[
          { label: "Clientes", href: "/clientes" },
          { label: "Seção sem página" },
          { label: "Pedido PED-1042" },
        ]}
      />
    ),
  ],
});
