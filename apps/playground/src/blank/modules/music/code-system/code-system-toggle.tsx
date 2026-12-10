import type { ReactElement } from "react";

import { ButtonToggle, Stack } from "@geminexus/reactify";

import { codeSystems, useCodeSystem } from "./code-system";

/** O seletor do sistema em botões lado a lado (a drawer do desktop). */
export function CodeSystemToggle(): ReactElement {
  const { system, setSystem } = useCodeSystem();
  return (
    <Stack gap="sm">
      <span aria-hidden className="px-3 text-label text-muted-foreground/75">
        Sistema padrão
      </span>
      <ButtonToggle
        label="Sistema padrão"
        items={codeSystems.map(({ value, label }) => ({ value, label }))}
        value={[system.value]}
        onValueChange={(value) => value[0] && setSystem(value[0])}
        mandatory
        // Os três dividem a largura da drawer, com pouco respiro, como o protótipo.
        className="w-full"
        density="default"
        classNames={{ item: "flex-1 px-2" }}
      />
    </Stack>
  );
}
