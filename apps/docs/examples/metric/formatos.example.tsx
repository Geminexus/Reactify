import { Metric } from "@geminexus/reactify";

export default function Formats() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-6">
      {/* #region formatos */}
      <Metric label="Pedidos no mês" value={1_284} format="integer" />
      <Metric label="Ticket médio" value={186.4} format="currency" />
      {/* A moeda própria do valor, quando difere da do provider. */}
      <Metric label="Receita no exterior" value={12_800} format="currency" currency="USD" />
      <Metric label="Conversão" value={0.0425} format="percent" fractionDigits={2} />
      <Metric label="Peso médio por pacote" value={2.35} format="decimal" fractionDigits={2} />
      <Metric label="Tempo de separação" value={754_000} format="duration" />
      <Metric label="Visitas na loja" value={1_482_310} format="compact" />
      {/* #endregion */}
    </div>
  );
}
