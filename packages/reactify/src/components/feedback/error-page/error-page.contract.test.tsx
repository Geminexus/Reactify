import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { ErrorPage, errorPageParts, errorPageStates } from "./error-page";

describePieceContract({
  name: "ErrorPage",
  slot: "error-page",
  parts: errorPageParts,
  states: errorPageStates,
  // `button` é cada ação (a guarda do Button a cobre).
  subpieceSlots: ["button"],
  render: (probe) => (
    <ErrorPage
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      status={500}
      icon={<svg aria-hidden />}
      code
      onRetry={() => {}}
    >
      Fale com o suporte.
    </ErrorPage>
  ),
  extra: [
    () => <ErrorPage status={404} media={<svg aria-hidden />} />,
    () => <ErrorPage status="maintenance" fill={false} actions={[]} />,
  ],
});
