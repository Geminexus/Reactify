import ProductCard from "./product-card";
import { products } from "./products";

export default function ProductWithMedia() {
  return (
    <div className="w-full max-w-80">
      <ProductCard product={products[1]} />
    </div>
  );
}
