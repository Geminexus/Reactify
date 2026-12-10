import type { RefObject } from "react";
import { describePieceContract } from "../../../test/piece-contract";
import { TruncatedText, truncatedTextParts } from "./truncated-text";

describePieceContract({
  name: "TruncatedText",
  slot: "truncated-text",
  parts: truncatedTextParts,
  render: (probe) => (
    <TruncatedText
      {...probe}
      ref={probe.ref as RefObject<HTMLSpanElement>}
      lines={2}
      text="Caneca de cerâmica branca, 350 ml, com alça larga"
    />
  ),
  extra: [() => <TruncatedText text="Curto" render={<a href="/pedidos/1" />} />],
});
