import type { RefObject } from "react";
import { PackageIcon } from "lucide-react";

import { beforeAll } from "vitest";

import { describePieceContract } from "../../../test/piece-contract";
import { preloadAlert } from "../../feedback/alert/lazy-alert";
import { Page, pageParts, pageStates } from "./page";

// Os avisos chegam sob demanda: com o módulo baixado, a guarda vê o `Alert`.
beforeAll(async () => {
  await preloadAlert();
});

describePieceContract({
  name: "Page",
  slot: "page",
  parts: pageParts,
  states: pageStates,
  // `page-container`: o `Container` interno que limita a largura (moldura, sem parte).
  internalSlots: ["page-container"],
  // A barra de ações, os avisos, as abas e a `SaveBar` são subpeças com guarda própria.
  subpieceSlots: ["action-bar", "button", "action-menu", "alert", "tabs", "save-bar"],
  render: (probe) => (
    <Page
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz da página é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      breadcrumbs={<a href="/pedidos">Pedidos</a>}
      title="Pedido 4F2A9C"
      meta={<span>Em separação</span>}
      description="Entrega prevista para amanhã."
      icon={<PackageIcon />}
      primaryAction={{ id: "ship", label: "Despachar", onSelect: () => {} }}
      actions={[{ id: "print", label: "Imprimir", onSelect: () => {} }]}
      alerts={[{ id: "late", title: "Pagamento pendente" }]}
      tabs={{
        label: "Seções do pedido",
        tabs: [
          { value: "items", label: "Itens" },
          { value: "history", label: "Histórico" },
        ],
      }}
      stickyHeader
      width="contained"
    >
      <p>Itens do pedido</p>
    </Page>
  ),
  extra: [
    () => (
      <Page
        title="Clientes"
        headerVariant="surface"
        breadcrumbs={<a href="/">Início</a>}
        breadcrumbsPlacement="bottom"
        actionsPlacement="below"
        actions={[{ id: "export", label: "Exportar", onSelect: () => {} }]}
        fill
      >
        <p>Lista</p>
      </Page>
    ),
    () => (
      <Page slots={{ header: ({ renderDefault }) => renderDefault() }}>
        <p>Sem título</p>
      </Page>
    ),
  ],
});
