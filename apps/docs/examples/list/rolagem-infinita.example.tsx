import { List, useFormat } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";
import { useRef, useState } from "react";

interface Order {
  id: string;
  customer: string;
  total: number;
}

const customers = ["Papelaria Ponto Final", "Casa Aurora", "Mercadinho Sol", "Oficina do Vale"];
const pageSize = 10;
const totalOrders = 30;

const orders: Order[] = Array.from({ length: totalOrders }, (_, index) => ({
  id: `#${4800 + index}`,
  customer: customers[index % customers.length]!,
  total: 120 + ((index * 37) % 400),
}));

export default function InfiniteOrders() {
  const { formatNumber } = useFormat();
  const [loaded, setLoaded] = useState(pageSize);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<{ detail: string } | null>(null);
  // Simula uma falha na 2ª página: a primeira tentativa erra, a seguinte acerta.
  const failed = useRef(false);

  const loadMore = () => {
    setError(null);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (loaded === pageSize && !failed.current) {
        failed.current = true;
        setError({ detail: "Não foi possível carregar mais pedidos." });
        return;
      }
      setLoaded((count) => Math.min(count + pageSize, totalOrders));
    }, 1200);
  };

  return (
    <List
      label="Pedidos"
      items={orders.slice(0, loaded)}
      render={(order) => ({
        id: order.id,
        title: `Pedido ${order.id}`,
        description: order.customer,
        media: <PackageIcon aria-hidden />,
        details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
      })}
      hasMore={loaded < totalOrders}
      onEndReached={loadMore}
      loadingMore={loading}
      loadMoreError={error}
      layout="media"
    />
  );
}
