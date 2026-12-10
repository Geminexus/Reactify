import type { RefObject } from "react";
import { CalendarIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import { DescriptionList, descriptionListParts, descriptionListStates } from "./description-list";

describePieceContract({
  name: "DescriptionList",
  slot: "description-list",
  parts: descriptionListParts,
  states: descriptionListStates,
  subpieceSlots: ["skeleton"],
  render: (probe) => (
    <DescriptionList
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      columns={{ base: 1, md: 2 }}
      layout={{ base: "stacked", sm: "inline" }}
      items={[
        { label: "Cliente", value: "Ana Souza" },
        { label: "Entrega", value: "12/12/2026", icon: <CalendarIcon aria-hidden /> },
        { label: "Observação", value: undefined, fullWidth: true },
      ]}
    />
  ),
  extra: [
    () => <DescriptionList items={[{ label: "Total" }]} loading />,
    () => <DescriptionList items={[]} loading />,
    () => <DescriptionList items={[]} empty="Nenhum dado." />,
  ],
});
