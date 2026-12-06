import { ButtonToggle } from "@geminexus/reactify";

import { periodos } from "./periodos";

export default function Variantes() {
  return (
    <div className="flex flex-col items-start gap-4">
      <ButtonToggle label="Período (outlined)" items={periodos} defaultValue={["30"]} mandatory />
      <ButtonToggle
        label="Período (tonal)"
        variant="tonal"
        items={periodos}
        defaultValue={["30"]}
        mandatory
      />
      <ButtonToggle
        label="Período (text)"
        variant="text"
        items={periodos}
        defaultValue={["30"]}
        mandatory
      />
    </div>
  );
}
