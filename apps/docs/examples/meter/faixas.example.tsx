import { Meter, type MeterThreshold } from "@geminexus/reactify";

// Verde até 70%, amarelo até 90% e vermelho acima.
const thresholds: MeterThreshold[] = [
  { from: 0, color: "success" },
  { from: 70, color: "warning" },
  { from: 90, color: "danger" },
];

const disks = [
  { id: "fotos", label: "Fotos dos produtos", used: 21 },
  { id: "notas", label: "Notas fiscais", used: 39 },
  { id: "backups", label: "Backups", used: 47 },
];

export default function Faixas() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      {disks.map((disk) => (
        <Meter
          key={disk.id}
          label={disk.label}
          value={disk.used}
          max={50}
          thresholds={thresholds.map((band) => ({ ...band, from: band.from / 2 }))}
          // O texto diz o quanto: a cor sozinha não basta.
          formatValue={(value, max) => `${value} de ${max} GB`}
        />
      ))}
    </div>
  );
}
