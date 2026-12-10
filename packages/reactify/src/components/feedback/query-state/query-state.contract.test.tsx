import type { RefObject } from "react";
import { PackageIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { QueryState, queryStateParts, queryStateStates } from "./query-state";

const orders = ["PED-1042", "PED-1043"];
const forbidden = Object.assign(new Error("forbidden"), { status: 403 });
const failed = Object.assign(new Error("boom"), { detail: "O servidor não respondeu." });

describePieceContract({
  name: "QueryState",
  slot: "query-state",
  parts: queryStateParts,
  states: queryStateStates,
  // `alert` é o aviso do erro com dado em tela, `skeleton` o esqueleto e
  // `button` a ação do vazio e o "Tentar de novo" (as guardas deles os cobrem).
  subpieceSlots: ["alert", "skeleton", "button"],
  // O `EmptyMedia` do primitivo marca a variante do ícone, fora do nosso estado.
  internalAttrs: ["data-variant"],
  // As molduras do `Empty` do primitivo em volta do ícone e do título e em
  // volta das ações: sem classe própria até o vazio ganhar o desenho dele.
  internalSlots: ["query-state-header", "query-state-content"],
  render: (probe) => (
    <QueryState
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do estado é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      query={{ status: "success", data: orders, isFetching: true }}
    >
      {(items) => (
        <ul>
          {items.map((id) => (
            <li key={id}>{id}</li>
          ))}
        </ul>
      )}
    </QueryState>
  ),
  extra: [
    () => <QueryState query={{ status: "pending" }}>{() => null}</QueryState>,
    () => (
      <QueryState query={{ status: "pending" }} skeleton={{ preset: "list", rows: 2 }}>
        {() => null}
      </QueryState>
    ),
    () => (
      <QueryState query={{ status: "pending" }} skeleton={<span>Carregando pedidos</span>}>
        {() => null}
      </QueryState>
    ),
    () => (
      <QueryState query={{ status: "error", error: failed, refetch: () => {} }}>
        {() => null}
      </QueryState>
    ),
    () => (
      <QueryState query={{ status: "error", error: failed, data: orders, refetch: () => {} }}>
        {(items) => <p>{items.length} pedidos</p>}
      </QueryState>
    ),
    () => <QueryState query={{ status: "error", error: forbidden }}>{() => null}</QueryState>,
    () => (
      <QueryState
        query={{ status: "success", data: [] }}
        empty={{
          icon: <PackageIcon />,
          title: "Nenhum pedido",
          description: "Os pedidos novos aparecem aqui.",
          action: { label: "Criar pedido", onSelect: () => {} },
        }}
      >
        {() => null}
      </QueryState>
    ),
  ],
});
