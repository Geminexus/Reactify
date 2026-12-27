import { Grid } from "@geminexus/reactify";

import ProductCard from "./product-card";
import { products } from "./products";

const firstTwo = products.slice(0, 2);

export default function FitAndFill() {
  return (
    <div className="flex w-full flex-col gap-6">
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">fit (padrão)</p>
        {/* Dois cartões dividem a linha inteira. */}
        <Grid minItemWidth={13}>
          {firstTwo.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </Grid>
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-meta font-semibold text-muted-foreground">fill</p>
        {/* As colunas mantêm a largura; o resto da linha fica vazio. */}
        <Grid minItemWidth={13} fit="fill">
          {firstTwo.map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </Grid>
      </section>
    </div>
  );
}
