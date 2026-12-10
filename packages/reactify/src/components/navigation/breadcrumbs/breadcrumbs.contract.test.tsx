import { useEffect, type ReactNode } from "react";
import { HouseIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { Breadcrumbs, breadcrumbsParts, breadcrumbsStates } from "./breadcrumbs";

/** Abre o menu do `…` ao montar (a trilha não tem `defaultOpen`). */
function OpenEllipsis({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.querySelector<HTMLElement>("[data-slot=breadcrumbs-ellipsis]")?.click();
  }, []);
  return children;
}

describePieceContract({
  name: "Breadcrumbs",
  slot: "breadcrumbs",
  parts: breadcrumbsParts,
  states: breadcrumbsStates,
  // A seta decorativa dentro do botão `…` é moldura do botão, sem classe própria.
  internalSlots: ["breadcrumbs-ellipsis-icon"],
  // Marcas do Base UI: foco, gatilho do tooltip, dono da árvore e as guardas de
  // foco (`data-base-ui-focus-guard`, `data-type`) que o menu do `…` aberto
  // põe ao lado do gatilho, dentro do item da trilha.
  internalAttrs: [
    "data-base-ui-focusable",
    "data-base-ui-tooltip-trigger",
    "data-rootownerid",
    "data-base-ui-focus-guard",
    "data-type",
  ],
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
    // O menu do `…` aberto, com `itemProps`.
    () => (
      <OpenEllipsis>
        <Breadcrumbs
          maxItems={2}
          items={[
            { label: "Clientes", href: "/clientes" },
            { label: "Seção sem página" },
            { label: "Pedidos", href: "/pedidos" },
            { label: "Pedido PED-1042" },
          ]}
          itemProps={() => ({ "aria-describedby": "x" })}
        />
      </OpenEllipsis>
    ),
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
