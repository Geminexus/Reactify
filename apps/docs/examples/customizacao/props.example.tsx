import { Button, KitDefaults } from "@geminexus/reactify";
import { DownloadIcon, PlusIcon, PrinterIcon } from "lucide-react";

import { appDefaults } from "./padroes";
import { OrdersScreen } from "./tela";

// Os padrões do app pedem botões `tonal` em pílula. A prop escrita no uso
// vence o padrão; o que ela não diz continua vindo dele.
export default function InstanceProps() {
  return (
    <KitDefaults value={appDefaults}>
      <OrdersScreen
        actions={
          <>
            {/* Some no celular; acima, aparece. */}
            <Button hide="mobile" prependIcon={<PrinterIcon aria-hidden />}>
              Imprimir etiquetas
            </Button>
            {/* Só ícone no celular: o `aria-label` contém o rótulo visível. */}
            <Button
              size={{ mobile: "icon" }}
              aria-label="Exportar pedidos"
              prependIcon={<DownloadIcon aria-hidden />}
            >
              Exportar
            </Button>
            <Button
              variant="flat"
              color="primary"
              rounded="md"
              prependIcon={<PlusIcon aria-hidden />}
            >
              Novo pedido
            </Button>
          </>
        }
      />
    </KitDefaults>
  );
}
