import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@geminexus/reactify/primitives";

const depositos = [
  { value: "centro", label: "Depósito Centro" },
  { value: "contagem", label: "Depósito Contagem" },
  { value: "betim", label: "Depósito Betim" },
];

export default function DepositoDeSaida() {
  return (
    <Select items={depositos} defaultValue="centro">
      <SelectTrigger aria-label="Depósito de saída" className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {depositos.map((deposito) => (
          <SelectItem key={deposito.value} value={deposito.value}>
            {deposito.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
