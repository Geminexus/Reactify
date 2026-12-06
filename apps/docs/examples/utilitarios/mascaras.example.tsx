import {
  ButtonToggle,
  TextField,
  applyMask,
  maskPresets,
  unmask,
  type MaskPreset,
} from "@geminexus/reactify";
import { useState } from "react";

const presetLabels = {
  cpf: "CPF",
  cnpj: "CNPJ",
  phone: "Telefone",
  cep: "CEP",
} satisfies Record<MaskPreset, string>;

// Um valor de amostra por preset; o CNPJ alfanumérico mostra as letras em maiúscula.
const samples = {
  cpf: "52998224725",
  cnpj: "12abc34501de35",
  phone: "31987654321",
  cep: "30130100",
} satisfies Record<MaskPreset, string>;

export default function MaskHelpers() {
  const [preset, setPreset] = useState<MaskPreset>("cnpj");
  const [typed, setTyped] = useState<string | undefined>(samples.cnpj);
  const value = typed ?? "";
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ButtonToggle
        label="Preset"
        mandatory
        value={[preset]}
        onValueChange={([next]) => {
          if (!next) return;
          setPreset(next as MaskPreset);
          setTyped(samples[next as MaskPreset]);
        }}
        items={maskPresets.map((item) => ({ value: item, label: presetLabels[item] }))}
      />
      <TextField label="Texto digitado" value={typed} onChange={setTyped} />
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-muted-foreground">applyMask</dt>
        <dd className="m-0 font-mono">{applyMask(value, preset)}</dd>
        <dt className="text-muted-foreground">unmask</dt>
        <dd className="m-0 font-mono">{unmask(value, preset)}</dd>
      </dl>
    </div>
  );
}
