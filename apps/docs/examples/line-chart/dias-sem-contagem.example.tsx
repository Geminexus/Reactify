import { LineChart } from "@geminexus/reactify";

import { stockCount } from "./dados";

export default function StockCount() {
  return (
    <div className="w-full max-w-2xl">
      {/* Nos dias sem contagem (`value: null`), a linha abre um buraco em vez
          de ligar os vizinhos. `dots` marca cada contagem, e a linha reta
          (`smooth={false}`) não sugere valor entre elas. */}
      <LineChart
        label="Estoque de café contado por dia, em pacotes"
        items={stockCount}
        dots
        smooth={false}
        color="progress"
        min={0}
        valueLabel="Pacotes"
        categoryLabel="Dia"
      />
    </div>
  );
}
