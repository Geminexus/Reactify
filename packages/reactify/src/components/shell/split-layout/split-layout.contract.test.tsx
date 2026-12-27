import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { SplitLayout, splitLayoutParts, splitLayoutStates } from "./split-layout";

describePieceContract({
  name: "SplitLayout",
  slot: "split-layout",
  parts: splitLayoutParts,
  states: splitLayoutStates,
  render: (probe) => (
    <SplitLayout
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      aside={<p>Resumo do pedido</p>}
      asideLabel="Resumo do pedido"
      asideSide="start"
      sticky="end"
      resizable
      collapsible
    >
      <p>Itens do pedido</p>
    </SplitLayout>
  ),
  extra: [
    () => (
      <SplitLayout aside={<p>Resumo</p>} fill collapsible defaultCollapsed>
        <p>Itens</p>
      </SplitLayout>
    ),
  ],
});
