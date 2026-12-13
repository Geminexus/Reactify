import type { ReactElement } from "react";

import { Button, Dialog, RadioField, useFormat } from "@geminexus/reactify";

import { Icon } from "../../../core/ui/icon";
import { codeSystems, useCodeSystem } from "./code-system";

/**
 * O seletor do sistema no celular: um botão com o sistema atual, que abre a
 * folha com as opções; escolher fecha a folha.
 */
export function CodeSystemPicker(): ReactElement {
  const { system, setSystem } = useCodeSystem();
  const { formatPlural } = useFormat();
  return (
    <Dialog
      mobile="sheet"
      title="Sistema de código"
      description="A lista, o ranking e a busca passam a mostrar os códigos do sistema escolhido."
      trigger={
        <Button
          aria-label={`Sistema de código: ${system.label}. Alterar`}
          appendIcon={<Icon name="chevronDown" />}
        >
          {system.label}
        </Button>
      }
    >
      {({ close }) => (
        <RadioField
          label="Sistema de código"
          labelPlacement="hidden"
          layout="cards"
          options={codeSystems.map(({ value, label, songCount }) => ({
            value,
            label,
            description: formatPlural(songCount, { one: "# música", other: "# músicas" }),
          }))}
          value={system.value}
          onChange={(value) => {
            if (typeof value === "string") setSystem(value);
            close();
          }}
        />
      )}
    </Dialog>
  );
}
