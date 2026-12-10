import { describePieceContract } from "../../../test/piece-contract";
import { Highlight, highlightParts } from "./highlight";

describePieceContract({
  name: "Highlight",
  slot: "highlight",
  parts: highlightParts,
  render: (probe) => (
    <Highlight
      {...probe}
      ref={probe.ref as React.Ref<HTMLSpanElement>}
      text="Caneca de cerâmica"
      query="ceramica"
    />
  ),
  extra: [() => <Highlight text="Caneca" query="" />],
});
