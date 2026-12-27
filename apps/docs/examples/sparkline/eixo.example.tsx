import { Sparkline, Stack } from "@geminexus/reactify";

// Ocupação do depósito, em porcentagem: varia pouco, perto do teto.
const occupancy = [82, 84, 83, 86, 85, 88, 87];

export default function Axis() {
  return (
    <Stack gap="lg" className="w-full max-w-xs">
      {/* Sem `min` e `max`, o eixo vai do menor ao maior valor: a variação parece grande. */}
      <Sparkline data={occupancy} label="Ocupação do depósito, eixo da série" />
      {/* De 0 a 100, o desenho mostra a ocupação como ela é: alta e estável. */}
      <Sparkline
        data={occupancy}
        min={0}
        max={100}
        format="integer"
        label="Ocupação do depósito, de 0 a 100"
      />
    </Stack>
  );
}
