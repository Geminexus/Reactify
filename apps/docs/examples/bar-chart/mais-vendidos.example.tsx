import { BarChart, toast } from "@geminexus/reactify";

import { topProducts } from "./dados";

export default function TopProducts() {
  return (
    <div className="w-full max-w-2xl">
      {/* Deitado, o nome longo do produto cabe ao lado da barra, e o valor
          fica escrito na ponta. Clicar (ou Enter) abre o produto. */}
      <BarChart
        label="Produtos mais vendidos no mês, em unidades"
        direction="horizontal"
        items={topProducts}
        getItemId={(product) => product.id}
        getItemLabel={(product) => product.name}
        getItemValue={(product) => product.units}
        valueLabels
        grid={false}
        valueLabel="Unidades"
        categoryLabel="Produto"
        onItemClick={(product) => toast(`Abrir ${product.name}`)}
      />
    </div>
  );
}
