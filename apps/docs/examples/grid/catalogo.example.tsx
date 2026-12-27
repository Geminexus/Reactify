import { Grid } from "@geminexus/reactify";

import ProductCard from "./product-card";
import { products } from "./products";

export default function ProductCatalog() {
  return (
    // #region catalogo
    // Cada cartão pede ao menos 14rem; a grade decide quantos cabem por linha.
    <Grid minItemWidth={14}>
      {products.map((product) => (
        <ProductCard key={product.sku} product={product} />
      ))}
    </Grid>
    // #endregion
  );
}
