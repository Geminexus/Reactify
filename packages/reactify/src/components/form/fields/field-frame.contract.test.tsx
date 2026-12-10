import { SearchIcon } from "lucide-react";

import { describeFieldContract } from "../../../test/field-contract";
import { fieldParts, fieldStates } from "../field-types";
import { NumberField } from "./number-field";
import { SelectField } from "./select-field";
import { TextField } from "./text-field";

describeFieldContract({
  name: "Field",
  slot: "field",
  parts: fieldParts,
  states: fieldStates,
  internalSlots: [
    // Molduras do conteúdo do app dentro da caixa (`slots.prependInner` e
    // `slots.appendInner`): o conteúdo é do app, que o estiliza.
    "field-prepend-inner",
    "field-append-inner",
  ],
  // O "+N" dos erros é um `Button` que abre o `Popover`, com guarda própria; o gatilho do
  // select é o `Select` do primitivo.
  subpieceSlots: ["popover", "select", "button"],
  // A marca do controle dentro da caixa (foco e anel da moldura).
  internalAttrs: ["data-field-control"],
  render: (probe) => (
    <TextField
      {...probe}
      label="Código do pedido"
      hint="Seis dígitos"
      prefix="#"
      suffix="BR"
      counter={6}
      clearable
      defaultValue="1234567"
      prependIcon={<SearchIcon />}
      slots={{ prependInner: <span>PED</span>, appendInner: <button type="button">Ok</button> }}
      error={["Código longo demais", "Só números"]}
      readonly
      variant="filled"
      loading
    />
  ),
  extra: [
    () => <NumberField label="Quantidade" disabled defaultValue={3} />,
    () => <SelectField label="Situação" options={["Aberto", "Pago"]} error="Escolha uma" />,
  ],
});
