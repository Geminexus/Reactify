import { Button } from "@geminexus/reactify";
import { DownloadIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { OrdersScreen } from "./tela";

function ExportButton() {
  const [loading, setLoading] = useState(false);
  return (
    <Button
      loading={loading}
      prependIcon={<DownloadIcon aria-hidden />}
      onClick={() => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1500);
      }}
      // Função do estado: os nomes são os dos `data-*` do Button (`buttonStates`).
      // #region spinner
      classNames={{ spinner: ({ loading: busy }) => (busy ? "text-primary" : undefined) }}
      // #endregion
    >
      Exportar
    </Button>
  );
}

export default function PartClasses() {
  return (
    <OrdersScreen
      // As partes de dentro do cartão; a raiz seria o `className`.
      cardClassNames={{ header: "border-b border-border pb-3", title: "tracking-tight" }}
      // `data-selected` é contrato (`listStates`): estilize pela variante do Tailwind.
      listClassNames={{
        item: "data-selected:ring-2 data-selected:ring-primary",
        details: "font-medium text-foreground",
      }}
      actions={
        <>
          <ExportButton />
          <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
            Novo pedido
          </Button>
        </>
      }
    />
  );
}
