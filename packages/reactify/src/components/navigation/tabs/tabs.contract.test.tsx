import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Tabs, tabsParts, tabsStates, type TabConfig } from "./tabs";

const tabs: TabConfig[] = [
  { value: "summary", label: "Resumo", content: <p>Resumo do pedido</p> },
  { value: "items", label: "Itens", count: 12, content: <p>Itens</p> },
  { value: "payment", label: "Pagamento", disabled: "Disponível após a confirmação" },
  { value: "shipping", label: "Entrega", disabled: true },
  { value: "invoice", label: "Fatura", href: "/faturas/42" },
];

describePieceContract({
  name: "Tabs",
  slot: "tabs",
  parts: tabsParts,
  states: tabsStates,
  // Marcas do Base UI (foco do grupo, dica do motivo), fora do nosso estado.
  // `data-composite-item-active` (item ativo da navegação por setas) e `data-index` (posição do painel).
  internalAttrs: [
    "data-base-ui-focusable",
    "data-rootownerid",
    "data-base-ui-tooltip-trigger",
    "data-composite-item-active",
    "data-index",
  ],
  // Os botões de rolar são `Button` (a guarda dele os cobre).
  subpieceSlots: ["button"],
  render: (probe) => (
    <Tabs
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz das abas é um `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Seções do pedido"
      tabs={tabs}
    />
  ),
});
