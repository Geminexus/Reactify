import { useCallback, useEffect, useState } from "react";

import { orders, type Order } from "./pedidos";

/**
 * Um hook de busca qualquer, com os nomes dele (`loading`, `reload`), no
 * lugar de uma biblioteca de dados. A primeira busca falha de propósito, para
 * mostrar o erro; a segunda traz os pedidos.
 */
export function useOrdersFetch() {
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>();
  const [data, setData] = useState<Order[]>();
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      if (attempt === 0) {
        setError({ status: 504, detail: "A busca dos pedidos passou do tempo." });
      } else {
        setError(undefined);
        setData(orders);
      }
      setLoading(false);
    }, 900);
    return () => clearTimeout(timer);
  }, [attempt]);
  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  return { loading, error, data, reload };
}
