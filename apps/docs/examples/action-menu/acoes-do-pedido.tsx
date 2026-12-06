import { toast, type ActionConfig } from "@geminexus/reactify";
import { CopyIcon, PencilIcon, PrinterIcon, Trash2Icon, TruckIcon } from "lucide-react";

export const acoesDoPedido: ActionConfig[] = [
  {
    id: "editar",
    label: "Editar pedido",
    icon: <PencilIcon aria-hidden />,
    onSelect: () => toast("Editando o pedido PED-1042"),
  },
  {
    id: "duplicar",
    label: "Duplicar",
    icon: <CopyIcon aria-hidden />,
    onSelect: () => toast("Cópia criada como rascunho"),
  },
  {
    id: "etiqueta",
    label: "Imprimir etiqueta",
    icon: <PrinterIcon aria-hidden />,
    disabled: "O pedido ainda não foi separado.",
    onSelect: () => {},
  },
  {
    id: "rastrear",
    label: "Rastrear entrega",
    icon: <TruckIcon aria-hidden />,
    // Sem envio, a ação sai do menu.
    show: false,
    href: "/pedidos/PED-1042/rastreio",
  },
  {
    id: "cancelar",
    label: "Cancelar pedido",
    icon: <Trash2Icon aria-hidden />,
    destructive: true,
    confirm: {
      title: "Cancelar o pedido PED-1042?",
      description: "Os 12 itens voltam ao estoque e o cliente recebe o aviso.",
      confirmLabel: "Cancelar pedido",
    },
    onSelect: () => toast.success("Pedido PED-1042 cancelado"),
  },
];
