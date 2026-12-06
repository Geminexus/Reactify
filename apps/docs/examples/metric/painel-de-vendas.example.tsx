import { Metric } from "@geminexus/reactify";
import { PackageXIcon, ShoppingCartIcon, StarIcon, WalletIcon } from "lucide-react";

// O cartão de cada métrica: a borda e o espaço vão no `className`.
const card = "rounded-lg border border-border bg-card p-4";

export default function SalesDashboard() {
  return (
    // #region grade
    // Cada cartão tem ao menos 12rem: os quatro cabem numa linha da coluna larga.
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-4">
      <Metric
        label="Receita no mês"
        value={48_200}
        format="currency"
        prependIcon={<WalletIcon aria-hidden />}
        delta={{ value: 0.12, format: "percent", label: "vs. novembro", goodWhen: "up" }}
        className={card}
      />
      <Metric
        label="Pedidos"
        value={1_284}
        prependIcon={<ShoppingCartIcon aria-hidden />}
        delta={{ value: 96, label: "vs. novembro", goodWhen: "up" }}
        className={card}
      />
      <Metric
        label="Taxa de devolução"
        value={0.032}
        format="percent"
        fractionDigits={1}
        prependIcon={<PackageXIcon aria-hidden />}
        delta={{ value: -0.004, label: "vs. novembro", goodWhen: "down" }}
        className={card}
      />
      <Metric
        label="Nota média dos produtos"
        value={4.6}
        format="decimal"
        fractionDigits={1}
        prependIcon={<StarIcon aria-hidden />}
        delta={{ value: 0, label: "vs. novembro" }}
        className={card}
      />
    </div>
    // #endregion
  );
}
