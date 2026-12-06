import { useEffect, useState } from "react";
import { SelectField, type FieldOption } from "@geminexus/reactify";

const carriers: FieldOption[] = [
  { value: "rapido-sul", label: "Rápido Sul", description: "Coleta até 16h" },
  { value: "translog", label: "Translog Express", description: "Coleta até 18h" },
  { value: "correios", label: "Correios · Sedex", description: "Postagem na agência" },
];

// As opções chegam da API depois de um tempo; enquanto isso, o campo carrega.
export default function Carrier() {
  const [options, setOptions] = useState<FieldOption[]>([]);
  useEffect(() => {
    const timer = setTimeout(() => setOptions(carriers), 2000);
    return () => clearTimeout(timer);
  }, []);
  const loading = options.length === 0;

  return (
    <SelectField
      className="w-full max-w-xs"
      label="Transportadora"
      options={options}
      loading={loading}
      placeholder={loading ? "Carregando transportadoras…" : "Escolha a transportadora"}
    />
  );
}
