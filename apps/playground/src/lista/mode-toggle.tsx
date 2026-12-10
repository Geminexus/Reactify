import type { ReactElement } from "react";

import { ButtonToggle } from "@geminexus/reactify";

import { Icon } from "./icons";
import { navigate } from "./router";

/**
 * O seletor de modo do canvas (cliente ou administração): segmentado, só com
 * ícones. Trocar o modo leva ao início da outra área.
 */
export function ModeToggle({ mode }: { mode: "client" | "admin" }): ReactElement {
  return (
    <ButtonToggle
      label="Modo do app"
      iconOnly
      variant="tonal"
      mandatory
      items={[
        { value: "client", label: "Cliente", icon: <Icon name="user" /> },
        { value: "admin", label: "Administração", icon: <Icon name="shield" /> },
      ]}
      value={[mode]}
      onValueChange={(value) => {
        const next = value[0];
        if (next && next !== mode) navigate(next === "admin" ? "/admin" : "/");
      }}
    />
  );
}
