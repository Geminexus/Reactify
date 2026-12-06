import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, PrinterIcon, SendIcon, XCircleIcon } from "lucide-react";

export const enviarFaturaDoPedido: ActionConfig = {
  id: "enviar",
  label: "Enviar fatura",
  icon: <SendIcon aria-hidden />,
  onSelect: () => toast.success("Fatura do pedido 10482 enviada ao cliente"),
};

export const acoesDoPedido: ActionConfig[] = [
  {
    id: "duplicar",
    label: "Duplicar",
    icon: <CopyIcon aria-hidden />,
    // Sem `priority`: é a primeira a ir para "Mais ações".
    onSelect: () => toast("Pedido 10482 duplicado como rascunho"),
  },
  {
    id: "imprimir",
    label: "Imprimir",
    icon: <PrinterIcon aria-hidden />,
    // A expedição imprime toda hora: nunca recolhe.
    overflow: "never",
    onSelect: () => toast("Enviando o pedido 10482 para a impressora"),
  },
  {
    id: "exportar",
    label: "Exportar",
    icon: <DownloadIcon aria-hidden />,
    // Prioridade 1: entre as que recolhem, é a última a sair.
    priority: 1,
    onSelect: () => toast("Exportando o pedido 10482 em CSV"),
  },
  {
    id: "cancelar",
    label: "Cancelar pedido",
    icon: <XCircleIcon aria-hidden />,
    // A destrutiva vai sempre para o fim de "Mais ações".
    destructive: true,
    confirm: {
      title: "Cancelar o pedido 10482?",
      description: "O cliente recebe o aviso de cancelamento e o estoque volta.",
    },
    onSelect: () => toast.success("Pedido 10482 cancelado"),
  },
];
