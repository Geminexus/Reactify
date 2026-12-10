import { Metric } from "@geminexus/reactify";

export default function PluralLabel() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-6">
      {/* #region rotulo-plural */}
      {[0, 1, 37].map((count) => (
        <Metric
          key={count}
          label={{
            0: "nenhum pedido em aberto",
            one: "pedido em aberto",
            other: "pedidos em aberto",
          }}
          value={count}
        />
      ))}
      {/* #endregion */}
    </div>
  );
}
