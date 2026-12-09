import type { RefObject } from "react";
import { LayoutGridIcon, ListIcon } from "lucide-react";

import { describePieceContract } from "../../../test/piece-contract";
import {
  ButtonToggle,
  buttonToggleParts,
  buttonToggleStates,
  type ButtonToggleItem,
} from "./button-toggle";

const views: ButtonToggleItem[] = [
  { value: "list", label: "Lista", icon: <ListIcon aria-hidden /> },
  { value: "grid", label: <b>Grade</b>, textValue: "Grade", icon: <LayoutGridIcon aria-hidden /> },
  { value: "map", label: "Mapa", disabled: "Sem endereços" },
];

describePieceContract({
  name: "ButtonToggle",
  slot: "button-toggle",
  parts: buttonToggleParts,
  states: buttonToggleStates,
  // O motivo e a dica do só ícone usam o `Tooltip` (a guarda dele o cobre).
  subpieceSlots: ["tooltip"],
  // Marca do Base UI no item com dica (só ícone).
  internalAttrs: ["data-base-ui-tooltip-trigger"],
  render: (probe) => (
    <ButtonToggle
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do grupo é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Exibição"
      items={views}
      defaultValue={["list"]}
    />
  ),
  extra: [
    () => (
      <ButtonToggle label="Exibição" items={views.slice(0, 2)} iconOnly variant="tonal" disabled />
    ),
  ],
});
