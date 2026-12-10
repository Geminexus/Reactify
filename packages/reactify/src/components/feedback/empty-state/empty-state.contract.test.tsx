import type { RefObject } from "react";
import { InboxIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { EmptyState, emptyStateParts, emptyStateStates } from "./empty-state";

describePieceContract({
  name: "EmptyState",
  slot: "empty-state",
  parts: emptyStateParts,
  states: emptyStateStates,
  // `button` é a ação (a guarda do Button a cobre).
  subpieceSlots: ["button"],
  // O `EmptyMedia` do primitivo marca a variante do ícone, fora do nosso estado.
  internalAttrs: ["data-variant"],
  // O corpo (o `Empty` do primitivo, com o recuo que segue a raiz-contêiner)
  // e a coluna em volta do ícone, do título e da descrição: sem classe
  // própria (a raiz e as partes de dentro já os cobrem).
  internalSlots: ["empty-state-body", "empty-state-header"],
  render: (probe) => (
    <EmptyState
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      icon={<InboxIcon aria-hidden />}
      title="Nenhum pedido hoje"
      description="Os pedidos aparecem aqui assim que entram."
      action={{ label: "Novo pedido", onSelect: () => {} }}
      headingLevel={2}
    >
      <a href="/ajuda">Como receber pedidos</a>
    </EmptyState>
  ),
  extra: [() => <EmptyState title="Solte as planilhas aqui" frame="dashed" />],
});
