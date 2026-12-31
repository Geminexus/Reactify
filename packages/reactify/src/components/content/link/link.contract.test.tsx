import type { Ref } from "react";
import { FileTextIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { Link, linkParts, linkStates } from "./link";

describePieceContract({
  name: "Link",
  slot: "link",
  parts: linkParts,
  states: linkStates,
  render: (probe) => (
    <Link
      {...probe}
      ref={probe.ref as Ref<HTMLAnchorElement>}
      href="/faturas/318"
      prependIcon={<FileTextIcon aria-hidden />}
    >
      Fatura 318
    </Link>
  ),
  extra: [() => <Link href="https://transportadora.com/rastreio">Rastrear</Link>],
});
