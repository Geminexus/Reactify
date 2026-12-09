import { List } from "@geminexus/reactify";
import { BoxIcon } from "lucide-react";
import { useState } from "react";

const products = Array.from({ length: 24 }, (_, index) => ({
  sku: `PRD-${100 + index}`,
  name: `Produto ${100 + index}`,
}));

export default function InfiniteGrid() {
  const [loaded, setLoaded] = useState(9);
  const [loading, setLoading] = useState(false);

  const loadMore = () => {
    setLoading(true);
    setTimeout(() => {
      setLoaded((count) => Math.min(count + 9, products.length));
      setLoading(false);
    }, 1200);
  };

  return (
    <List
      label="Produtos"
      layout="grid"
      columns={{ base: 1, sm: 2, lg: 3 }}
      items={products.slice(0, loaded)}
      render={(product) => ({
        id: product.sku,
        title: product.name,
        description: product.sku,
        media: <BoxIcon aria-hidden />,
      })}
      hasMore={loaded < products.length}
      onEndReached={loadMore}
      loadingMore={loading}
    />
  );
}
