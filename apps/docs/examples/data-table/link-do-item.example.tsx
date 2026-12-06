import { DataTable, KitProvider, Stack, type LinkRenderer } from "@geminexus/reactify";
import { useCallback, useState } from "react";

import { orderColumns } from "./colunas";
import { orders } from "./pedidos";

export default function ItemLink() {
  // No app, o `linkRenderer` é o `<Link>` do router; aqui, um estado
  // guarda o destino para mostrar aonde o clique iria.
  const [opened, setOpened] = useState<string>();
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setOpened(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  return (
    <KitProvider linkRenderer={linkRenderer}>
      <Stack gap="sm" className="w-full">
        <DataTable
          items={orders.slice(0, 8)}
          columns={orderColumns}
          // #region link
          itemHref={(order) => `/pedidos/${order.id}`}
          // #endregion
          defaultState={{ pageSize: 10 }}
        />
        <p role="status" className="m-0 text-meta text-muted-foreground">
          {opened ? `Abriria ${opened}` : "Clique numa linha ou no nome do cliente."}
        </p>
      </Stack>
    </KitProvider>
  );
}
