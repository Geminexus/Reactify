import { Meter } from "@geminexus/reactify";

export default function Tamanhos() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Meter size="sm" label="Estoque do depósito Norte" value={32} />
      <Meter size="md" label="Estoque do depósito Sul" value={58} color="progress" />
      <Meter size="lg" label="Estoque do depósito Centro" value={86} color="success" />
    </div>
  );
}
