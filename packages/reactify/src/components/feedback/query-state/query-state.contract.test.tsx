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
  // `alert` é o aviso do erro com dado em tela, `skeleton` o esqueleto,
  // `empty-state` as partes do vazio e do erro (a raiz do quadro é a nossa) e
  // `button` a ação do vazio e o "Tentar de novo" (as guardas deles os cobrem).
  subpieceSlots: ["alert", "skeleton", "empty-state", "button"],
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
      <QueryState query={{ status: "error", error: { status: 404 } }} headingLevel={2} frame="none">
        {() => null}
      </QueryState>
    ),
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
