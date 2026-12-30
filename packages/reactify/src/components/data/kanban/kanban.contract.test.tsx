import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Kanban, kanbanParts, kanbanStates } from "./kanban";

const columns = [
  { id: "novo", title: "Novos", action: { label: "Novo pedido", onSelect: () => {} } },
  { id: "preparo", title: "Em preparo", limit: 1, disabled: "Cozinha fechada" },
  { id: "entregue", title: "Entregues" },
];

const orders = [
  {
    id: "1042",
    column: "novo",
    label: "Pedido 1042",
    description: "Mercado Bom Preço",
    meta: "R$ 1.304,80",
  },
  { id: "1043", column: "preparo", label: "Pedido 1043", disabled: "Aguardando pagamento" },
  { id: "1044", column: "preparo", label: "Pedido 1044", href: "/pedidos/1044" },
];

describePieceContract({
  name: "Kanban",
  slot: "kanban",
  parts: kanbanParts,
  states: kanbanStates,
  // O botão da ação do cabeçalho é `Button` e o esqueleto usa o primitivo `Skeleton`.
  subpieceSlots: ["button", "skeleton"],
  // As chaves que o arrasto e o teclado leem no DOM: o id do cartão e o da coluna.
  internalAttrs: ["data-kanban-id", "data-kanban-column"],
  render: (probe) => (
    <Kanban
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do quadro é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Pedidos por etapa"
      columns={columns}
      items={orders}
      slots={{ columnFooter: ({ count }) => `${count} no total` }}
    />
  ),
  extra: [
    () => <Kanban label="Pedidos por etapa" columns={columns} items={[]} loading />,
    () => <Kanban label="Pedidos por etapa" columns={columns} items={[]} empty="Nenhum pedido." />,
    () => <Kanban label="Pedidos por etapa" columns={columns} items={orders} readonly />,
  ],
});
