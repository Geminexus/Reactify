import { ButtonToggle } from "@geminexus/reactify";

import { periodos } from "./periodos";

// Três períodos: o bloqueado fica à vista até no celular.
const opcoes = periodos.filter((periodo) => periodo.value !== "90");

export default function PeriodoDoRelatorio() {
  return (
    // "12 meses" segue nas setas e no Tab do grupo; o motivo abre no foco e no toque.
    <ButtonToggle
      label="Período do relatório"
      variant="tonal"
      items={opcoes}
      defaultValue={["30"]}
      mandatory
    />
  );
}
