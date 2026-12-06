import ProductCard from "./product-card";
import { products } from "./products";

export default function ProductGrid() {
  return (
    // Cada cartão tem ao menos 14rem: cabem quantas colunas a largura deixar.
    <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
      {products.map((product) => (
        <ProductCard key={product.sku} product={product} href={`/produtos/${product.sku}`} />
      ))}
    </div>
  );
}
