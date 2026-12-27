import { ActionBar } from "@geminexus/reactify";
import { FileSpreadsheetIcon, SendIcon } from "lucide-react";

// O servidor de mentira: responde em 1,2 s.
const esperar = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

async function exportarPedidos() {
  await esperar();
}

async function faturarPedidos() {
  await esperar();
  // O erro traz o detalhe do servidor (`detail`): é ele que vai ao aviso.
  throw Object.assign(new Error("Request failed with status code 409"), {
    detail: "O pedido PED-1042 já foi faturado.",
  });
}

export default function AcoesDosPedidos() {
  return (
    // Nenhum `useState`: a promessa do `onSelect` põe a ação em andamento.
    <ActionBar
      variant="bar"
      overflowBelow={false}
      primaryAction={{
        id: "faturar",
        label: "Faturar pedidos",
        icon: <SendIcon aria-hidden />,
        onSelect: faturarPedidos,
      }}
      actions={[
        {
          id: "exportar",
          label: "Exportar CSV",
          icon: <FileSpreadsheetIcon aria-hidden />,
          onSelect: exportarPedidos,
          successMessage: "Exportação pronta",
        },
      ]}
    >
      3 pedidos marcados
    </ActionBar>
  );
}
