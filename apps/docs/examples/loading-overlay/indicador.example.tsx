import { Button, LoadingOverlay, Progress, Text } from "@geminexus/reactify";
import { useEffect, useState } from "react";

export default function Indicador() {
  const [value, setValue] = useState<number | null>(null);
  const importing = value !== null;
  useEffect(() => {
    if (value === null) return;
    // Um envio de mentira: anda 10% por passo e termina em 100.
    const timer = setTimeout(() => setValue(value >= 100 ? null : value + 10), 300);
    return () => clearTimeout(timer);
  }, [value]);
  return (
    <LoadingOverlay
      loading={importing}
      delay={0}
      label="Importando o estoque"
      // Quando dá para medir, o anel com o valor entra no lugar do giro.
      indicator={<Progress type="circular" value={value ?? 0} label="Importando o estoque" />}
      className="w-full max-w-sm rounded-lg border border-border"
    >
      <div className="flex flex-col items-start gap-3 p-4">
        <Text size="ui">Planilha de estoque</Text>
        <Text color="muted">estoque-dezembro.csv, 1.280 linhas</Text>
        <Button onClick={() => setValue(0)}>Importar</Button>
      </div>
    </LoadingOverlay>
  );
}
