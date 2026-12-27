import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  Chip,
  ColorField,
  colorContrast,
  Progress,
  type KitColor,
} from "@geminexus/reactify";

const suggestions = [
  { value: "#1D4ED8", label: "Azul" },
  { value: "#0F766E", label: "Verde-petróleo" },
  { value: "#EA580C", label: "Laranja" },
  { value: "#9333EA", label: "Roxo" },
  { value: "#FDE047", label: "Amarelo claro" },
];

export default function Appearance() {
  const [brand, setBrand] = useState<string | undefined>("#0F766E");
  // Só uma cor de verdade vai à prévia: o texto em edição que ainda não é cor
  // mantém a anterior.
  const valid = brand !== undefined && /^#[0-9A-F]{6}$/.test(brand);
  const [shown, setShown] = useState<KitColor>("#0F766E");
  if (valid && brand !== shown) setShown(brand as KitColor);
  // O contraste da cor com o branco, para avisar antes de salvar.
  const contrast = colorContrast(shown, "#FFFFFF") ?? 1;

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ColorField
        label="Cor da marca"
        value={brand}
        onChange={setBrand}
        swatches={suggestions}
        hint="Vale nos botões, nos selos e nas barras de progresso."
      />
      {contrast < 3 && (
        <Alert tone="warning" title="Cor clara demais para ícones e fios">
          O contraste com o branco é de {contrast.toFixed(1)}:1; abaixo de 3:1, a cor some sobre o
          fundo claro.
        </Alert>
      )}
      {/* As peças aceitam a cor livre em `color`: a prévia muda na hora. */}
      <Card title="Prévia" subtitle="Como a cor aparece no app">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="flat" color={shown}>
              Novo pedido
            </Button>
            <Button variant="outlined" color={shown}>
              Exportar
            </Button>
            <Chip variant="tonal" color={shown}>
              Em separação
            </Chip>
          </div>
          <Progress label="Pedidos despachados hoje" value={64} color={shown} />
        </div>
      </Card>
    </div>
  );
}
