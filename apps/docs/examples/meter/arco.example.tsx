import { Meter, useFormat } from "@geminexus/reactify";

export default function Arco() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex flex-wrap items-end justify-center gap-8">
      <Meter
        type="gauge"
        label="Limite do plano"
        value={8420}
        max={10000}
        formatValue={(value, max) =>
          `${formatNumber("integer", value)} de ${formatNumber("integer", max)} pedidos`
        }
        thresholds={[
          { from: 0, color: "success" },
          { from: 7000, color: "warning" },
          { from: 9000, color: "danger" },
        ]}
      >
        {/* O centro mostra só o número; o leitor de tela ouve o texto inteiro. */}
        <span className="flex flex-col items-center leading-none">
          <span className="text-title">{formatNumber("integer", 8420)}</span>
          <span className="text-caption text-muted-foreground">de 10 mil</span>
        </span>
      </Meter>
      <Meter type="gauge" size="lg" color="success" label="Entregas no prazo" value={94} />
    </div>
  );
}
